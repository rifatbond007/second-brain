import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import type { Priority } from "@/lib/types";
import { Icon, type IconName } from "./icons";

const BUTTON =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-full px-4.5 py-2 font-medium transition active:not-disabled:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-55";
export const primaryButton = `${BUTTON} bg-ink text-white enabled:hover:bg-ink/80 [a&]:hover:bg-ink/80`;
export const quietButton = `${BUTTON} border border-line bg-sheet shadow-xs enabled:hover:border-muted enabled:hover:bg-paper [a&]:hover:border-muted [a&]:hover:bg-paper`;
export const dangerButton = `${BUTTON} bg-bad text-white hover:brightness-90`;
export const textLink = "font-medium text-ink underline decoration-ink/30 underline-offset-3 hover:decoration-ink";

const FIELD =
  "mt-1.5 w-full rounded-lg border border-muted/50 bg-sheet px-3 py-2 placeholder:text-muted hover:border-muted focus:border-ink";
const DARK_FIELD = "mt-1.5 w-full rounded-lg border border-white/40 bg-white/10 px-3 py-2 placeholder:text-white/60 hover:border-white/70 focus-visible:outline-white";

export function Field({ label, hint, dark = false, ...props }: { label: string; hint?: string; dark?: boolean } & ComponentProps<"input">) {
  return (
    <label className="block">
      <span className="font-medium">{label}</span>
      {hint && <span className="text-muted"> {hint}</span>}
      <input {...props} className={dark ? DARK_FIELD : FIELD} />
    </label>
  );
}

export function TextArea({ label, ...props }: { label: string } & ComponentProps<"textarea">) {
  return (
    <label className="block">
      <span className="font-medium">{label}</span>
      <textarea {...props} className={`${FIELD} block`} />
    </label>
  );
}

export function DeleteButton({ label, ...props }: { label: string } & Omit<ComponentProps<"button">, "children">) {
  return (
    <button type="button" {...props} aria-label={label} title="Delete" className="grid size-10 shrink-0 place-items-center rounded-md text-muted transition-colors enabled:hover:bg-bad-tint enabled:hover:text-bad disabled:opacity-50">
      <Icon name="trash" />
    </button>
  );
}

export function PageTitle({ title, children, actions, back }: {
  title: string;
  children?: ReactNode;
  actions?: ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <div className="mb-8 lg:mb-10">
      {back && (
        <Link href={back.href} className="mb-3 inline-flex items-center gap-1.5 text-muted hover:text-ink">
          <Icon name="back" className="size-4" />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-3xl leading-[1.08] font-normal tracking-[-0.035em] wrap-anywhere lg:text-[2.75rem]">{title}</h1>
          {children && <div className="mt-3 max-w-2xl text-lg text-muted wrap-anywhere">{children}</div>}
        </div>
        {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
      </div>
    </div>
  );
}

export function Section({ id, title, aside, children }: { id?: string; title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="mt-10 lg:mt-14">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 className="text-2xl font-normal tracking-[-0.025em]">{title}</h2>
        {aside && <div className="text-muted">{aside}</div>}
      </div>
      {children}
    </section>
  );
}

export function Sheet({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-line bg-sheet ${className}`}>{children}</div>;
}

export function EmptyState({ icon, title, children, actions }: { icon: IconName; title: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <Sheet className="flex flex-col items-center px-6 py-10 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-tint text-ink"><Icon name={icon} /></span>
      <h2 className="mt-4 text-lg font-semibold">{title}</h2>
      <p className="mt-1 max-w-md text-muted">{children}</p>
      {actions && <div className="mt-5 flex flex-wrap justify-center gap-3">{actions}</div>}
    </Sheet>
  );
}

export function ErrorNote({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div role="alert" className="my-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-bad/30 bg-bad-tint p-4">
      <div className="flex min-w-0 flex-1 basis-64 gap-3">
        <Icon name="alert" className="mt-0.5 size-5 text-bad" />
        <p className="max-w-prose min-w-0 wrap-anywhere">
          <span className="font-medium text-bad">Problem: </span>
          {children}
        </p>
      </div>
      {action}
    </div>
  );
}

/** Placeholder blocks while a page loads, or the reason it couldn't with a way to try again. */
export function Loading({ error, onRetry, rows = 3 }: { error?: string; onRetry: () => void; rows?: number }) {
  if (error) {
    return <ErrorNote action={<button type="button" onClick={onRetry} className={quietButton}>Try again</button>}>{error}</ErrorNote>;
  }
  return (
    <div role="status">
      <span className="sr-only">Loading…</span>
      <Sheet className="animate-pulse divide-y divide-line">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="space-y-2.5 p-5">
            <div className="h-4 w-2/5 rounded bg-tint" />
            <div className="h-4 w-3/5 rounded bg-tint" />
          </div>
        ))}
      </Sheet>
    </div>
  );
}

export function Bar({ label, value }: { label: string; value: number }) {
  return (
    <div role="meter" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} className="mt-1.5 h-2 overflow-hidden rounded-full bg-tint">
      <div className="h-full origin-left animate-grow rounded-full bg-ink transition-[width] duration-500" style={{ width: `${value}%` }} />
    </div>
  );
}

/** A score as a ring. Colour never carries meaning here; the number does. */
export function Ring({ value, className = "size-12 text-sm", track = "stroke-white" }: { value: number; className?: string; track?: string }) {
  return (
    <span className={`relative grid shrink-0 place-items-center font-medium tabular-nums ${className}`}>
      <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 -rotate-90 fill-none stroke-9">
        <circle cx="50" cy="50" r="42" className={track} />
        {value > 0 && <circle cx="50" cy="50" r="42" strokeLinecap="round" strokeDasharray={`${2.64 * value} 264`} className="animate-ring stroke-ink" />}
      </svg>
      {value}
    </span>
  );
}

/** The one black card on a page: a headline score, then what it is made of. */
export function ScoreCard({ title, value, unit = "/ 100", children }: { title: string; value: ReactNode; unit?: string; children: ReactNode }) {
  return (
    <div className="flex h-full flex-col rounded-2xl bg-ink p-5 text-white sm:p-6">
      <h2 className="max-w-sm text-xl tracking-[-0.02em]">{title}</h2>
      <p className="mt-8 mb-6 text-7xl tracking-[-0.04em] lg:mt-auto lg:pt-8">
        {value} <span className="text-2xl tracking-normal text-white/65">{unit}</span>
      </p>
      {children}
    </div>
  );
}

/** A labelled bar on a ScoreCard. `size` scales the track, so parts with more weight are longer. */
export function DarkBar({ label, value, fill, size = 100 }: { label: string; value: string; fill: number; size?: number }) {
  return (
    <div className="border-t border-white/20 py-3.5 last:pb-0">
      <div className="flex justify-between gap-4"><span>{label}</span><span className="shrink-0 font-mono">{value}</span></div>
      <div className="mt-2.5 h-1.5 rounded-full bg-white/20" style={{ width: `${size}%` }}>
        <div className="h-full origin-left animate-grow rounded-full bg-white" style={{ width: `${fill}%` }} />
      </div>
    </div>
  );
}

const PASTELS = ["bg-[#fdf1c9]", "bg-[#d5f5e3]", "bg-[#ebe7fd]", "bg-[#fde3e8]", "bg-[#dceefb]"];

/** A soft card colour that stays with its item wherever it is listed. */
export const pastel = (id: string) => PASTELS[[...id].reduce((sum, c) => sum + c.charCodeAt(0), 0) % PASTELS.length];

const TONES: Record<"good" | "warn" | "bad" | "busy", { color: string; icon?: IconName }> = {
  good: { color: "bg-good-tint text-good", icon: "check" },
  warn: { color: "bg-warn-tint text-warn", icon: "minus" },
  bad: { color: "bg-bad-tint text-bad", icon: "close" },
  busy: { color: "bg-tint text-ink" },
};

/** A status is always an icon plus a word, never colour alone. */
export function Status({ tone, children }: { tone: keyof typeof TONES; children: ReactNode }) {
  const { color, icon } = TONES[tone];
  return (
    <span className={`inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-sm font-medium ${color}`}>
      {icon ? <Icon name={icon} className="size-3.5 stroke-3" /> : <span aria-hidden="true" className="size-2 animate-pulse rounded-full bg-current" />}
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
    <span className="inline-flex shrink-0 items-center gap-2 text-sm text-muted">
      <span className="flex items-end gap-0.5" aria-hidden="true">
        {[1, 2, 3].map((n) => (
          <span key={n} style={{ height: 4 + n * 3 }} className={`w-1 rounded-sm ${n <= bars ? "bg-route" : "bg-line"}`} />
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

export function Chips({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item, i) => (
        <li key={i} className="rounded-full bg-tint px-3 py-0.5">{item}</li>
      ))}
    </ul>
  );
}
