"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ReportList } from "@/components/report-list";
import { ErrorNote, Field, Loading, PageTitle, Section, Sheet, primaryButton } from "@/components/ui";
import { api, useAction, useApi } from "@/lib/api";
import type { ReportSummary } from "@/lib/types";

export default function ReportsPage() {
  const router = useRouter();
  const { data, error } = useApi<ReportSummary[]>("/reports", (all) => all.some((r) => r.status === "running"));
  const action = useAction();
  const [role, setRole] = useState("");
  const [hours, setHours] = useState("8");

  return (
    <>
      <PageTitle title="Reports">Every job match and skill plan you have run.</PageTitle>
      <Sheet className="p-5">
        <h2 className="text-xl font-semibold">Plan for a role</h2>
        <p className="text-muted">No job posting needed. The skill agent compares your CV with what the role usually asks for.</p>
        <form
          className="mt-4 grid items-end gap-4 sm:grid-cols-[1fr_12rem_auto]"
          onSubmit={(e) => {
            e.preventDefault();
            action.run(async () => {
              const report = await api<ReportSummary>("/reports", { method: "POST", json: { target_role: role, weekly_hours: Number(hours) } });
              router.push(`/reports/${report.id}`);
            });
          }}
        >
          <Field label="Target role" required maxLength={120} placeholder="Junior Data Analyst" value={role} onChange={(e) => setRole(e.target.value)} />
          <Field label="Study hours per week" type="number" required min={1} max={60} value={hours} onChange={(e) => setHours(e.target.value)} />
          <button type="submit" disabled={action.busy} className={primaryButton}>{action.busy ? "Starting…" : "Create plan"}</button>
        </form>
      </Sheet>
      {data && error && <ErrorNote>{error}</ErrorNote>}
      {action.error && <ErrorNote>{action.error}</ErrorNote>}
      <Section title="History">
        {!data ? <Loading error={error} /> : data.length === 0 ? <p className="text-muted">No reports yet.</p> : <ReportList reports={data} />}
      </Section>
    </>
  );
}
