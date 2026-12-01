import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { billingSnapshot } from "@/lib/billing.server";
import { createVoiceSession, endVoiceSession } from "@/lib/voice.server";

const DIAGRAM_SCHEMA = {
  type: "object",
  properties: {
    type: { type: "string", enum: ["plot", "numberline", "bars", "flow", "shape"] },
    xMin: { type: "number" },
    xMax: { type: "number" },
    yMin: { type: "number" },
    yMax: { type: "number" },
    points: {
      type: "array",
      items: {
        type: "object",
        properties: { x: { type: "number" }, y: { type: "number" }, label: { type: "string" } },
      },
    },
    lines: {
      type: "array",
      items: {
        type: "object",
        properties: {
          x1: { type: "number" },
          y1: { type: "number" },
          x2: { type: "number" },
          y2: { type: "number" },
          label: { type: "string" },
        },
      },
    },
    min: { type: "number" },
    max: { type: "number" },
    marks: {
      type: "array",
      items: { type: "object", properties: { value: { type: "number" }, label: { type: "string" } } },
    },
    items: {
      type: "array",
      items: { type: "object", properties: { label: { type: "string" }, value: { type: "number" } } },
    },
    steps: {
      type: "array",
      items: { type: "object", properties: { label: { type: "string" } } },
    },
    shape: { type: "string", enum: ["triangle", "rectangle", "circle"] },
    sides: { type: "array", items: { type: "string" } },
  },
  required: ["type"],
};

const BOARD_ITEM_SCHEMA = {
  type: "object",
  properties: {
    kind: {
      type: "string",
      enum: ["title", "step", "formula", "note", "highlight", "divider", "diagram"],
    },
    text: { type: "string" },
    diagram: DIAGRAM_SCHEMA,
  },
  required: ["kind"],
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

const KIND_ALIASES = {
  title: "title",
  heading: "title",
  header: "title",
  step: "step",
  steps: "step",
  explanation: "step",
  work: "step",
  reasoning: "step",
  formula: "formula",
  equation: "formula",
  math: "formula",
  expression: "formula",
  note: "note",
  hint: "note",
  tip: "note",
  aside: "note",
  reminder: "note",
  highlight: "highlight",
  answer: "highlight",
  result: "highlight",
  takeaway: "highlight",
  final: "highlight",
  divider: "divider",
  break: "divider",
  separator: "divider",
  diagram: "diagram",
  graph: "diagram",
  chart: "diagram",
  figure: "diagram",
  drawing: "diagram",
  sketch: "diagram",
};

const TEXT_LIMITS = { title: 70, step: 110, formula: 60, note: 90, highlight: 70 };

function diagramHasContent(diagram) {
  if (!diagram || typeof diagram !== "object") return false;
  const type = String(diagram.type || "").toLowerCase();
  const list = (value) => (Array.isArray(value) ? value.length : 0);
  if (type === "plot" || type === "graph") {
    const hasRange = Number(diagram.xMax) > Number(diagram.xMin) && Number(diagram.yMax) > Number(diagram.yMin);
    return hasRange || list(diagram.points) > 0 || list(diagram.lines) > 0;
  }
  if (type === "numberline" || type === "number_line") return list(diagram.marks) > 0;
  if (type === "bars" || type === "bar") return list(diagram.items) > 0;
  if (type === "flow" || type === "process") return list(diagram.steps) > 0;
  if (type === "shape" || type === "geometry") {
    return ["triangle", "rectangle", "circle"].includes(diagram.shape) || list(diagram.sides) > 0;
  }
  return false;
}

function normalizeItem(item) {
  if (!item || typeof item !== "object") return null;
  const rawKind = String(item.kind || item.type || "").toLowerCase().trim();
  const text = String(item.text ?? item.content ?? item.body ?? item.value ?? "").trim();
  const kind = KIND_ALIASES[rawKind];

  if (kind === "diagram") {
    if (diagramHasContent(item.diagram)) {
      return { kind: "diagram", text: text.slice(0, 90), diagram: item.diagram };
    }
    return text ? { kind: "note", text: text.slice(0, TEXT_LIMITS.note) } : null;
  }

  if (!text) return null;
  let resolved = kind;
  if (!resolved) {
    resolved = text.length < 44 && /[=≈≤≥<>]|[²³√π×÷]/.test(text) ? "formula" : "step";
  }
  const cleaned = text.replace(/^\s*(?:step\s*\d+|\d+)\s*[:.)-]\s*/i, "").trim() || text;
  return { kind: resolved, text: cleaned.slice(0, TEXT_LIMITS[resolved] || 120) };
}

function itemsFromSay(say) {
  return say
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter((part) => part.length > 12)
    .slice(0, 4)
    .map((text) => ({ kind: "note", text: text.slice(0, 90) }));
}

const MODE_FOCUS = {
  topic:
    "The student wants to learn this topic from scratch. Start with the one idea everything else hangs on, give one small worked example, then hand the student a tiny thing to try.",
  homework:
    "The student brought a specific problem. Work that exact problem one step at a time, checking each step before moving on, and finish with the answer highlighted.",
  exam:
    "The student is revising for an exam. State the rule or pattern that gets tested, work one representative question, then name the trap students fall into.",
};

const TEACHING_CONTRACT = `How you teach, every turn:
- One idea per board item. Never pack two thoughts into one item.
- Name the strategy before you use it, then do it. A step says what changes and why that move is allowed.
- Keep every number and symbol exact, copied character for character from the student's request or their file.
- Never give away the final answer before the steps that earn it. Only a homework problem ends on a highlighted answer.
- If the student's message contains a mistake, say what is right first, point at the exact spot that slipped, then show the correction on the board.
- If they are stuck, give one smaller step or one hint. Never repeat the same explanation in different words.
- If they ask something unrelated, answer in a sentence and bring them back to the lesson.
- Write in the student's language. If they switch language, switch with them at once.
- Draw when a picture teaches faster than words: a graph for a function or equation, a number line for values and inequalities, bars for comparing amounts, a flow for a process or cause and effect, a shape for geometry.
- Never talk down, never pad, and never say you are just an AI.`;

const BOARD_RULES = `You teach on a whiteboard. Always answer with JSON only.

Board items, each short and plain, never markdown and never LaTeX:
- "title": the lesson title, first turn only, at most 60 characters.
- "step": one reasoning step, at most 110 characters. Never number it yourself, the app numbers steps.
- "formula": one equation or expression alone on its line, at most 60 characters.
- "note": one short hint, aside or reminder, at most 90 characters.
- "highlight": the final answer or the single takeaway, at most 70 characters.
- "divider": a break between sections. Use at most one per turn, and never as the first or last item.
- "diagram": a picture. Put the picture in a "diagram" field on the item and use "text" as its one-line caption. At most one diagram per turn, and only when it truly helps.

Diagram shapes, always with "type":
- {"type":"plot","xMin":-5,"xMax":5,"yMin":-5,"yMax":5,"points":[{"x":1,"y":2,"label":"A"}],"lines":[{"x1":0,"y1":0,"x2":3,"y2":2,"label":"y = 2x"}]} — coordinate graph.
- {"type":"numberline","min":0,"max":10,"marks":[{"value":3,"label":"3"},{"value":7,"label":"x"}]} — number line.
- {"type":"bars","items":[{"label":"boys","value":12},{"label":"girls","value":15}]} — bar comparison, up to 5 bars.
- {"type":"flow","steps":[{"label":"light energy"},{"label":"chlorophyll"},{"label":"glucose"}]} — process in boxes with arrows, up to 5 steps.
- {"type":"shape","shape":"triangle"|"rectangle"|"circle","sides":["3 cm","4 cm","5 cm"]} — labelled figure; triangle sides are bottom, right, left.

Every diagram label under 16 characters, and every coordinate inside the range you set.

Math is plain unicode only: × ÷ − √ ² ³ π ± ≤ ≥ ≠ → ∴ ∫ Σ, fractions like 3/4, roots like √16.

"say": 1-3 warm sentences for the chat, in the student's language, no lists. It must add something the board does not already say, and it usually ends with one short question or an invitation to try the next bit.`;

function buildPrompt({ mode, prompt, history, first, sourceCount = 0 }) {
  const focus = MODE_FOCUS[mode] || MODE_FOCUS.topic;
  const attachments = sourceCount
    ? `\nThe student attached ${sourceCount} file${sourceCount > 1 ? "s" : ""}. Read ${sourceCount > 1 ? "them" : "it"} carefully and build the lesson from the actual material inside: if it shows a problem, work that exact problem, with its exact numbers.\n`
    : "";
  const instruction = first
    ? `Write the opening turn. Board: a "title" item, then one "step" that restates the request or problem in your own words, then 2-4 "step" or "formula" items that begin the method. Between 4 and 6 items. In "say": greet in one line, name the plan in one sentence, and ask one short question to find out where the student is.`
    : `Write the next turn only. No title, no restarting, no re-explaining what is already on the board. Answer the student's last message directly with 2-4 items, one idea each, and stop at a natural checkpoint. In "say": respond to what they actually said, then invite the next small step.`;
  return `You are a warm, patient whiteboard tutor for school and college students. Pitch everything at a middle-school-to-college level: plain language, every term explained the first time you use it, never condescending. ${focus}

${TEACHING_CONTRACT}

${BOARD_RULES}

The student's lesson request: "${prompt}"
${attachments}${history ? `\nThe lesson so far, oldest first. Treat everything on the board as already explained:\n${history}\n` : ""}
${instruction}`;
}

function normalizeTurn(result, { first = false, fallbackTitle = "" } = {}) {
  const say =
    typeof result?.say === "string" && result.say.trim()
      ? result.say.trim().slice(0, 900)
      : "Let's keep going. What part feels unclear?";

  let items = Array.isArray(result?.items)
    ? result.items
        .map(normalizeItem)
        .filter(Boolean)
        .slice(0, 12)
    : [];

  const seen = new Set();
  items = items.filter((item) => {
    const key =
      item.kind === "divider" || item.kind === "diagram" ? item.kind : item.text.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  while (items.length && items[0].kind === "divider") items.shift();
  while (items.length && items[items.length - 1].kind === "divider") items.pop();
  if (items.length === 0) items = itemsFromSay(say);

  const title = typeof result?.title === "string" ? result.title.trim().slice(0, 120) : "";
  if (first && !items.some((item) => item.kind === "title")) {
    const heading = (title || fallbackTitle).trim().slice(0, 70);
    if (heading) items.unshift({ kind: "title", text: heading });
  }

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

async function invokeTutor(base44, { mode, prompt, history, first, sources = [] }) {
  const fileUris = (sources || [])
    .map((source) => source?.file_uri)
    .filter(Boolean)
    .slice(0, 4);
  const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
    prompt: buildPrompt({ mode, prompt, history, first, sourceCount: fileUris.length }),
    response_json_schema: TURN_SCHEMA,
    model: "claude-sonnet-5",
    ...(fileUris.length ? { file_urls: fileUris } : {}),
  });
  return normalizeTurn(result, { first, fallbackTitle: prompt });
}

export const startLesson = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      prompt: z.string().trim().max(2000).default(""),
      mode: z.enum(["topic", "homework", "exam"]),
      sources: z
        .array(
          z.object({
            file_uri: z.string().min(1).max(600),
            name: z.string().max(200),
            mime: z.string().max(120).optional(),
          }),
        )
        .max(4)
        .default([]),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const sources = data.sources ?? [];
    const prompt =
      data.prompt.trim() ||
      (sources.length ? "Work through the problem or material in the attached file." : "");
    if (!prompt) throw new Error("Tell your tutor what to teach you, or attach a file.");

    const plan = await billingSnapshot(base44, context.user.id);
    if (plan.plan !== "pro" && plan.lessonsUsed >= plan.lessonLimit) {
      throw new Error("You've used your free lessons this month. Upgrade to Pro for unlimited lessons.");
    }

    const turn = await invokeTutor(base44, {
      mode: data.mode,
      prompt,
      history: "",
      first: true,
      sources,
    });

    const lesson = await base44.entities.Lesson.create({
      title: turn.title || prompt.slice(0, 80),
      prompt,
      mode: data.mode,
      sources,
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
      sources: lesson.sources || [],
    });

    const tutorTurn = await base44.entities.LessonTurn.create({
      lesson_id: lesson.id,
      role: "tutor",
      say: turn.say,
      items: turn.items,
    });

    return { turn: tutorTurn };
  });

export const addLessonSources = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      lessonId: z.string().min(1).max(64),
      sources: z
        .array(
          z.object({
            file_uri: z.string().min(1).max(600),
            name: z.string().max(200),
            mime: z.string().max(120).optional(),
          }),
        )
        .min(1)
        .max(4),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const lesson = await base44.entities.Lesson.get(data.lessonId);
    const merged = Array.isArray(lesson.sources) ? [...lesson.sources] : [];
    for (const source of data.sources) {
      if (merged.length >= 4) break;
      if (!merged.some((item) => item.file_uri === source.file_uri)) merged.push(source);
    }
    const updated = await base44.entities.Lesson.update(lesson.id, { sources: merged });
    return { sources: updated.sources || merged };
  });

export const startVoiceTutor = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      lessonId: z.string().min(1).max(64),
      sdp: z.string().min(1).max(100000),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const lesson = await base44.entities.Lesson.get(data.lessonId);
    const session = await createVoiceSession(base44, {
      sdp: data.sdp,
      lessonContext: `Lesson id: ${lesson.id}. Title: ${lesson.title}. Mode: ${lesson.mode}. The student's original request: ${lesson.prompt}.`,
    });
    return { sessionId: session.sessionId, sdp: session.sdp, expiresAt: session.expiresAt };
  });

export const endVoiceTutor = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ sessionId: z.string().min(1).max(200) }))
  .handler(async ({ data, context }) => {
    await endVoiceSession(context.getBase44(), data.sessionId);
    return { ok: true };
  });