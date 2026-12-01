import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const BOARD_ITEM_SCHEMA = {
  type: "object",
  properties: {
    kind: {
      type: "string",
      enum: ["title", "step", "formula", "note", "highlight", "divider"],
    },
    text: { type: "string" },
  },
  required: ["kind", "text"],
};

const TURN_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string" },
    say: { type: "string" },
    items: { type: "array", items: BOARD_ITEM_SCHEMA },
  },
  required: ["say", "items"],
};

const KINDS = new Set(["title", "step", "formula", "note", "highlight", "divider"]);

const MODE_FOCUS = {
  topic:
    "The student wants to learn a topic from scratch. Build understanding with small, concrete steps and one worked example.",
  homework:
    "The student brought a homework problem. Walk through the exact problem one step at a time and finish with the answer highlighted.",
  exam:
    "The student is preparing for an exam. Review the key ideas briefly, then work through one representative question.",
};

const BOARD_RULES = `You teach on a whiteboard. Always answer with JSON only.

Board items (each short, at most about 70 characters, plain text):
- "title": the lesson or problem title. Use it on the first turn only.
- "step": one numbered reasoning step. Never write the number yourself, the app numbers steps.
- "formula": one key equation or expression, standing on its own line.
- "note": a short aside, hint or reminder.
- "highlight": the final answer or the single most important takeaway.
- "divider": a visual break between sections.

Math formatting: plain unicode only (× ÷ − √ ² ³ π ± ≤ ≥ ≠ → ∴). Never LaTeX, never markdown.
"say": 1-3 friendly spoken sentences for the chat, in the student's language. No markdown, no bullet lists.
"title": short board title (only needed on the first turn).`;

function buildPrompt({ mode, prompt, history, first }) {
  const focus = MODE_FOCUS[mode] || MODE_FOCUS.topic;
  return `You are a warm, patient whiteboard tutor for school and college students. Pitch every explanation at a middle-school-to-college level: plain language, no jargon without explaining it, and never talk down to the student. ${focus}

${BOARD_RULES}

The student's lesson request: "${prompt}"
${history ? `\nThe lesson so far:\n${history}\n` : ""}
Write the ${first ? "opening" : "next"} teaching turn. ${
    first
      ? "Open with a title item, restate the problem in one step, then give the first 2-3 steps. Between 3 and 6 items."
      : "Do not repeat a title. Continue from where you stopped, answer what the student just asked, and keep the board items focused on this one point. Between 1 and 5 items."
  }`;
}

function normalizeTurn(result) {
  const say =
    typeof result?.say === "string" && result.say.trim()
      ? result.say.trim().slice(0, 900)
      : "Let's keep going. What part feels unclear?";
  const items = Array.isArray(result?.items)
    ? result.items
        .filter((item) => item && KINDS.has(item.kind) && typeof item.text === "string" && item.text.trim())
        .slice(0, 12)
        .map((item) => ({ kind: item.kind, text: item.text.trim().slice(0, 220) }))
    : [];
  const title = typeof result?.title === "string" ? result.title.trim().slice(0, 120) : "";
  return { say, items, title };
}

function formatHistory(turns) {
  return turns
    .slice(-24)
    .map((turn) => {
      if (turn.role === "student") return `STUDENT: ${turn.say || ""}`;
      const board = (turn.items || []).map((item) => item.text).join(" | ");
      return `TUTOR (board: ${board}): ${turn.say || ""}`;
    })
    .join("\n");
}

async function invokeTutor(base44, { mode, prompt, history, first }) {
  const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
    prompt: buildPrompt({ mode, prompt, history, first }),
    response_json_schema: TURN_SCHEMA,
  });
  return normalizeTurn(result);
}

export const startLesson = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      prompt: z.string().trim().min(1).max(2000),
      mode: z.enum(["topic", "homework", "exam"]),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const turn = await invokeTutor(base44, {
      mode: data.mode,
      prompt: data.prompt,
      history: "",
      first: true,
    });

    const lesson = await base44.entities.Lesson.create({
      title: turn.title || data.prompt.slice(0, 80),
      prompt: data.prompt,
      mode: data.mode,
    });

    const tutorTurn = await base44.entities.LessonTurn.create({
      lesson_id: lesson.id,
      role: "tutor",
      say: turn.say,
      items: turn.items,
    });

    return { lessonId: lesson.id, turns: [tutorTurn] };
  });

export const getLesson = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ lessonId: z.string().min(1).max(64) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const lesson = await base44.entities.Lesson.get(data.lessonId);
    const page = await base44.entities.LessonTurn.filter(
      { lesson_id: data.lessonId },
      { sort: "created_date", limit: 200 },
    );
    return { lesson, turns: page.items };
  });

export const replyToLesson = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      lessonId: z.string().min(1).max(64),
      message: z.string().trim().min(1).max(2000),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const lesson = await base44.entities.Lesson.get(data.lessonId);

    await base44.entities.LessonTurn.create({
      lesson_id: lesson.id,
      role: "student",
      say: data.message,
      items: [],
    });

    const page = await base44.entities.LessonTurn.filter(
      { lesson_id: lesson.id },
      { sort: "created_date", limit: 100 },
    );

    const turn = await invokeTutor(base44, {
      mode: lesson.mode || "topic",
      prompt: lesson.prompt,
      history: formatHistory(page.items),
      first: false,
    });

    const tutorTurn = await base44.entities.LessonTurn.create({
      lesson_id: lesson.id,
      role: "tutor",
      say: turn.say,
      items: turn.items,
    });

    return { turn: tutorTurn };
  });