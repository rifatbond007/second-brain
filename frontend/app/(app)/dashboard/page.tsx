"use client";

import Link from "next/link";
import { AgentRoute } from "@/components/agent-route";
import { CVUpload } from "@/components/cv-upload";
import { Recommendations } from "@/components/recommendations";
import { MatchCards, ReportList } from "@/components/report-list";
import { EmptyState, ErrorNote, Loading, PageTitle, PriorityTag, Section, primaryButton, quietButton, textLink } from "@/components/ui";
import { useApi } from "@/lib/api";
import type { Dashboard } from "@/lib/types";

function Figure({ value, unit, label, note }: { value: number | null; unit: string; label: string; note?: string }) {
  return (
    <div className="border-line py-5 pr-4 max-xl:nth-[-n+2]:border-b xl:pl-6 xl:not-first:border-l xl:first:pl-0">
      <dt className="text-muted">{label}</dt>
      <dd>
        <span className="mt-1 block text-4xl tracking-[-0.035em] lg:text-5xl">
          {value ?? "–"}
          {value !== null && <span className="text-lg tracking-normal text-muted">{unit}</span>}
        </span>
        {note && <span className="mt-2 block text-sm text-muted">{note}</span>}
      </dd>
    </div>
  );
}

/** The single most useful thing to do now. */
function nextStep(data: Dashboard): { title: string; text: string; href: string; label: string } {
  if (!data.jobs_matched && data.jobs_outdated) {
    return { title: "Match your jobs with your new CV", text: "Your saved scores come from an older CV, so they may be out of date.", href: "/jobs", label: "Go to jobs" };
  }
  if (!data.jobs_matched) {
    return { title: "Match your CV with a job", text: "Paste a job description to get a score, the evidence behind it and a learning plan.", href: "/jobs", label: "Match a job" };
  }
  const open = [...data.best_matches, ...data.recent_reports].find((r) => r.status === "done" && r.tasks_done < r.tasks_total);
  if (open) {
    return { title: `Keep going: ${open.target_role}`, text: `${open.tasks_done} of ${open.tasks_total} roadmap tasks done.`, href: `/reports/${open.id}#roadmap`, label: "Open roadmap" };
  }
  const fix = data.top_recommendations[0];
  if (fix && data.latest_cv) return { title: `Improve this part of your CV: ${fix.section}`, text: fix.issue, href: `/cv/${data.latest_cv.id}#changes`, label: "See the changes" };
  return { title: "Match another job", text: "You have finished your open tasks.", href: "/jobs", label: "Match a job" };
}

function change(now: number | null, before: number | null) {
  if (now === null || before === null) return undefined;
  if (now === before) return "Same as your previous CV";
  return `${Math.abs(now - before)} ${now > before ? "higher" : "lower"} than your previous CV`;
}

const isWorking = (d: Dashboard) =>
  d.newest_cv?.status === "running" || d.recent_reports.some((r) => r.status === "running");

function matchNote({ jobs_matched: matched, jobs_outdated: outdated }: Dashboard) {
  if (!matched && !outdated) return "No jobs compared yet";
  const note = `${matched} ${matched === 1 ? "job" : "jobs"} compared`;
  return outdated ? `${note}, ${outdated} more with an older CV` : note;
}

export default function DashboardPage() {
  const { data, error, reload } = useApi<Dashboard>("/dashboard", isWorking);
  if (!data) return <><PageTitle title="Dashboard" /><Loading error={error} onRetry={reload} /></>;

  const cv = data.latest_cv;
  const newest = data.newest_cv;
  const failedNote = newest?.status === "failed" && (
    <ErrorNote action={<Link href={`/cv/${newest.id}`} className={quietButton}>Open and retry</Link>}>
      {newest.filename} couldn&apos;t be finished. {newest.error}
    </ErrorNote>
  );
  if (!cv && newest?.status === "running") {
    return (
      <>
        <PageTitle title="Reading your CV">Your dashboard appears here when {newest.filename} is ready.</PageTitle>
        {error && <ErrorNote>{error}</ErrorNote>}
        <AgentRoute agents={["cv"]} current="cv" />
      </>
    );
  }
  if (!cv) {
    return (
      <>
        <PageTitle title="Start with your CV">
          CareerPilot reads it, scores it and suggests edits. Then it can compare you with any job and plan what to learn.
        </PageTitle>
        {failedNote}
        <CVUpload />
      </>
    );
  }

  const { tasks_done: done, tasks_total: total } = data;
  const next = nextStep(data);
  return (
    <>
      <PageTitle title="Dashboard">
        Based on <Link href={`/cv/${cv.id}`} className={textLink}>{cv.filename}</Link>
        {newest?.status === "running" && (newest.parent_id ? ". An improved version is being written. Wait for it before you match a job." : `. ${newest.filename} is being analysed…`)}
      </PageTitle>

      {error && <ErrorNote>{error}</ErrorNote>}
      {failedNote}
      <div className="rounded-2xl bg-tint p-6 sm:p-8">
        <p className="flex items-center gap-2 text-sm text-muted"><span aria-hidden="true" className="size-2 rounded-full bg-route" />Next up</p>
        <h2 className="mt-3 text-2xl tracking-[-0.025em] wrap-anywhere lg:text-3xl">{next.title}</h2>
        <p className="mt-2 max-w-prose text-muted">{next.text}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href={next.href} className={primaryButton}>{next.label}</Link>
          <Link href={`/cv/${cv.id}`} className={textLink}>See full CV analysis</Link>
        </div>
      </div>

      <dl className="mt-10 grid grid-cols-2 border-y border-line xl:grid-cols-4">
        <Figure value={cv.quality_score} unit=" / 100" label="CV quality" note={change(cv.quality_score, data.previous_quality_score)} />
        <Figure value={cv.ats_score} unit=" / 100" label="ATS readability" note="How well software can read it" />
        <Figure value={data.average_match} unit="%" label="Average match" note={matchNote(data)} />
        <Figure value={total ? done : null} unit={` of ${total}`} label="Learning tasks" note={total ? `${total - done} left to do` : "No roadmap yet"} />
      </dl>

      <Section title="Best matches" aside={data.best_matches.length > 0 && <Link href="/jobs" className={textLink}>All jobs</Link>}>
        {data.best_matches.length > 0 ? (
          <MatchCards reports={data.best_matches} />
        ) : (
          <EmptyState icon="briefcase" title="No matches yet" actions={<Link href="/jobs" className={quietButton}>Add a job</Link>}>
            Jobs you match appear here, best fit first.
          </EmptyState>
        )}
      </Section>

      <Section title="Improve your CV" aside={<Link href={`/cv/${cv.id}#changes`} className={textLink}>All suggestions</Link>}>
        <Recommendations items={data.top_recommendations} />
      </Section>

      {data.top_gaps.length > 0 && (
        <Section title="Skills that come up most" aside={`Across ${data.gap_reports} ${data.gap_reports === 1 ? "role" : "roles"}`}>
          <ul className="grid gap-x-10 border-t border-line sm:grid-cols-2">
            {data.top_gaps.map((gap) => (
              <li key={gap.skill} className="flex flex-wrap items-center justify-between gap-x-6 border-b border-line py-4">
                <span className="text-lg">{gap.skill} <span className="text-base text-muted">in {gap.count} {gap.count === 1 ? "role" : "roles"}</span></span>
                <PriorityTag priority={gap.priority} />
              </li>
            ))}
          </ul>
        </Section>
      )}

      {data.recent_reports.length > 0 && (
        <Section title="Recent reports" aside={<Link href="/reports" className={textLink}>All reports</Link>}>
          <ReportList reports={data.recent_reports} />
        </Section>
      )}
    </>
  );
}
