import Link from "next/link";
import { EmptyState, primaryButton } from "@/components/ui";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto max-w-2xl px-4 py-20">
      <EmptyState icon="search" title="Page not found" actions={<Link href="/dashboard" className={primaryButton}>Go to dashboard</Link>}>
        The link may be old, or the page may have been removed.
      </EmptyState>
    </main>
  );
}
