"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { AgentRoute } from "@/components/agent-route";
import { useFeedback } from "@/components/feedback";
import { Icon } from "@/components/icons";
import { PageSections } from "@/components/page-sections";
import {
  Bar, Bullets, DarkBar, ErrorNote, Loading, PageTitle, PriorityTag, ScoreCard, Section, Sheet, Status, primaryButton, quietButton, textLink,
} from "@/components/ui";
import { api, formatDate, useAction, useApi } from "@/lib/api";
import type { Gap, Match, Report, Task } from "@/lib/types";

const REQUIREMENT = {
  matched: { tone: "good", label: "Matched" },
  partial: { tone: "warn", label: "Partial" },
  missing: { tone: "bad", label: "Missing" },
} as const;

const BACK = { href: "/reports", label: "All reports" };

export default function ReportPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: report, error, reload, setData } = useApi<Report>(`/reports/${id}`, (r) => r.status === "running");
  const action = useAction();
  const { toast, confirm } = useFeedback();
  if (!report) return <><PageTitle title="Report" back={BACK} /><Loading error={error} onRetry={reload} /></>;

  const retry = () =>
    action.run(async () => {
      await api(`/reports/${id}/retry`, { method: "POST" });
      reload();
    });

  const remove = async () => {
    const sure = await confirm({
      title: "Delete this report?",
      body: "Your roadmap progress is deleted too. This can't be undone.",
      confirmLabel: "Delete report",
    });
    if (!sure) return;
    action.run(async () => {
      await api(`/reports/${id}`, { method: "DELETE" });
      toast("The report was deleted.");
      router.push("/reports");
    });
  };

  const mark = (taskId: string, done: boolean) =>
    setData((r) => r && { ...r, tasks: r.tasks.map((t) => (t.id === taskId ? { ...t, done } : t)) });

  const toggle = async (task: Task) => {
    mark(task.id, !task.done);
    try {
      await api(`/reports/${id}/tasks/${task.id}`, { method: "PATCH", json: { done: !task.done } });
    } catch (reason) {
      mark(task.id, task.done);
      toast(`"${task.title}" wasn't saved. ${(reason as Error).message}`, "bad"); // the roadmap is far below the page's error note
    }
  };

  const sections: [string, string][] = [];
  if (report.match) sections.push(["match", "Match"], ["requirements", "Requirements"]);
  if (report.gap) sections.push(["skills", "Skills to build"]);
  if (report.gap && report.tasks.length > 0) sections.push(["roadmap", "Roadmap"]);

  return (
    <>
      <PageTitle title={report.target_role} back={BACK}>
        {report.company && `${report.company}. `}
        {formatDate(report.created_at)}, using <Link href={`/cv/${report.cv_id}`} className={textLink}>{report.cv_filename}</Link>
      </PageTitle>
      {error && <ErrorNote>{error}</ErrorNote>}
      {report.status === "running" && (
        <AgentRoute agents={report.job_id ? ["cv", "job", "skill"] : ["cv", "skill"]} current={report.current_agent} />
      )}
      {report.status === "failed" && (
        <ErrorNote action={<button type="button" disabled={action.busy} onClick={retry} className={quietButton}>Retry</button>}>
          {report.error}
        </ErrorNote>
      )}
      {action.error && <ErrorNote>{action.error}</ErrorNote>}
      {sections.length > 0 && <PageSections items={sections} />}
      {report.match && <MatchView match={report.match} firstSteps={report.gap && <FirstSteps report={report} gap={report.gap} />} />}
      {!report.match && report.gap && <p className="max-w-3xl text-2xl leading-snug tracking-[-0.02em]">{report.gap.summary}</p>}
      {!report.match && report.gap && <div className="mt-6"><FirstSteps report={report} gap={report.gap} /></div>}
      {report.gap && <GapView report={report} gap={report.gap} onToggle={toggle} />}
      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4 text-muted">
        <p className="max-w-prose">AI agents wrote these judgements and can be wrong. Use them to guide your decisions, not as a measure of your chances.</p>
        <button type="button" disabled={action.busy || report.status === "running"} onClick={remove} className={quietButton}>Delete report</button>
      </div>
    </>
  );
}

function requirementCounts({ requirements }: Match) {
  const count = (status: keyof typeof REQUIREMENT) => requirements.filter((r) => r.status === status).length;
  return `${count("matched")} matched, ${count("partial")} partial, ${count("missing")} missing`;
}

function MatchView({ match, firstSteps }: { match: Match; firstSteps: ReactNode }) {
  return (
    <>
      <div id="match" className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <ScoreCard title="Match with this job" value={match.score}>
          {match.breakdown.map((part) => (
            <DarkBar key={part.label} label={part.label} value={`${part.score}%, counts for ${part.weight}%`} fill={part.score} />
          ))}
        </ScoreCard>
        <div className="flex flex-col gap-4">
          <Sheet className="flex flex-1 flex-col p-5 sm:p-6">
            <h2 className="text-sm text-muted">The short version</h2>
            <p className="mt-3 text-2xl leading-snug tracking-[-0.02em]">{match.summary}</p>
            <p className="mt-auto pt-8 text-sm text-muted">A matched requirement counts fully and a partial one counts half.</p>
          </Sheet>
          {firstSteps}
        </div>
      </div>

      <Section id="requirements" title="Requirements" aside={requirementCounts(match)}>
        <Sheet className="divide-y divide-line">
          {match.requirements.map((r, i) => (
            <div key={i} className="grid gap-x-4 gap-y-1 px-5 py-4 sm:px-6 sm:grid-cols-[13rem_7rem_1fr]">
              <span>
                <span className="font-medium">{r.name}</span>
                {!r.required && <span className="text-muted"> (preferred)</span>}
              </span>
              <Status tone={REQUIREMENT[r.status].tone}>{REQUIREMENT[r.status].label}</Status>
              <span>{r.evidence}</span>
            </div>
          ))}
          {match.experience.required_years > 0 && (
            <div className="px-5 py-4 sm:px-6"><span className="font-medium">Experience ({match.experience.required_years}+ years asked): </span>{match.experience.explanation}</div>
          )}
          {match.education.requirement && (
            <div className="px-5 py-4 sm:px-6"><span className="font-medium">Education ({match.education.requirement}): </span>{match.education.explanation}</div>
          )}
        </Sheet>
      </Section>

      <div className="grid gap-x-6 md:grid-cols-2">
        {match.strengths.length > 0 && <Section title="In your favour"><Sheet className="p-5"><Bullets items={match.strengths} /></Sheet></Section>}
        {match.concerns.length > 0 && <Section title="Likely concerns"><Sheet className="p-5"><Bullets items={match.concerns} /></Sheet></Section>}
      </div>
    </>
  );
}

/** The top gaps with the first open task for each, so the reader knows where to begin. */
function FirstSteps({ report, gap }: { report: Report; gap: NonNullable<Report["gap"]> }) {
  const steps = gap.gaps
    .map((g) => ({ skill: g.skill, task: report.tasks.find((t) => !t.done && t.skill.toLowerCase() === g.skill.toLowerCase()) }))
    .filter((step) => step.task)
    .slice(0, 3);
  if (steps.length === 0) return null;
  return (
    <div className="rounded-2xl bg-good-tint p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl tracking-[-0.02em]">Start with these</h2>
        <a href="#roadmap" className={primaryButton}>Go to roadmap</a>
      </div>
      <ul className="mt-4 space-y-2.5">
        {steps.map(({ skill, task }) => (
          <li key={skill} className="flex gap-3">
            <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-good" />
            <span><span className="font-medium">{skill}: </span>{task?.title} <span className="text-muted">({task?.hours} h)</span></span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function GapView({ report, gap, onToggle }: { report: Report; gap: NonNullable<Report["gap"]>; onToggle: (task: Task) => void }) {
  const done = report.tasks.filter((t) => t.done).length;
  const weeks = gap.phases.reduce((sum, p) => sum + p.weeks, 0);
  return (
    <>
      <Section id="skills" title="Skills to build">
        {report.match && <p className="mb-5 max-w-2xl text-lg text-muted">{gap.summary}</p>}
        {gap.gaps.length > 0 && (
          <Sheet className="divide-y divide-line">
            {gap.gaps.map((g) => <GapRow key={g.skill} gap={g} tasks={report.tasks.filter((t) => t.skill.toLowerCase() === g.skill.toLowerCase())} />)}
          </Sheet>
        )}
      </Section>

      {report.tasks.length > 0 && (
        <Section id="roadmap" title="Roadmap" aside={`About ${weeks} ${weeks === 1 ? "week" : "weeks"} at ${report.weekly_hours} hours a week`}>
          <div className="border-y border-line py-5">
            <p className="text-4xl tracking-[-0.035em]">{done} <span className="text-lg tracking-normal text-muted">of {report.tasks.length} tasks done</span></p>
            <Bar label="Roadmap progress" value={Math.round((100 * done) / report.tasks.length)} />
          </div>
          <ol>
            {gap.phases.map((phase, i) => {
              const tasks = report.tasks.filter((t) => t.phase === i);
              const complete = tasks.length > 0 && tasks.every((t) => t.done);
              return (
                <li key={i} className="grid gap-x-8 gap-y-4 border-b border-line py-8 last:border-0 lg:grid-cols-[1fr_1.7fr]">
                  <div>
                    {complete ? <Status tone="good">{`Step ${i + 1} done`}</Status> : <p className="text-sm text-muted">Step {i + 1}</p>}
                    <h3 className="mt-2 text-2xl tracking-[-0.025em]">{phase.title}</h3>
                    <p className="mt-2 text-muted">{phase.goal}</p>
                    <p className="mt-2 text-muted">{phase.hours} hours, about {phase.weeks} {phase.weeks === 1 ? "week" : "weeks"}</p>
                  </div>
                  <div>
                    <Sheet className="divide-y divide-line overflow-hidden">
                      {tasks.map((task) => (
                        <label key={task.id} className="flex cursor-pointer items-start gap-3.5 px-5 py-4 transition-colors hover:bg-paper">
                          <input type="checkbox" checked={task.done} onChange={() => onToggle(task)} className="mt-0.5 size-5 shrink-0 accent-ink" />
                          <span className="flex-1">
                            <span className={task.done ? "text-muted line-through" : ""}>{task.title}</span>
                            <span className="block text-sm text-muted">{task.skill}</span>
                          </span>
                          <span className="shrink-0 font-mono text-sm text-muted">{task.hours} h</span>
                        </label>
                      ))}
                    </Sheet>
                    <p className="mt-3 rounded-xl bg-tint px-5 py-4"><span className="text-muted">You can then show: </span>{phase.milestone}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </Section>
      )}

      {gap.current_skills.length > 0 && (
        <Section title="What you already bring">
          <Sheet className="divide-y divide-line">
            {gap.current_skills.map((s) => (
              <div key={s.skill} className="grid gap-x-4 gap-y-1 px-5 py-4 sm:px-6 sm:grid-cols-[13rem_7rem_1fr]">
                <span className="font-medium">{s.skill}</span>
                <span className="capitalize">{s.level}</span>
                <span className="text-muted">{s.note}</span>
              </div>
            ))}
          </Sheet>
        </Section>
      )}
    </>
  );
}

function GapRow({ gap, tasks }: { gap: Gap; tasks: Task[] }) {
  return (
    <div className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <h3 className="text-xl tracking-[-0.02em]">{gap.skill}</h3>
        <PriorityTag priority={gap.priority} />
      </div>
      <p className="text-muted">
        {gap.current_level === "none" ? "Not shown yet" : `Now ${gap.current_level}`}, aim for {gap.target_level}
        {tasks.length > 0 && `. ${tasks.filter((t) => t.done).length} of ${tasks.length} tasks done`}
      </p>
      <p className="mt-1 max-w-prose">{gap.reason}</p>
      {gap.resources.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
          {gap.resources.map((r) => (
            <li key={r.url}>
              <a href={r.url} target="_blank" rel="noreferrer" className={`${textLink} inline-flex items-center gap-1`}>{r.title}<Icon name="external" className="size-3.5" /></a> <span className="text-muted">{r.provider}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
