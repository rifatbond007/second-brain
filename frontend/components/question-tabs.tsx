"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { QuestionList } from "./site";

/** Questions sorted into tabs. Arrow keys, Home and End move between the tabs. */
export function QuestionTabs({ groups }: { groups: readonly (readonly [label: string, items: readonly (readonly [string, ReactNode])[]])[] }) {
  const [at, setAt] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const move = (e: KeyboardEvent) => {
    const last = groups.length - 1;
    const to = { ArrowRight: at === last ? 0 : at + 1, ArrowLeft: at === 0 ? last : at - 1, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setAt(to);
    tabs.current[to]?.focus();
  };

  return (
    <div className="min-w-0">
      <div role="tablist" aria-label="Question topics" onKeyDown={move} className="flex gap-6 overflow-x-auto border-b border-line">
        {groups.map(([label], i) => (
          <button
            key={label}
            ref={(element) => { tabs.current[i] = element; }}
            type="button"
            role="tab"
            id={`question-tab-${i}`}
            aria-selected={i === at}
            aria-controls="question-panel"
            tabIndex={i === at ? 0 : -1}
            onClick={() => setAt(i)}
            className={`shrink-0 border-b-2 py-3 font-medium transition-colors focus-visible:-outline-offset-2 ${i === at ? "border-ink" : "border-transparent text-muted hover:text-ink"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <div key={at} role="tabpanel" id="question-panel" aria-labelledby={`question-tab-${at}`}>
        <QuestionList name={groups[at][0]} items={groups[at][1]} />
      </div>
    </div>
  );
}
