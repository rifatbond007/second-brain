import type { ComponentProps, ReactNode } from "react";
import type { Priority } from "@/lib/types";

const BUTTON =
  "inline-flex items-center justify-center rounded-sm px-4 py-2 font-medium disabled:cursor-not-allowed disabled:opacity-60";
export const primaryButton = `${BUTTON} bg-route text-white hover:bg-route-dark`;
export const quietButton = `${BUTTON} border border-line bg-sheet hover:border-muted`;
export const textLink = "font-medium text-airway underline decoration-airway/40 underline-offset-3 hover:decoration-airway";

const FIELD = "mt-1 w-full rounded-sm border border-muted/60 bg-sheet px-3 py-2 placeholder:text-muted";

export function Field({ label, hint, ...props }: { label: string; hint?: string } & ComponentProps<"input">) {
  return (
    <label className="block">
      <span className="font-medium">{label}</span>
      {hint && <span className="text-muted"> {hint}</span>}
      <input {...props} className={FIELD} />
    </label>
  );
}

export function TextArea({ label, ...props }: { label: string } & ComponentProps<"textarea">) {
  return (
    <label className="block">
      <span className="font-medium">{label}</span>
      <textarea {...props} className={FIELD} />
    </label>
  );
}

export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-8">
      <h1 className="text-3xl font-semibold wrap-anywhere">{title}</h1>
      {children && <div className="mt-1 max-w-prose text-muted">{children}</div>}
    </div>
  );
}

export function Section({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="mt-10">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 className="text-xl font-semibold">{title}</h2>
        {aside && <div className="text-muted">{aside}</div>}
      </div>
      {children}
    </section>
  );
}

export function Sheet({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-sm border border-line bg-sheet ${className}`}>{children}</div>;
}

export function ErrorNote({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div role="alert" className="my-4 flex flex-wrap items-center justify-between gap-3 rounded-sm border border-bad/40 bg-sheet p-4">
      <p className="max-w-prose">
        <span className="font-medium text-bad">Problem: </span>
        {children}
      </p>
      {action}
    </div>
  );
}

export function Loading({ error }: { error?: string }) {
  return error ? <ErrorNote>{error}</ErrorNote> : <p className="text-muted">Loading…</p>;
}

export function Meter({ label, value, note }: { label: string; value: number; note?: string }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <span>
          {label}
          {note && <span className="text-muted"> {note}</span>}
        </span>
        <span className="font-medium tabular-nums">{value}%</span>
      </div>
      <div role="meter" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} className="mt-1 h-2 rounded-r-sm bg-tint">
        <div className="h-full rounded-r-sm bg-airway" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

export function Score({ value, label }: { value: number; label: string }) {
  return (
    <div>
      <div className="font-display text-5xl font-semibold">
        {value}
        <span className="text-xl font-medium text-muted">/100</span>
      </div>
      <div className="mt-1 text-muted">{label}</div>
    </div>
  );
}

const TONES = {
  good: { color: "text-good", icon: "M3 8.5 6.5 12 13 4.5" },
  warn: { color: "text-warn", icon: "M3 8h10" },
  bad: { color: "text-bad", icon: "M4 4l8 8M12 4l-8 8" },
} as const;

/** A status is always an icon plus a word, never colour alone. */
export function Status({ tone, children }: { tone: keyof typeof TONES; children: ReactNode }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 font-medium ${TONES[tone].color}`}>
      <svg viewBox="0 0 16 16" className="size-4 fill-none stroke-current stroke-2" aria-hidden="true">
        <path d={TONES[tone].icon} />
      </svg>
      {children}
    </span>
  );
}

const PRIORITY = {
  high: { bars: 3, label: "High priority" },
  medium: { bars: 2, label: "Medium priority" },
  low: { bars: 1, label: "Low priority" },
};

export function PriorityTag({ priority }: { priority: Priority }) {
  const { bars, label } = PRIORITY[priority];
  return (
    <span className="inline-flex shrink-0 items-center gap-2 text-muted">
      <span className="flex items-end gap-0.5" aria-hidden="true">
        {[1, 2, 3].map((n) => (
          <span key={n} style={{ height: 4 + n * 3 }} className={`w-1 ${n <= bars ? "bg-route" : "bg-line"}`} />
        ))}
      </span>
      {label}
    </span>
  );
}

export function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-5 marker:text-muted">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}
