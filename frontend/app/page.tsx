"use client";

import Link from "next/link";
import { AgentRoute } from "@/components/agent-route";
import { CVUpload } from "@/components/cv-upload";
import { Recommendations } from "@/components/recommendations";
import { ReportList } from "@/components/report-list";
import { ErrorNote, Loading, PageTitle, PriorityTag, Section, Sheet, primaryButton, quietButton, textLink } from "@/components/ui";
import { useApi } from "@/lib/api";
import type { Dashboard } from "@/lib/types";

function Figure({ value, unit, label, note }: { value: number | null; unit?: string; label: string; note?: string }) {
  return (
    <div className="p-4">
      <div className="font-display text-3xl font-semibold">
        {value ?? "–"}
        {value !== null && unit && <span className="text-lg font-medium text-muted">{unit}</span>}
      </div>
      <div>{label}</div>
      {note && <div className="text-muted">{note}</div>}
    </div>
  );
}

function change(now: number | null, before: number | null) {
  if (now === null || before === null) return undefined;
  if (now === before) return "Same as your previous CV";
  return `${Math.abs(now - before)} ${now > before ? "higher" : "lower"} than your previous CV`;
}

const isWorking = (d: Dashboard) =>
  d.newest_cv?.status === "running" || d.recent_reports.some((r) => r.status === "running");

function matchNote({ jobs_matched: matched, jobs_outdated: outdated }: Dashboard) {
  const note = `${matched} ${matched === 1 ? "job" : "jobs"} compared`;
  return outdated ? `${note}, ${outdated} more with an older CV` : note;
}

export default function DashboardPage() {
  const { data, error } = useApi<Dashboard>("/dashboard", isWorking);
  if (!data) return <Loading error={error} />;

  const cv = data.latest_cv;
  const newest = data.newest_cv;
  const failedNote = newest?.status === "failed" && (
    <ErrorNote action={<Link href={`/cv/${newest.id}`} className={quietButton}>Open and retry</Link>}>
      {newest.filename} couldn&apos;t be analysed. {newest.error}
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

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle title="Dashboard">
          Based on <Link href={`/cv/${cv.id}`} className={textLink}>{cv.filename}</Link>
          {newest?.status === "running" && `. ${newest.filename} is being analysed…`}
        </PageTitle>
        <Link href="/jobs" className={primaryButton}>Match a job</Link>
      </div>

      {error && <ErrorNote>{error}</ErrorNote>}
      {failedNote}
      <Sheet className="grid grid-cols-2 lg:grid-cols-4">
        <Figure value={cv.quality_score} unit="/100" label="CV quality" note={change(cv.quality_score, data.previous_quality_score)} />
        <Figure value={cv.ats_score} unit="/100" label="ATS readability" />
        <Figure value={data.average_match} unit="%" label="Average match" note={matchNote(data)} />
        <Figure value={data.tasks_done} unit={`/${data.tasks_total}`} label="Learning tasks done" />
      </Sheet>

      {data.best_matches.length > 0 && (
        <Section title="Best matches">
          <ReportList reports={data.best_matches} />
        </Section>
      )}

      {data.top_gaps.length > 0 && (
        <Section title="Skills that come up most" aside={`Across ${data.gap_reports} ${data.gap_reports === 1 ? "role" : "roles"}`}>
          <Sheet className="divide-y divide-line">
            {data.top_gaps.map((gap) => (
              <div key={gap.skill} className="flex flex-wrap items-center justify-between gap-x-6 px-4 py-3">
                <span className="font-medium">{gap.skill}</span>
                <span className="flex gap-6">
                  <span className="text-muted">{gap.count} {gap.count === 1 ? "role" : "roles"}</span>
                  <PriorityTag priority={gap.priority} />
                </span>
              </div>
            ))}
          </Sheet>
        </Section>
      )}

      <Section title="Improve your CV" aside={<Link href={`/cv/${cv.id}`} className={textLink}>Full CV analysis</Link>}>
        <Recommendations items={data.top_recommendations} />
      </Section>

      {data.recent_reports.length > 0 && (
        <Section title="Recent reports" aside={<Link href="/reports" className={textLink}>All reports</Link>}>
          <ReportList reports={data.recent_reports} />
        </Section>
      )}
    </>
  );
}
