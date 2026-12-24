"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  ["/", "Dashboard"],
  ["/cv", "CV"],
  ["/jobs", "Jobs"],
  ["/reports", "Reports"],
] as const;

export function Nav() {
  const path = usePathname();
  return (
    <header className="border-b border-line bg-sheet">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-8 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 py-3 font-display text-lg font-semibold">
          <svg viewBox="0 0 24 24" className="size-5 fill-route" aria-hidden="true">
            <path d="M12 2 21 21 12 16.5 3 21Z" />
          </svg>
          CareerPilot
        </Link>
        <nav aria-label="Main" className="-mx-3 flex">
          {LINKS.map(([href, label]) => {
            const active = href === "/" ? path === "/" : path.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`border-b-2 px-3 py-3.5 font-medium ${
                  active ? "border-route" : "border-transparent text-muted hover:text-ink"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
