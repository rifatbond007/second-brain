"use client";

import Link from "next/link";
import { useState } from "react";
import { PLANS, taka } from "@/lib/site";
import { H2 } from "./site";
import { primaryButton } from "./ui";

const PROMISES = [["Free on your computer", "CareerPilot sets no limits on the version you run."], ["No card, no account", "There is nothing to sign up for."], ["Your own AI key", "Groq's limits and prices apply to its calls."]];

export function Plans({ title, level: Heading = "h2" }: { title: string; level?: "h1" | "h2" }) {
  const [quarterly, setQuarterly] = useState(false);
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <Heading className={`${H2} max-w-2xl`}>{title}</Heading>
          <p className="mt-4 max-w-xl text-lg text-muted">Every plan includes all three agents. Plans differ only by how much you run.</p>
        </div>
        <div role="group" aria-label="Billing period" className="flex rounded-full border border-line bg-sheet p-1">
          {["Monthly", "Quarterly"].map((label, i) => (
            <button key={label} type="button" aria-pressed={quarterly === !!i} onClick={() => setQuarterly(!!i)} className={`rounded-full px-4 py-1.5 font-medium transition-colors ${quarterly === !!i ? "bg-ink text-white" : "text-muted hover:text-ink"}`}>{label}</button>
          ))}
        </div>
      </div>
      <p className="mt-8 rounded-2xl bg-warn-tint px-5 py-4">
        <strong className="font-medium">These are planned prices.</strong> Payment isn&apos;t open yet. The version you run on your own computer is free, with no limits from CareerPilot.
      </p>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        {PLANS.map((plan, i) => {
          const dark = i === 1;
          const soft = dark ? "text-white/70" : "text-muted";
          const price = quarterly ? plan.quarterly : plan.monthly;
          return (
            <div key={plan.name} className={`flex flex-col rounded-2xl p-6 sm:p-7 ${dark ? "bg-ink text-white" : "border border-line bg-sheet"}`}>
              <h3 className="font-medium">{plan.name}</h3>
              <p className="mt-5 text-5xl tracking-[-0.04em]">{taka(price)} <span className={`text-base tracking-normal ${soft}`}>/ month</span></p>
              <p className={`mt-2 text-sm ${soft}`}>{price === 0 ? "No card needed." : quarterly ? `${taka(price * 3)} every 3 months.` : `${taka(price)} every month.`}</p>
              <p className="mt-5">{plan.text}</p>
              <dl className={`mt-6 mb-8 grid grid-cols-2 gap-4 border-t pt-6 ${dark ? "border-white/20" : "border-line"}`}>
                {[["Reports a month", plan.reports], ["CV analyses a month", plan.cvs]].map(([label, value]) => (
                  <div key={label} className="flex flex-col-reverse justify-end"><dt className={`text-sm ${soft}`}>{label}</dt><dd className="text-3xl tracking-[-0.03em]">{value}</dd></div>
                ))}
              </dl>
              {i === 0 ? <Link href="/cv" className={`${primaryButton} mt-auto`}>Start free</Link> : <span className={`mt-auto rounded-full border px-4 py-2 text-center ${dark ? "border-white/40" : "border-line text-muted"}`}>Not open yet</span>}
            </div>
          );
        })}
      </div>
      <dl className="mt-4 grid rounded-2xl border border-line bg-sheet md:grid-cols-3">
        {PROMISES.map(([title, text]) => (
          <div key={title} className="border-line px-6 py-5 not-first:border-t md:not-first:border-t-0 md:not-first:border-l"><dt className="font-medium">{title}</dt><dd className="mt-1 text-sm text-muted">{text}</dd></div>
        ))}
      </dl>
    </>
  );
}
