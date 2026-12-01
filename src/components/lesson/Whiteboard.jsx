import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { base44 } from "@/api/base44Client";
import BoardDiagram from "@/components/lesson/BoardDiagram";

function WavyUnderline() {
  return (
    <svg
      viewBox="0 0 240 12"
      className="mt-1 h-3 w-44 text-marker-pink"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M2 8c40-6 80-6 118-2 38 4 78 4 118-3"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function BoardItem({ item, step }) {
  const text = item.text || "";

  if (item.kind === "title") {
    return (
      <div className="mb-5">
        <h2 className="font-display text-4xl font-semibold leading-tight text-ink sm:text-5xl">{text}</h2>
        <WavyUnderline />
      </div>
    );
  }

  if (item.kind === "step") {
    return (
      <div className="flex items-start gap-3 py-1.5">
        <span className="mt-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-ink/60 font-display text-lg font-bold leading-none text-ink">
          {step}
        </span>
        <p className="font-display text-2xl leading-snug text-ink sm:text-3xl">{text}</p>
      </div>
    );
  }

  if (item.kind === "formula") {
    return (
      <div className="my-3 inline-block rounded-2xl border border-dashed border-marker-blue/50 bg-marker-blue/[0.06] px-5 py-3">
        <p className="font-display text-3xl leading-snug text-ink sm:text-4xl">{text}</p>
      </div>
    );
  }

  if (item.kind === "note") {
    return (
      <div className="flex items-start gap-2 py-1 pl-11">
        <span className="font-display text-xl leading-snug text-marker-blue" aria-hidden="true">
          ↳
        </span>
        <p className="font-display text-xl leading-snug text-marker-blue sm:text-2xl">{text}</p>
      </div>
    );
  }

  if (item.kind === "highlight") {
    return (
      <div className="my-4 inline-block -rotate-1 rounded-xl border-2 border-marker-pink/70 bg-marker-pink/10 px-5 py-3 shadow-md">
        <p className="font-display text-3xl font-semibold leading-snug text-ink sm:text-4xl">{text}</p>
      </div>
    );
  }

  if (item.kind === "diagram") {
    return (
      <figure className="w-full">
        <BoardDiagram diagram={item.diagram} />
        {text ? <figcaption className="font-display text-xl text-ink-soft">{text}</figcaption> : null}
      </figure>
    );
  }

  if (item.kind === "divider") {
    return <div className="my-5 border-t-2 border-dashed border-ink/15" />;
  }

  return <p className="py-1.5 font-display text-2xl leading-snug text-ink sm:text-3xl">{text}</p>;
}

function EmptyBoard({ hint }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-dashed border-ink/20">
        <span className="font-display text-3xl text-marker-blue">✎</span>
      </div>
      <p className="mt-4 font-display text-2xl text-ink-soft">{hint}</p>
    </div>
  );
}

export default function Whiteboard({ items = [], className, emptyHint = "Your whiteboard is ready." }) {
  let stepCount = 0;
  const rendered = items.map((item) => {
    if (item.kind === "step") stepCount += 1;
    return { item, step: stepCount };
  });

  const totalSteps = stepCount;
  const emittedSteps = useRef(null);

  useEffect(() => {
    if (emittedSteps.current === null) {
      emittedSteps.current = totalSteps;
      return;
    }
    const added = totalSteps - emittedSteps.current;
    if (added <= 0) {
      if (added < 0) emittedSteps.current = totalSteps;
      return;
    }
    for (let i = 0; i < added; i += 1) {
      base44.analytics.track({ eventName: "whiteboard_step_added" });
    }
    emittedSteps.current = totalSteps;
  }, [totalSteps]);

  return (
    <div className={cn("board-grid relative h-full w-full overflow-y-auto", className)}>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-marker-blue/[0.03] via-transparent to-marker-pink/[0.05]" />
      <div className="relative mx-auto flex min-h-full w-full max-w-3xl flex-col px-6 py-9 sm:px-10">
        {rendered.length === 0 ? (
          <EmptyBoard hint={emptyHint} />
        ) : (
          <div className="pb-4">
            {rendered.map(({ item, step }, index) => (
              <motion.div
                key={`${index}-${item.kind}-${item.text}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.4) }}
              >
                <BoardItem item={item} step={step} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}