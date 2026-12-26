"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useFeedback } from "@/components/feedback";
import { DeleteButton, EmptyState, ErrorNote, Field, Loading, PageTitle, Ring, Section, Status, TextArea, pastel, primaryButton, quietButton } from "@/components/ui";
import { api, formatDate, useAction, useApi } from "@/lib/api";
import type { Job, ReportSummary } from "@/lib/types";

const MIN = 100;
const MAX = 12000;

export default function JobsPage() {
  const router = useRouter();
  const { data: jobs, error, reload } = useApi<Job[]>("/jobs", (all) => all.some((j) => j.report_status === "running"));
  const action = useAction();
  const { toast, confirm } = useFeedback();
  const [form, setForm] = useState({ title: "", company: "", description: "" });
  const [hours, setHours] = useState("8");
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });

  const match = async (jobId: string) => {
    const report = await api<ReportSummary>("/reports", { method: "POST", json: { job_id: jobId, weekly_hours: Number(hours) || 8 } });
    router.push(`/reports/${report.id}`);
  };

  const save = async () => {
    const job = await api<Job>("/jobs", { method: "POST", json: form });
    setForm({ title: "", company: "", description: "" });
    reload();
    return job;
  };

  const length = form.description.trim().length;

  const remove = async (job: Job) => {
    const sure = await confirm({
      title: `Delete ${job.title || "this job"}?`,
      body: "Its reports and roadmap progress are deleted too. This can't be undone.",
      confirmLabel: "Delete job",
    });
    if (!sure) return;
    action.run(async () => {
      await api(`/jobs/${job.id}`, { method: "DELETE" });
      toast("The job was deleted.");
      reload();
    });
  };

  return (
    <>
      <PageTitle title="Match a job">Paste a job description to see how well your CV fits and what to learn for it.</PageTitle>
      <form
        className="overflow-hidden rounded-2xl border border-line bg-sheet lg:grid lg:grid-cols-[1.7fr_1fr]"
        onSubmit={(e) => {
          e.preventDefault();
          action.run(async () => match((await save()).id));
        }}
      >
        <div className="p-5 sm:p-6">
          <TextArea
            label="Job description"
            required
            minLength={MIN}
            maxLength={MAX}
            rows={13}
            placeholder="Paste the full posting, including the requirements"
            aria-describedby="description-length"
            value={form.description}
            onChange={set("description")}
          />
          <p id="description-length" className="mt-2 flex flex-wrap justify-between gap-x-4 text-sm text-muted">
            <span>{length > 0 && length < MIN ? `Add at least ${MIN - length} more characters.` : "The more of the posting you include, the better the match."}</span>
            <span className="tabular-nums">{form.description.length.toLocaleString()} / {MAX.toLocaleString()}</span>
          </p>
        </div>
        <div className="flex flex-col gap-4 bg-tint p-5 sm:p-6">
          <Field label="Job title" hint="(optional)" maxLength={200} value={form.title} onChange={set("title")} />
          <Field label="Company" hint="(optional)" maxLength={200} value={form.company} onChange={set("company")} />
          <Field label="Study hours per week" type="number" required min={1} max={60} value={hours} onChange={(e) => setHours(e.target.value)} />
          <div className="mt-auto grid gap-2.5 pt-3">
            <button type="submit" disabled={action.busy} className={primaryButton}>{action.busy ? "Starting…" : "Match with my CV"}</button>
            <button
              type="button"
              disabled={action.busy || length < MIN}
              onClick={() => action.run(async () => {
                await save();
                toast("Job saved. Match it whenever you're ready.");
              })}
              className={quietButton}
            >
              Save for later
            </button>
          </div>
        </div>
      </form>
      {jobs && error && <ErrorNote>{error}</ErrorNote>}
      {action.error && <ErrorNote>{action.error}</ErrorNote>}

      <Section title="Saved jobs" aside={jobs && jobs.length > 1 ? "Best fit first" : undefined}>
        {!jobs ? (
          <Loading error={error} onRetry={reload} />
        ) : jobs.length === 0 ? (
          <EmptyState icon="briefcase" title="No saved jobs">Jobs you add appear here, ranked by how well they fit your CV.</EmptyState>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {jobs.map((job) => (
              <li key={job.id} className="flex flex-col rounded-2xl border border-line bg-sheet p-2">
                <div className={`flex min-h-36 flex-1 items-start justify-between gap-4 rounded-xl p-4 ${pastel(job.id)}`}>
                  <div className="flex h-full min-w-0 flex-col items-start">
                    {job.company && <p className="text-sm wrap-anywhere">{job.company}</p>}
                    <h3 className="text-lg leading-snug font-medium wrap-anywhere">{job.title || "Untitled job"}</h3>
                    <p className="mt-auto pt-4 text-sm">{state(job)}</p>
                  </div>
                  {job.score !== null && <Ring value={job.score} className="size-14" />}
                </div>
                <div className="flex flex-wrap items-center gap-2 p-1 pt-2">
                  {job.report_id && <Link href={`/reports/${job.report_id}`} className={quietButton}>Report</Link>}
                  {job.report_status !== "running" && (
                    <button type="button" disabled={action.busy} onClick={() => action.run(() => match(job.id))} className={job.report_id ? quietButton : primaryButton}>
                      {job.report_id ? "Match again" : "Match"}
                    </button>
                  )}
                  <span className="ml-auto"><DeleteButton label={`Delete ${job.title || "job"}`} disabled={action.busy} onClick={() => remove(job)} /></span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </>
  );
}

function state(job: Job) {
  if (job.report_status === "running") return <Status tone="busy">Matching…</Status>;
  if (job.score !== null) return job.outdated ? "Matched with an older CV" : "Matched with your latest CV";
  if (job.report_status === "failed") return <Status tone="bad">Failed</Status>;
  return `Not matched yet, added ${formatDate(job.created_at)}`;
}
