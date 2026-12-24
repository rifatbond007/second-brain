"use client";

import { useEffect } from "react";

/** Links to the parts of a long page. The parts load after the page does, so a link such as
 *  /reports/1#roadmap is followed here, once they exist. */
export function PageSections({ items }: { items: [id: string, label: string][] }) {
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    <nav aria-label="On this page" className="sticky top-0 z-20 -mx-4 mb-6 flex gap-1 overflow-x-auto border-b border-line bg-paper px-4 py-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
      {items.map(([id, label]) => (
        <a key={id} href={`#${id}`} className="shrink-0 rounded-full px-4 py-2 font-medium text-muted hover:bg-tint hover:text-ink">
          {label}
        </a>
      ))}
    </nav>
  );
}
