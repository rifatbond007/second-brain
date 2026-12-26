"use client";

import Link from "next/link";
import { CVUpload } from "@/components/cv-upload";
import { useFeedback } from "@/components/feedback";
import { DeleteButton, EmptyState, ErrorNote, Loading, PageTitle, Ring, Section, Status, pastel } from "@/components/ui";
import { api, formatDate, useAction, useApi } from "@/lib/api";
import type { CVSummary } from "@/lib/types";

export default function CVPage() {
  const { data, error, reload } = useApi<CVSummary[]>("/cvs", (cvs) => cvs.some((cv) => cv.status === "running"));
  const action = useAction();
  const { toast, confirm } = useFeedback();

  const remove = async (cv: CVSummary) => {
    const sure = await confirm({
      title: `Delete ${cv.filename}?`,
      body: `${cv.parent_id ? "Reports" : "Its improved version and reports"} based on it are deleted too. This can't be undone.`,
      confirmLabel: "Delete CV",
    });
    if (!sure) return;
    action.run(async () => {
      await api(`/cvs/${cv.id}`, { method: "DELETE" });
      toast(`${cv.filename} was deleted.`);
      reload();
    });
  };

  const current = data?.find((cv) => cv.status === "done");

  return (
    <>
      <PageTitle title="Your CV">Upload a CV to get a quality score, an ATS check and an improved version. New job matches use the latest one.</PageTitle>
      <CVUpload />
      {data && error && <ErrorNote>{error}</ErrorNote>}
      {action.error && <ErrorNote>{action.error}</ErrorNote>}
      <Section title="Uploaded CVs">
        {!data ? (
          <Loading error={error} onRetry={reload} />
        ) : data.length === 0 ? (
          <EmptyState icon="file" title="No CVs yet">Upload one above to get started.</EmptyState>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {data.map((cv) => (
              <li key={cv.id} className="flex flex-col rounded-2xl border border-line bg-sheet p-2 transition hover:shadow-md">
                <Link href={`/cv/${cv.id}`} className={`flex min-h-36 flex-1 flex-col justify-between gap-6 rounded-xl p-4 ${cv.status === "done" ? pastel(cv.id) : "bg-tint"}`}>
                  <span className="text-lg leading-snug font-medium wrap-anywhere">{cv.filename}</span>
                  {cv.status === "done" && (
                    <span className="flex flex-wrap gap-x-6 gap-y-3">
                      <span className="flex items-center gap-2.5"><Ring value={cv.quality_score ?? 0} />Quality</span>
                      <span className="flex items-center gap-2.5"><Ring value={cv.ats_score ?? 0} />ATS</span>
                    </span>
                  )}
                  {cv.status === "running" && <Status tone="busy">{cv.parent_id ? "Improving…" : "Analysing…"}</Status>}
                  {cv.status === "failed" && <Status tone="bad">Failed. Open to retry</Status>}
                </Link>
                <div className="flex items-center justify-between gap-4 pt-1 pr-1 pl-3 text-sm text-muted">
                  <span>{formatDate(cv.created_at)}{cv === current && <span className="font-medium text-ink">, used for new reports</span>}</span>
                  <DeleteButton label={`Delete ${cv.filename}`} disabled={action.busy} onClick={() => remove(cv)} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </>
  );
}
