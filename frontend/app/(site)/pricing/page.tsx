import type { Metadata } from "next";
import { Plans } from "@/components/plans";
import { Frame, Questions, WIDTH } from "@/components/site";
import { Icon } from "@/components/icons";

export const metadata: Metadata = { title: "Pricing", description: "Planned CareerPilot prices in Bangladeshi taka. The version you run yourself is free." };

const INCLUDED = ["CV quality score and suggested edits", "All seven ATS checks", "Match scores with evidence for each requirement", "Skill plans for a role without a job post", "Roadmaps with tasks to tick off", "Access through the REST API"];

const QUESTIONS: [string, string][] = [
  ["Do I have to pay today?", "No. Payment isn't open, and CareerPilot sets no limits on the version you run yourself. The AI calls use your own Groq key, so Groq's limits and prices apply to those."],
  ["What are the paid plans for?", "A hosted version, where you wouldn't install anything or bring your own Groq key. It doesn't exist yet, so prices and limits may still change."],
  ["What counts as a report?", "One job match with its roadmap, or one skill plan for a role. Opening a report again or ticking off tasks is not counted."],
  ["Are the prices in taka?", "Yes. Every price is in Bangladeshi taka (BDT)."],
];

export default function Pricing() {
  return (
    <>
      <div className={`pt-16 pb-20 lg:pt-24 ${WIDTH}`}><Plans level="h1" title="Free on your computer. Priced in taka when hosted." /></div>
      <Frame label="Included in every plan" className="py-14">
        <h2 className="text-2xl tracking-[-0.025em]">In every plan</h2>
        <ul className="mt-6 grid gap-x-10 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
          {INCLUDED.map((item) => <li key={item} className="flex gap-2.5"><Icon name="check" className="mt-1 size-4 text-route" />{item}</li>)}
        </ul>
      </Frame>
      <Frame><Questions title="Pricing questions" items={QUESTIONS} /></Frame>
    </>
  );
}
