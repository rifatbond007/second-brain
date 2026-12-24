"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ErrorNote, Field, Loading, PageTitle, Section, Sheet, Status, TextArea, primaryButton, quietButton } from "@/components/ui";
import { api, formatDate, useAction, useApi } from "@/lib/api";
import type { Job, ReportSummary } from "@/lib/types";

export default function JobsPage() {
  const router = useRouter();
  const { data: jobs, error, reload } = useApi<Job[]>("/jobs", (all) => all.some((j) => j.report_status === "running"));
  const action = useAction();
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

  const remove = (job: Job) => {
    if (!confirm(`Delete ${job.title || "this job"} and its reports? This can't be undone.`)) return;
    action.run(async () => {
      await api(`/jobs/${job.id}`, { method: "DELETE" });
      reload();
    });
  };

  return (
    <>
      <PageTitle title="Jobs">Paste a job description to see how well your CV fits and what to learn for it.</PageTitle>
      <Sheet className="p-5">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            action.run(async () => match((await save()).id));
          }}
        >
          <TextArea label="Job description" required minLength={100} maxLength={12000} rows={8} value={form.description} onChange={set("description")} />
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Job title" hint="(optional)" maxLength={200} value={form.title} onChange={set("title")} />
            <Field label="Company" hint="(optional)" maxLength={200} value={form.company} onChange={set("company")} />
            <Field label="Study hours per week" type="number" required min={1} max={60} value={hours} onChange={(e) => setHours(e.target.value)} />
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={action.busy} className={primaryButton}>{action.busy ? "Starting…" : "Match with my CV"}</button>
            <button
              type="button"
              disabled={action.busy || form.description.trim().length < 100}
              onClick={() => action.run(async () => void (await save()))}
              className={quietButton}
            >
              Save for later
            </button>
          </div>
        </form>
      </Sheet>
      {jobs && error && <ErrorNote>{error}</ErrorNote>}
      {action.error && <ErrorNote>{action.error}</ErrorNote>}

      <Section title="Saved jobs" aside={jobs && jobs.length > 1 ? "Best fit first" : undefined}>
        {!jobs ? (
          <Loading error={error} />
        ) : jobs.length === 0 ? (
          <p className="text-muted">Jobs you add appear here, ranked by how well they fit your CV.</p>
        ) : (
          <Sheet className="divide-y divide-line">
            {jobs.map((job) => (
              <div key={job.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
                <div className="min-w-0 flex-1 basis-60">
                  <p className="font-medium wrap-anywhere">
                    {job.title || "Untitled job"}
                    {job.company && <span className="font-normal text-muted"> at {job.company}</span>}
                  </p>
                  <p className="text-muted">Added {formatDate(job.created_at)}</p>
                </div>
                <Fit job={job} />
                <div className="flex gap-2">
                  {job.report_id && <Link href={`/reports/${job.report_id}`} className={quietButton}>Report</Link>}
                  {job.report_status !== "running" && (
                    <button type="button" disabled={action.busy} onClick={() => action.run(() => match(job.id))} className={quietButton}>
                      {job.report_id ? "Match again" : "Match"}
                    </button>
                  )}
                  <button type="button" disabled={action.busy} onClick={() => remove(job)} aria-label={`Delete ${job.title || "job"}`} className={quietButton}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </Sheet>
        )}
      </Section>
    </>
  );
}

function Fit({ job }: { job: Job }) {
  if (job.report_status === "running") return <span className="text-muted">Matching…</span>;
  if (job.score !== null) {
    return (
      <span className="font-medium tabular-nums">
        {job.score}% match
        {job.outdated && <span className="font-normal text-muted"> with an older CV</span>}
      </span>
    );
  }
  if (job.report_status === "failed") return <Status tone="bad">Failed</Status>;
  return <span className="text-muted">Not matched yet</span>;
}
