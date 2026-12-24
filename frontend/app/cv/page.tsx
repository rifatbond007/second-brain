"use client";

import Link from "next/link";
import { CVUpload } from "@/components/cv-upload";
import { ErrorNote, Loading, PageTitle, Section, Sheet, Status, quietButton } from "@/components/ui";
import { api, formatDate, useAction, useApi } from "@/lib/api";
import type { CVSummary } from "@/lib/types";

export default function CVPage() {
  const { data, error, reload } = useApi<CVSummary[]>("/cvs", (cvs) => cvs.some((cv) => cv.status === "running"));
  const action = useAction();

  const remove = (cv: CVSummary) => {
    if (!confirm(`Delete ${cv.filename}? Reports based on it are deleted too. This can't be undone.`)) return;
    action.run(async () => {
      await api(`/cvs/${cv.id}`, { method: "DELETE" });
      reload();
    });
  };

  return (
    <>
      <PageTitle title="CV">New reports use your most recently analysed CV.</PageTitle>
      <CVUpload />
      {data && error && <ErrorNote>{error}</ErrorNote>}
      {action.error && <ErrorNote>{action.error}</ErrorNote>}
      <Section title="Uploaded CVs">
        {!data ? (
          <Loading error={error} />
        ) : data.length === 0 ? (
          <p className="text-muted">Nothing uploaded yet.</p>
        ) : (
          <Sheet className="divide-y divide-line">
            {data.map((cv) => (
              <div key={cv.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
                <Link href={`/cv/${cv.id}`} className="min-w-0 flex-1 basis-60 hover:underline">
                  <span className="block font-medium wrap-anywhere">{cv.filename}</span>
                  <span className="text-muted">{formatDate(cv.created_at)}</span>
                </Link>
                {cv.status === "done" && <span className="tabular-nums">Quality {cv.quality_score}, ATS {cv.ats_score}</span>}
                {cv.status === "running" && <span className="text-muted">Analysing…</span>}
                {cv.status === "failed" && <Status tone="bad">Failed</Status>}
                <button type="button" disabled={action.busy} onClick={() => remove(cv)} aria-label={`Delete ${cv.filename}`} className={quietButton}>
                  Delete
                </button>
              </div>
            ))}
          </Sheet>
        )}
      </Section>
    </>
  );
}
