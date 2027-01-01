"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "./icons";
import { DarkBar } from "./ui";

function Card({ label, title, children, dark = false }: { label: string; title: string; children: ReactNode; dark?: boolean }) {
  return (
    <div className={`flex flex-col rounded-2xl p-5 sm:p-6 ${dark ? "bg-ink text-white lg:row-span-2" : "border border-line bg-sheet"}`}>
      <p className={`mb-3 font-mono text-xs tracking-[0.04em] uppercase ${dark ? "text-white/65" : "text-muted"}`}>{label}</p>
      <h3 className={dark ? "max-w-sm text-2xl tracking-[-0.02em]" : "text-lg font-medium"}>{title}</h3>
      <div className={dark ? "mt-8 lg:mt-auto lg:pt-8" : "mt-4 flex-1 rounded-xl bg-tint p-5"}>{children}</div>
    </div>
  );
}

function Mark({ children }: { children: ReactNode }) {
  return <mark className="rounded bg-route/12 px-1 font-medium text-route">{children}</mark>;
}

function Row({ left, right }: { left: ReactNode; right: ReactNode }) {
  return <li className="flex items-start justify-between gap-4 border-b border-line py-2 first:pt-0 last:border-0 last:pb-0"><span>{left}</span><span className="shrink-0 text-muted">{right}</span></li>;
}

const PASSED = <span className="flex items-center gap-1.5 text-good"><Icon name="check" className="size-4" />Pass</span>;

const TASKS = [
  ["Write a Dockerfile for your API", "6 h", true],
  ["Run the API and database with Compose", "8 h", false],
  ["Deploy to a local Kubernetes cluster", "10 h", false],
] as const;

const STEPS = [
  {
    name: "Read",
    intro: "The CV agent reads your PDF or Word file, scores it and rewrites weak lines. Fixed checks show whether hiring software can read it too.",
    cards: (
      <>
        <Card dark label="01 · Score" title="A quality score you can act on">
          <p className="mb-8 text-7xl tracking-[-0.04em]">74<span className="text-2xl tracking-normal text-white/65"> / 100</span></p>
          <DarkBar label="Content" value="70" fill={70} />
          <DarkBar label="Structure" value="80" fill={80} />
          <DarkBar label="Impact" value="45" fill={45} />
          <DarkBar label="Clarity" value="100" fill={100} />
        </Card>
        <Card label="02 · Edits" title="Weak lines, rewritten">
          <p className="text-muted line-through">Built endpoints for the mobile app.</p>
          <p className="mt-3">Built three REST endpoints serving <Mark>[X]</Mark> daily requests for the mobile app.</p>
        </Card>
        <Card label="03 · ATS checks" title="Readable by hiring software">
          <ul>
            <Row left="Standard section headings" right={PASSED} />
            <Row left="Single-column layout" right={PASSED} />
            <Row left="Phone number found" right={PASSED} />
          </ul>
        </Card>
      </>
    ),
  },
  {
    name: "Match",
    intro: "Paste any job description. The job agent judges each requirement against your CV, then fixed weights turn those judgements into points.",
    cards: (
      <>
        <Card dark label="01 · Score" title="A match score that shows its working">
          <p className="mb-8 text-7xl tracking-[-0.04em]">57<span className="text-2xl tracking-normal text-white/65"> / 100</span></p>
          {/* The same weights as backend/app/services/scoring.py. */}
          <DarkBar label="Required skills" value="37 of 55" fill={67} />
          <DarkBar label="Preferred skills" value="0 of 15" fill={0} size={27} />
          <DarkBar label="Experience" value="10 of 20" fill={50} size={36} />
          <DarkBar label="Education" value="10 of 10" fill={100} size={18} />
        </Card>
        <Card label="02 · Requirements" title="Pulls out what the job asks for">
          <p className="leading-loose">
            We need a junior developer with <Mark>Python</Mark> and <Mark>PostgreSQL</Mark>, who can ship with <Mark>Docker</Mark>. <Mark>Kubernetes</Mark> is a plus.
          </p>
        </Card>
        <Card label="03 · Evidence" title="Evidence for every answer">
          <ul>
            <Row left="Python" right="Used in your internship" />
            <Row left="PostgreSQL" right="Used in Library API" />
            <Row left="Docker" right="Not on your CV" />
          </ul>
        </Card>
      </>
    ),
  },
  {
    name: "Learn",
    intro: "The skill agent ranks what is missing and turns it into a roadmap sized to your week, with tasks to tick off and links to learn from.",
    cards: (
      <>
        <Card dark label="01 · Roadmap" title="A roadmap made of real tasks">
          <p className="mb-8 text-7xl tracking-[-0.04em]">1<span className="text-2xl tracking-normal text-white/65"> of 3 done</span></p>
          <ul>
            {TASKS.map(([task, hours, done]) => (
              <li key={task} className="flex items-start gap-3 border-t border-white/20 py-4">
                <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border ${done ? "border-white bg-white text-ink" : "border-white/50"}`}>{done && <Icon name="check" className="size-3.5 stroke-3" />}</span>
                <span className={`flex-1 ${done ? "text-white/65 line-through" : ""}`}>{task}</span>
                <span className="font-mono text-white/65">{hours}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card label="02 · Priorities" title="Biggest gaps first">
          <ul>
            <Row left="Docker" right="High priority" />
            <Row left="Kubernetes" right="Low priority" />
          </ul>
        </Card>
        <Card label="03 · Time" title="Sized to your week">
          <p><span className="text-3xl tracking-tight">8 hours</span> a week</p>
          <p className="mt-1 text-muted">24 hours of tasks, so about 3 weeks.</p>
        </Card>
      </>
    ),
  },
];

/** The three agents as steps. On wide screens they advance on their own once,
 *  while visible, until someone picks a step. On small ones that would shift the page being read. */
export function Pipeline() {
  const box = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(true);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!box.current) return;
    const watch = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.35 });
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);

  return (
    <div ref={box}>
      <div role="group" aria-label="Steps" className="flex items-center gap-2 sm:gap-4">
        {STEPS.map(({ name }, i) => (
          <div key={name} className="contents">
            {i > 0 && (
              <span aria-hidden="true" className="h-px flex-1 bg-line">
                {i <= step && <span className="block h-full bg-route" />}
                {i === step + 1 && auto && (
                  <span
                    onAnimationEnd={() => setStep(i)}
                    style={{ animationPlayState: visible ? "running" : "paused" }}
                    className="block h-full origin-left animate-advance bg-route motion-reduce:hidden max-lg:hidden"
                  />
                )}
              </span>
            )}
            <button
              type="button"
              aria-pressed={i === step}
              onClick={() => {
                setAuto(false);
                setStep(i);
              }}
              className={`min-h-11 rounded-full border px-4 font-medium transition-colors sm:px-5 ${
                i === step ? "border-ink bg-ink text-white" : i < step ? "border-route bg-sheet text-ink" : "border-line bg-sheet text-muted hover:border-muted hover:text-ink"
              }`}
            >
              <span className="mr-2 font-mono text-sm opacity-70 max-sm:hidden">0{i + 1}</span>
              {name}
            </button>
          </div>
        ))}
      </div>
      <div key={step} className="animate-rise">
        <p className="mt-8 max-w-2xl text-lg text-muted lg:min-h-14">{STEPS[step].intro}</p>
        <div className="mt-8 grid gap-4 lg:min-h-144 lg:grid-cols-[1.25fr_1fr] lg:grid-rows-2">{STEPS[step].cards}</div>
      </div>
    </div>
  );
}
