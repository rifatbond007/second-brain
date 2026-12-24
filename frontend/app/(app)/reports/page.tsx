"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ReportList } from "@/components/report-list";
import { EmptyState, ErrorNote, Field, Loading, PageTitle, Section, Sheet, quietButton } from "@/components/ui";
import { api, useAction, useApi } from "@/lib/api";
import type { ReportSummary } from "@/lib/types";

const FILTERS = {
  all: { label: "All", test: () => true },
  matches: { label: "Job matches", test: (r: ReportSummary) => r.job_id !== null },
  plans: { label: "Skill plans", test: (r: ReportSummary) => r.job_id === null },
};

export default function ReportsPage() {
  const router = useRouter();
  const { data, error, reload } = useApi<ReportSummary[]>("/reports", (all) => all.some((r) => r.status === "running"));
  const action = useAction();
  const [role, setRole] = useState("");
  const [hours, setHours] = useState("8");
  const [filter, setFilter] = useState<keyof typeof FILTERS>("all");
  const shown = data?.filter(FILTERS[filter].test) ?? [];

  return (
    <>
      <PageTitle title="Reports">Every job match and skill plan you have run. You can also plan for a role without a job posting.</PageTitle>
      <div className="grid gap-x-10 gap-y-6 rounded-2xl bg-ink p-6 text-white sm:p-8 lg:grid-cols-[1fr_1.3fr] lg:items-end">
        <div>
          <h2 className="text-2xl tracking-[-0.025em] lg:text-3xl">Plan for a role</h2>
          <p className="mt-2 text-white/70">The skill agent compares your CV with what the role usually asks for.</p>
        </div>
        <form
          className="grid gap-4 sm:grid-cols-[1fr_9rem]"
          onSubmit={(e) => {
            e.preventDefault();
            action.run(async () => {
              const report = await api<ReportSummary>("/reports", { method: "POST", json: { target_role: role, weekly_hours: Number(hours) } });
              router.push(`/reports/${report.id}`);
            });
          }}
        >
          <Field dark label="Target role" required maxLength={120} placeholder="Junior Data Analyst" value={role} onChange={(e) => setRole(e.target.value)} />
          <Field dark label="Hours per week" type="number" required min={1} max={60} value={hours} onChange={(e) => setHours(e.target.value)} />
          <button type="submit" disabled={action.busy} className={`${quietButton} text-ink sm:col-span-2`}>{action.busy ? "Starting…" : "Create plan"}</button>
        </form>
      </div>
      {data && error && <ErrorNote>{error}</ErrorNote>}
      {action.error && <ErrorNote>{action.error}</ErrorNote>}
      <Section title="History">
        {!data ? (
          <Loading error={error} onRetry={reload} />
        ) : data.length === 0 ? (
          <EmptyState icon="report" title="No reports yet">Create a plan above, or match your CV with a job.</EmptyState>
        ) : (
          <>
            <div role="group" aria-label="Filter reports" className="mb-3 flex flex-wrap gap-2">
              {(Object.keys(FILTERS) as (keyof typeof FILTERS)[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={filter === key}
                  onClick={() => setFilter(key)}
                  className={`min-h-10 rounded-full px-4 font-medium ${filter === key ? "bg-ink text-white" : "text-muted hover:bg-tint hover:text-ink"}`}
                >
                  {FILTERS[key].label} <span className="tabular-nums">{data.filter(FILTERS[key].test).length}</span>
                </button>
              ))}
            </div>
            {shown.length > 0 ? <ReportList reports={shown} /> : <Sheet className="p-5 text-muted">No reports of this kind yet.</Sheet>}
          </>
        )}
      </Section>
    </>
  );
}
