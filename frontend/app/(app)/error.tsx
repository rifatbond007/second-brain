"use client";

import Link from "next/link";
import { useEffect } from "react";
import { EmptyState, primaryButton, quietButton } from "@/components/ui";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <EmptyState icon="alert" title="This page stopped working" actions={
      <>
        <button type="button" onClick={() => retry()} className={primaryButton}>Try again</button>
        <Link href="/dashboard" className={quietButton}>Go to dashboard</Link>
      </>
    }>
      Your CVs and reports are safe. If it happens again, restart the app.
    </EmptyState>
  );
}
