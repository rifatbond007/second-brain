import Link from "next/link";
import { formatDate } from "@/lib/api";
import type { ReportSummary } from "@/lib/types";
import { Sheet, Status } from "./ui";

function result(report: ReportSummary) {
  if (report.status === "running") return <span className="text-muted">Working…</span>;
  if (report.status === "failed") return <Status tone="bad">Failed</Status>;
  return report.score === null ? "Skill plan" : `${report.score}% match`;
}

export function ReportList({ reports }: { reports: ReportSummary[] }) {
  return (
    <Sheet className="divide-y divide-line">
      {reports.map((report) => (
        <Link key={report.id} href={`/reports/${report.id}`} className="flex items-center justify-between gap-4 p-4 hover:bg-tint">
          <span className="min-w-0">
            <span className="block font-medium wrap-anywhere">
              {report.target_role}
              {report.company && <span className="font-normal text-muted"> at {report.company}</span>}
            </span>
            <span className="text-muted">
              {formatDate(report.created_at)}
              {report.tasks_total > 0 && `, ${report.tasks_done} of ${report.tasks_total} tasks done`}
            </span>
          </span>
          <span className="shrink-0 font-medium tabular-nums">{result(report)}</span>
        </Link>
      ))}
    </Sheet>
  );
}
