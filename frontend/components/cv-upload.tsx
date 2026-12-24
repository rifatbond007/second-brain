"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { api, useAction } from "@/lib/api";
import type { CVSummary } from "@/lib/types";
import { ErrorNote, primaryButton } from "./ui";

export function CVUpload() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const { busy, error, run } = useAction();

  const upload = (file?: File) => {
    if (!file || busy) return;
    run(async () => {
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
        className={`flex flex-wrap items-center justify-between gap-4 rounded-sm border-2 border-dashed p-6 ${
          dragging ? "border-route bg-tint" : "border-muted/50 bg-sheet"
        }`}
      >
        <div>
          <p className="font-medium">Drop your CV here, or choose a file</p>
          <p className="text-muted">PDF or DOCX, up to 5 MB. Its text is sent to Groq for analysis.</p>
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
