"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { TABS } from "@/lib/site";
import { Icon } from "./icons";
import { Logo, WIDTH } from "./site";
import { primaryButton, quietButton } from "./ui";

export function SiteHeader() {
  const path = usePathname();
  // Remembering the page the menu was opened on closes it after a link is followed.
  const [openOn, setOpenOn] = useState<string>();
  const open = openOn === path;
  const current = (href: string) => path === href || path.startsWith(`${href}/`) || (href === "/developers" && path.startsWith("/docs"));

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur-sm" onKeyDown={(e) => e.key === "Escape" && setOpenOn(undefined)}>
      <div className={`flex h-16 items-center justify-between gap-4 ${WIDTH}`}>
        <Logo />
        <nav aria-label="Main" className="hidden gap-1 lg:flex">
          {TABS.map(([href, label]) => (
            <Link key={href} href={href} aria-current={current(href) ? "page" : undefined} className={`rounded-full px-3.5 py-2 transition-colors ${current(href) ? "bg-tint font-medium" : "hover:bg-tint"}`}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex gap-2">
          <Link href="/dashboard" className={`${quietButton} max-sm:hidden`}>Dashboard</Link>
          <Link href="/cv" className={primaryButton}>Upload CV</Link>
          <button type="button" aria-expanded={open} aria-controls="site-menu" aria-label="Menu" onClick={() => setOpenOn(open ? undefined : path)} className="grid size-10 place-items-center rounded-full border border-line bg-sheet lg:hidden">
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>
      </div>
      {open && (
        <nav id="site-menu" aria-label="Menu" className={`absolute inset-x-0 top-full border-y border-line bg-paper pb-4 shadow-lg lg:hidden ${WIDTH}`}>
          {[...TABS, ["/docs", "Docs"], ["/dashboard", "Dashboard"]].map(([href, label]) => (
            <Link key={href} href={href} onClick={() => setOpenOn(undefined)} className="block border-b border-line py-3.5 text-lg last:border-0">{label}</Link>
          ))}
        </nav>
      )}
    </header>
  );
}
