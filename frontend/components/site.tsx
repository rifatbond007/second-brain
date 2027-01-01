import Link from "next/link";
import type { ReactNode } from "react";
import { REPO } from "@/lib/site";
import { Icon } from "./icons";
import { primaryButton } from "./ui";

export const WIDTH = "mx-auto max-w-6xl px-4 sm:px-8";
export const TITLE = "font-normal tracking-[-0.025em] text-balance";
export const H2 = `${TITLE} text-[clamp(2rem,4vw,2.875rem)] leading-[1.08]`;
/** The short line above a section headline. */
export const EYEBROW = "text-muted";

/** A block between the page's thin guide lines, with a dot where the lines cross. */
export function Frame({ id, label, children, className = "py-20 lg:py-28" }: { id?: string; label?: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} aria-label={label} className="border-t border-line">
      <div className={`relative lg:border-x lg:border-line ${WIDTH} ${className}`}>
        <span aria-hidden="true" className="absolute -top-[3px] -left-[3px] hidden size-[5px] rounded-full bg-muted xl:block" />
        <span aria-hidden="true" className="absolute -top-[3px] -right-[3px] hidden size-[5px] rounded-full bg-muted xl:block" />
        {children}
      </div>
    </section>
  );
}

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 text-lg font-semibold">
      <svg viewBox="0 0 24 24" className="size-5 fill-route" aria-hidden="true"><path d="M12 2 21 21 12 16.5 3 21Z" /></svg>
      CareerPilot
    </Link>
  );
}

/** The top of a site page: a large light headline, an introduction and its actions. */
export function Hero({ title, children, actions, note }: { title: ReactNode; children: ReactNode; actions?: ReactNode; note?: string }) {
  return (
    <div className={`pt-16 pb-16 lg:pt-24 lg:pb-20 ${WIDTH}`}>
      <h1 className={`${TITLE} max-w-4xl animate-rise text-[clamp(2.6rem,5.4vw,4.25rem)] leading-[1.04]`}>{title}</h1>
      <div className="mt-7 grid animate-rise items-start gap-x-10 gap-y-7 [animation-delay:0.1s] lg:grid-cols-[1.7fr_1fr]">
        <p className="max-w-2xl text-lg text-pretty text-muted">{children}</p>
        {actions && (
          <div>
            <div className="flex flex-wrap gap-2.5">{actions}</div>
            {note && <p className="mt-3 text-sm text-muted">{note}</p>}
          </div>
        )}
      </div>
    </div>
  );
}

/** Questions that open one at a time. */
export function QuestionList({ name, items }: { name: string; items: readonly (readonly [string, ReactNode])[] }) {
  return items.map(([question, answer], i) => (
    <details key={question} name={name} open={i === 0} className="group border-b border-line">
      <summary className="flex items-center justify-between gap-6 py-5 text-lg font-medium [&::-webkit-details-marker]:hidden">
        {question}
        <span className="grid size-7 shrink-0 place-items-center rounded-full border border-line bg-sheet">
          <Icon name="plus" className="size-3.5 group-open:hidden" />
          <Icon name="minus" className="hidden size-3.5 group-open:block" />
        </span>
      </summary>
      <p className="max-w-prose pb-6 text-muted">{answer}</p>
    </details>
  ));
}

export function Questions({ title, items }: { title: string; items: readonly (readonly [string, ReactNode])[] }) {
  return (
    <div className="grid gap-x-14 gap-y-10 lg:grid-cols-[1fr_1.7fr]">
      <h2 className={`${H2} reveal`}>{title}</h2>
      <div className="border-t border-line"><QuestionList name={title} items={items} /></div>
    </div>
  );
}

export function UploadCall({ title }: { title: string }) {
  return (
    <Frame className="py-24 lg:py-36">
      <p className={EYEBROW}>No account. No card.</p>
      <h2 className={`${TITLE} reveal mt-4 max-w-4xl text-[clamp(2.75rem,6vw,4.5rem)] leading-[1.05]`}>{title}</h2>
      <Link href="/cv" className={`${primaryButton} mt-10 min-h-13 px-8 text-lg`}>Upload your CV</Link>
    </Frame>
  );
}

/** Long text: documentation, blog posts and policies. */
export function Prose({ children }: { children: ReactNode }) {
  return <div className="prose max-w-2xl">{children}</div>;
}

const FOOTER = [
  ["Product", [["/how-it-works", "How it works"], ["/pricing", "Pricing"], ["/help", "Help"], ["/dashboard", "Dashboard"]]],
  ["Platforms", [["/platforms#web", "Web app"], ["/docs/install#ubuntu", "Ubuntu"], ["/docs/install#windows", "Windows"], ["/platforms#api", "REST API"]]],
  ["Developers", [["/developers", "Overview"], ["/docs", "Docs"], ["/docs/api", "API reference"], [REPO, "GitHub"]]],
  ["More", [["/blog", "Blog"], ["/changelog", "Changelog"], ["/privacy", "Privacy"], ["/ai-disclosure", "AI disclosure"]]],
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className={`grid grid-cols-2 gap-x-8 gap-y-10 py-14 lg:grid-cols-[1.6fr_repeat(4,1fr)] ${WIDTH}`}>
        <div className="col-span-2 lg:col-span-1">
          <Logo />
          <p className="mt-3 max-w-56 text-muted">Know how you fit a job, and what to learn for it.</p>
        </div>
        {FOOTER.map(([title, links]) => (
          <nav key={title} aria-label={title}>
            <h2 className="font-medium">{title}</h2>
            <ul className="mt-2.5">
              {links.map(([href, label]) => <li key={label}><Link href={href} className="inline-block py-1 text-muted hover:text-ink">{label}</Link></li>)}
            </ul>
          </nav>
        ))}
      </div>
      <div className={WIDTH}>
        <p className="flex flex-wrap justify-between gap-x-8 gap-y-1 border-t border-line py-6 text-sm text-muted">
          <span>© 2026 CareerPilot AI</span>
          <span>AI results can be wrong. Use them as guidance.</span>
        </p>
      </div>
    </footer>
  );
}
