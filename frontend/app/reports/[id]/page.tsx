"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AgentRoute } from "@/components/agent-route";
import {
  Bullets, ErrorNote, Loading, Meter, PageTitle, PriorityTag, Score, Section, Sheet, Status, quietButton, textLink,
} from "@/components/ui";
import { api, formatDate, useAction, useApi } from "@/lib/api";
import type { Gap, Match, Report, Task } from "@/lib/types";

const REQUIREMENT = {
  matched: { tone: "good", label: "Matched" },
  partial: { tone: "warn", label: "Partial" },
  missing: { tone: "bad", label: "Missing" },
} as const;

export default function ReportPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: report, error, reload, setData } = useApi<Report>(`/reports/${id}`, (r) => r.status === "running");
  const action = useAction();
  if (!report) return <Loading error={error} />;

  const retry = () =>
    action.run(async () => {
      await api(`/reports/${id}/retry`, { method: "POST" });
      reload();
    });

  const remove = () => {
    if (!confirm("Delete this report and its roadmap progress? This can't be undone.")) return;
    action.run(async () => {
      await api(`/reports/${id}`, { method: "DELETE" });
      router.push("/reports");
    });
  };

  const mark = (taskId: string, done: boolean) =>
    setData((r) => r && { ...r, tasks: r.tasks.map((t) => (t.id === taskId ? { ...t, done } : t)) });

  const toggle = (task: Task) => {
    mark(task.id, !task.done);
    action.run(async () => {
      try {
        await api(`/reports/${id}/tasks/${task.id}`, { method: "PATCH", json: { done: !task.done } });
      } catch (reason) {
        mark(task.id, task.done);
        throw reason;
      }
    });
  };

  return (
    <>
      <PageTitle title={report.target_role}>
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
      {report.match && <MatchView match={report.match} />}
      {report.gap && <GapView report={report} gap={report.gap} onToggle={toggle} />}
      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4 text-muted">
        <p className="max-w-prose">AI agents wrote these judgements and can be wrong. Use them to guide your decisions, not as a measure of your chances.</p>
        <button type="button" disabled={action.busy || report.status === "running"} onClick={remove} className={quietButton}>Delete report</button>
      </div>
    </>
  );
}

function MatchView({ match }: { match: Match }) {
  return (
    <>
      <Sheet className="mt-6 grid gap-6 p-5 md:grid-cols-[1fr_1.2fr]">
        <div>
          <Score value={match.score} label="Match with this job" />
          <p className="mt-4 max-w-prose">{match.summary}</p>
        </div>
        <div className="space-y-3">
          {match.breakdown.map((part) => (
            <Meter key={part.label} label={part.label} note={`${part.weight}% of the score`} value={part.score} />
          ))}
          <p className="text-muted">A matched requirement counts fully and a partial one counts half.</p>
        </div>
      </Sheet>

      <Section title="Requirements">
        <Sheet className="divide-y divide-line">
          {match.requirements.map((r, i) => (
            <div key={i} className="grid gap-x-4 px-4 py-3 sm:grid-cols-[13rem_7rem_1fr]">
              <span>
                <span className="font-medium">{r.name}</span>
                {!r.required && <span className="text-muted"> (preferred)</span>}
              </span>
              <Status tone={REQUIREMENT[r.status].tone}>{REQUIREMENT[r.status].label}</Status>
              <span>{r.evidence}</span>
            </div>
          ))}
          {match.experience.required_years > 0 && (
            <div className="px-4 py-3"><span className="font-medium">Experience ({match.experience.required_years}+ years asked): </span>{match.experience.explanation}</div>
          )}
          {match.education.requirement && (
            <div className="px-4 py-3"><span className="font-medium">Education ({match.education.requirement}): </span>{match.education.explanation}</div>
          )}
        </Sheet>
      </Section>

      <div className="grid gap-x-8 md:grid-cols-2">
        {match.strengths.length > 0 && <Section title="In your favour"><Bullets items={match.strengths} /></Section>}
        {match.concerns.length > 0 && <Section title="Likely concerns"><Bullets items={match.concerns} /></Section>}
      </div>
    </>
  );
}

function GapView({ report, gap, onToggle }: { report: Report; gap: NonNullable<Report["gap"]>; onToggle: (task: Task) => void }) {
  const done = report.tasks.filter((t) => t.done).length;
  const weeks = gap.phases.reduce((sum, p) => sum + p.weeks, 0);
  return (
    <>
      <Section title="Skills to build">
        <p className="mb-4 max-w-prose">{gap.summary}</p>
        {gap.gaps.length > 0 && (
          <Sheet className="divide-y divide-line">
            {gap.gaps.map((g) => <GapRow key={g.skill} gap={g} tasks={report.tasks.filter((t) => t.skill.toLowerCase() === g.skill.toLowerCase())} />)}
          </Sheet>
        )}
      </Section>

      {report.tasks.length > 0 && (
        <Section title="Roadmap" aside={`About ${weeks} ${weeks === 1 ? "week" : "weeks"} at ${report.weekly_hours} hours a week`}>
          <Meter label={`${done} of ${report.tasks.length} tasks done`} value={Math.round((100 * done) / report.tasks.length)} />
          <ol className="mt-6">
            {gap.phases.map((phase, i) => {
              const tasks = report.tasks.filter((t) => t.phase === i);
              const complete = tasks.length > 0 && tasks.every((t) => t.done);
              return (
                <li key={i} className="relative pb-8 pl-9 last:pb-0">
                  {i < gap.phases.length - 1 && <span aria-hidden="true" className="absolute top-6 bottom-0 left-[9px] w-0.5 bg-route" />}
                  <svg viewBox="0 0 20 20" aria-hidden="true" className={`absolute top-1 left-0 size-5 stroke-route stroke-2 ${complete ? "fill-route" : "fill-paper"}`}>
                    <path d="M10 2 18 17H2Z" />
                  </svg>
                  <h3 className="text-lg font-semibold">{phase.title}</h3>
                  <p className="text-muted">{phase.goal} {phase.hours} hours, about {phase.weeks} {phase.weeks === 1 ? "week" : "weeks"}.</p>
                  <Sheet className="mt-3 divide-y divide-line">
                    {tasks.map((task) => (
                      <label key={task.id} className="flex cursor-pointer items-start gap-3 px-4 py-3 hover:bg-tint">
                        <input type="checkbox" checked={task.done} onChange={() => onToggle(task)} className="mt-1 size-4 shrink-0 accent-route" />
                        <span className="flex-1">
                          <span className={task.done ? "text-muted line-through" : ""}>{task.title}</span>
                          <span className="block text-muted">{task.skill}</span>
                        </span>
                        <span className="shrink-0 text-muted tabular-nums">{task.hours} h</span>
                      </label>
                    ))}
                  </Sheet>
                  <p className="mt-2"><span className="font-medium">You can then show: </span>{phase.milestone}</p>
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
              <div key={s.skill} className="grid gap-x-4 px-4 py-3 sm:grid-cols-[13rem_7rem_1fr]">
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
    <div className="p-4">
      <div className="flex flex-wrap justify-between gap-x-4">
        <h3 className="text-lg font-semibold">{gap.skill}</h3>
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
              <a href={r.url} target="_blank" rel="noreferrer" className={textLink}>{r.title}</a> <span className="text-muted">{r.provider}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
