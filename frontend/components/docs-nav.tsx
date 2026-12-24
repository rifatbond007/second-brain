"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DOCS } from "@/lib/site";
import { Icon } from "./icons";

export function DocsNav() {
  const path = usePathname();
  return (
    <nav aria-label="Docs" className="max-lg:-mx-4 max-lg:flex max-lg:gap-1 max-lg:overflow-x-auto max-lg:border-b max-lg:border-line max-lg:px-4 max-lg:pb-3 lg:sticky lg:top-24">
      {DOCS.map(([title, links]) => (
        <div key={title} className="max-lg:contents lg:mb-7">
          <h2 className="px-3 pb-2 text-sm font-medium max-lg:hidden">{title}</h2>
          {links.map(([href, label]) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className={`block shrink-0 rounded-lg px-3 py-2 focus-visible:-outline-offset-2 ${path === href ? "bg-tint font-medium" : "text-muted hover:text-ink"}`}>{label}</Link>
          ))}
        </div>
      ))}
    </nav>
  );
}

/** Links to the previous and next page, in the order of the sidebar. */
export function DocsPager() {
  const path = usePathname();
  const pages = DOCS.flatMap(([, links]) => [...links]);
  const at = pages.findIndex(([href]) => href === path);
  const previous = pages[at - 1];
  const next = pages[at + 1];
  return (
    <nav aria-label="Previous and next page" className="mt-16 flex flex-wrap justify-between gap-4 border-t border-line pt-6 font-medium">
      {previous && <Link href={previous[0]} className="flex items-center gap-2 hover:text-route"><Icon name="back" className="size-4" />{previous[1]}</Link>}
      {next && <Link href={next[0]} className="ml-auto flex items-center gap-2 hover:text-route">{next[1]}<Icon name="next" className="size-4" /></Link>}
    </nav>
  );
}
