import type { Metadata } from "next";
import { Hero, WIDTH } from "@/components/site";

export const metadata: Metadata = { title: "Changelog", description: "What changed in CareerPilot." };

const CHANGES = [
  ["An improved CV, written for you", ["Every upload gets a reworded version in Word format", "See each change next to your old wording", "New job matches use the improved version"]],
  ["More than a dashboard", ["Pages for how it works, platforms, pricing, blog and help", "Developer page and docs with a full API reference", "New menu and footer on every site page"]],
  ["A new design", ["Every page redesigned, with a clear next step on the dashboard", "Reports open with a short summary and the first tasks", "Clearer messages when something fails"]],
  ["First version", ["CV analysis with a quality score and seven ATS checks", "Job matching with evidence for each requirement", "Skill plans with roadmaps and tasks"]],
] as const;

export default function Changelog() {
  return (
    <>
      <Hero title="What changed">The newest changes come first.</Hero>
      <ol className={`pb-24 ${WIDTH}`}>
        {CHANGES.map(([title, items]) => (
          <li key={title} className="grid gap-x-10 gap-y-4 border-t border-line py-10 md:grid-cols-[1fr_1.6fr]">
            <h2 className="text-2xl tracking-[-0.025em]">{title}</h2>
            <ul className="list-disc space-y-2 pl-5 text-lg marker:text-muted">{items.map((item) => <li key={item}>{item}</li>)}</ul>
          </li>
        ))}
      </ol>
    </>
  );
}
