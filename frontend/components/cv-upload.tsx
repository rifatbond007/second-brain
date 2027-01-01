"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { api, useAction } from "@/lib/api";
import type { CVSummary } from "@/lib/types";
import { Icon } from "./icons";
import { ErrorNote, primaryButton } from "./ui";

/** `stacked` is the tall, centred version in the landing page hero. */
export function CVUpload({ stacked = false }: { stacked?: boolean }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const { busy, error, run } = useAction();

  const upload = (file?: File) => {
    if (!file || busy) return;
    run(async () => {
      if (!/\.(pdf|docx)$/i.test(file.name)) throw new Error("Choose a PDF or DOCX file.");
      if (file.size > 5 * 1024 * 1024) throw new Error("This file is larger than 5 MB.");
      const body = new FormData();
      body.append("file", file);
      const cv = await api<CVSummary>("/cvs", { method: "POST", body });
      router.push(`/cv/${cv.id}`);
    });
  };

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          upload(e.dataTransfer.files[0]);
        }}
        className={`flex gap-4 rounded-2xl border-dashed transition-colors ${stacked ? "flex-col items-center border px-5 py-9 text-center" : "flex-wrap items-center justify-between border-2 p-6 sm:px-8 sm:py-10"} ${
          dragging ? "border-route bg-tint" : "border-muted/40 bg-sheet"
        }`}
      >
        <span className={`size-12 shrink-0 place-items-center rounded-full bg-tint text-ink ${stacked ? "grid" : "hidden sm:grid"}`}><Icon name="upload" /></span>
        <div className={stacked ? "" : "min-w-0 flex-1 basis-60"}>
          <p className={stacked ? "text-lg font-medium" : "text-xl tracking-[-0.02em]"}>Drop your CV here, or choose a file</p>
          <p className={`mt-1 text-muted ${stacked ? "text-sm" : ""}`}>PDF or DOCX, up to 5 MB. Its text is sent to Groq for analysis.</p>
        </div>
        <button type="button" disabled={busy} onClick={() => input.current?.click()} className={primaryButton}>
          {busy ? "Uploading…" : "Choose file"}
        </button>
        <input
          ref={input}
          type="file"
          accept=".pdf,.docx"
          aria-label="CV file"
          className="hidden"
          onChange={(e) => {
            upload(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
      {error && <ErrorNote>{error}</ErrorNote>}
    </div>
  );
}
