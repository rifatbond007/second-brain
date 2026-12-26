"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./icons";

const LINKS: [string, string, IconName][] = [
  ["/dashboard", "Dashboard", "dashboard"],
  ["/cv", "CV", "file"],
  ["/jobs", "Jobs", "briefcase"],
  ["/reports", "Reports", "report"],
];

/** A sidebar on wide screens; a top bar with bottom tabs on small ones. */
export function Nav() {
  const path = usePathname();
  return (
    <header className="border-b border-line bg-sheet lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-60 lg:flex-col lg:border-r lg:border-b-0 lg:p-4">
      <Link href="/" className="group flex items-center gap-2.5 px-4 py-3.5 text-lg font-semibold lg:mb-6 lg:px-2 lg:py-2">
        <span className="grid size-8 place-items-center rounded-lg bg-ink transition-transform group-hover:-rotate-12">
          <svg viewBox="0 0 24 24" className="size-4.5 fill-white" aria-hidden="true">
            <path d="M12 2 21 21 12 16.5 3 21Z" />
          </svg>
        </span>
        CareerPilot
      </Link>
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-sheet pb-[env(safe-area-inset-bottom)] lg:static lg:grid-cols-1 lg:gap-1 lg:border-t-0 lg:pb-0"
      >
        {LINKS.map(([href, label, icon]) => {
          const active = path === href || path.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center gap-1 py-2.5 text-sm font-medium transition-colors focus-visible:-outline-offset-2 lg:flex-row lg:gap-3 lg:rounded-xl lg:px-3 lg:text-base ${
                active ? "bg-tint text-ink" : "text-muted hover:bg-tint/60 hover:text-ink"
              }`}
            >
              <Icon name={icon} />
              {label}
            </Link>
          );
        })}
      </nav>
      <p className="mt-auto hidden px-2 text-sm text-muted lg:block">AI results can be wrong. Use them as guidance.</p>
    </header>
  );
}
