"use client";

import { useState } from "react";
import { Icon } from "./icons";

export function CopyButton({ text, label, className }: { text: string; label: string; className: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2000);
  };
  return (
    <button type="button" onClick={copy} className={className}>
      <Icon name={state === "copied" ? "check" : "copy"} className="size-4" />
      <span aria-live="polite">{state === "copied" ? "Copied" : state === "failed" ? "Couldn't copy" : label}</span>
    </button>
  );
}

/** Code on a dark panel, with one tab per language when there are several. */
export function Code({ files, className = "" }: { files: Record<string, string>; className?: string }) {
  const names = Object.keys(files);
  const [name, setName] = useState(names[0]);
  return (
    <div className={`flex min-w-0 flex-col overflow-hidden rounded-2xl bg-ink text-white ${className}`}>
      <div className="flex items-center justify-between gap-3 border-b border-white/15 py-2 pr-3 pl-2">
        {names.length > 1 ? (
          <div role="group" aria-label="Language" className="flex">
            {names.map((n) => (
              <button key={n} type="button" aria-pressed={n === name} onClick={() => setName(n)} className={`rounded-full px-3.5 py-1.5 text-sm focus-visible:outline-white ${n === name ? "bg-white/15" : "text-white/70 hover:text-white"}`}>{n}</button>
            ))}
          </div>
        ) : (
          <span className="px-3 text-sm text-white/70">{name}</span>
        )}
        <CopyButton text={files[name]} label="Copy" className="flex items-center gap-2 rounded-full px-3 py-1.5 text-sm text-white/70 hover:text-white focus-visible:outline-white" />
      </div>
      <pre tabIndex={0} aria-label={`${name} code`} className="flex-1 overflow-auto p-5 font-mono text-sm leading-relaxed focus-visible:-outline-offset-2 focus-visible:outline-white"><code>{files[name]}</code></pre>
    </div>
  );
}
