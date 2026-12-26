import Link from "next/link";
import { formatDate } from "@/lib/api";
import type { ReportSummary } from "@/lib/types";
import { Icon } from "./icons";
import { Ring, Sheet, Status, pastel } from "./ui";

const COLUMNS = "lg:grid-cols-[minmax(0,2fr)_7rem_minmax(0,1.2fr)_7.5rem_7.5rem_1rem]";

function Result({ report }: { report: ReportSummary }) {
  if (report.status === "running") return <Status tone="busy">Working…</Status>;
  if (report.status === "failed") return <Status tone="bad">Failed</Status>;
  return report.score === null ? <Status tone="good">Ready</Status> : <span className="font-medium tabular-nums">{report.score}% match</span>;
}

/** Every report as a table row; on small screens only the role, its progress and the result. */
export function ReportList({ reports }: { reports: ReportSummary[] }) {
  return (
    <Sheet className="overflow-hidden">
      <div aria-hidden="true" className={`hidden gap-5 border-b border-line bg-paper px-6 py-3 text-sm text-muted lg:grid ${COLUMNS}`}>
        <span>Role</span><span>Type</span><span>Roadmap</span><span>Created</span><span>Result</span>
      </div>
      <div className="divide-y divide-line">
        {reports.map((report) => {
          const { tasks_done: done, tasks_total: total } = report;
          return (
            <Link
              key={report.id}
              href={`/reports/${report.id}`}
              className={`group grid grid-cols-[minmax(0,1fr)_auto_1rem] items-center gap-x-5 gap-y-1 px-5 py-4 transition-colors hover:bg-paper focus-visible:-outline-offset-2 sm:px-6 ${COLUMNS}`}
            >
              <span className="min-w-0">
                <span className="block font-medium wrap-anywhere">{report.target_role}</span>
                <span className="block text-sm text-muted wrap-anywhere">{report.company || (report.job_id ? "No company given" : "Target role")}</span>
              </span>
              <span className="hidden text-muted lg:block">{report.job_id ? "Job match" : "Skill plan"}</span>
              <span className="hidden items-center gap-3 text-sm text-muted lg:flex">
                {total > 0 ? (
                  <>
                    <span aria-hidden="true" className="h-1.5 flex-1 rounded-full bg-tint"><span className="block h-full rounded-full bg-ink" style={{ width: `${(100 * done) / total}%` }} /></span>
                    <span className="shrink-0 tabular-nums">{done} of {total} done</span>
                  </>
                ) : "No tasks"}
              </span>
              <span className="hidden text-sm text-muted lg:block">{formatDate(report.created_at)}</span>
              <span><Result report={report} /></span>
              <Icon name="next" className="size-4 text-muted transition-transform group-hover:translate-x-1" />
            </Link>
          );
        })}
      </div>
    </Sheet>
  );
}

/** Finished matches as cards with a score ring. */
export function MatchCards({ reports }: { reports: ReportSummary[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {reports.map((report) => (
        <Link key={report.id} href={`/reports/${report.id}`} className="group rounded-2xl border border-line bg-sheet p-2 transition hover:-translate-y-0.5 hover:shadow-md">
          <span className={`flex min-h-32 items-start justify-between gap-4 rounded-xl p-4 ${pastel(report.job_id ?? report.id)}`}>
            <span className="min-w-0">
              {report.company && <span className="block text-sm wrap-anywhere">{report.company}</span>}
              <span className="block text-lg leading-snug font-medium wrap-anywhere">{report.target_role}</span>
            </span>
            <Ring value={report.score ?? 0} />
          </span>
          <span className="flex items-center justify-between gap-4 px-3 py-3 text-sm text-muted">
            {report.tasks_total > 0 ? `${report.tasks_done} of ${report.tasks_total} tasks done` : "No tasks"}
            <span className="flex items-center gap-1 font-medium text-ink">Open<Icon name="next" className="size-3.5 transition-transform group-hover:translate-x-1" /></span>
          </span>
        </Link>
      ))}
    </div>
  );
}
