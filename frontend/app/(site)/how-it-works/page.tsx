import type { Metadata } from "next";
import Link from "next/link";
import { Pipeline } from "@/components/pipeline";
import { Frame, H2, Hero, UploadCall } from "@/components/site";
import { primaryButton, quietButton } from "@/components/ui";

export const metadata: Metadata = { title: "How it works", description: "From your CV to a match score and a learning roadmap in three steps." };

const STEPS = [
  ["Upload your CV", "Choose a PDF or Word file. The CV agent turns it into a profile, scores the writing and suggests edits. Seven fixed checks show whether hiring software can read it."],
  ["Add a job, or name a role", "Paste the full job description to get a match. If you don't have one yet, type a role such as Junior Data Analyst."],
  ["Read the match", "Each requirement is marked matched, partial or missing, with the evidence from your CV. Fixed weights turn that into a score out of 100."],
  ["Follow the roadmap", "The skill agent orders the gaps and splits the work into tasks that fit your weekly hours. Tick them off as you finish."],
];

export default function HowItWorks() {
  return (
    <>
      <Hero
        title="One CV in. A plan out."
        actions={<><Link href="/cv" className={primaryButton}>Upload your CV</Link><Link href="/docs/agents" className={quietButton}>Read the details</Link></>}
      >
        Three AI agents share the work. Each reads what the one before it found, so you never fill in the same thing twice.
      </Hero>
      <Frame>
        <h2 className={`${H2} reveal mb-12 max-w-2xl`}>What each agent gives you</h2>
        <Pipeline />
      </Frame>
      <Frame>
        <h2 className={`${H2} reveal mb-10 max-w-2xl`}>What you do</h2>
        <ol className="border-b border-line">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="reveal grid gap-x-10 gap-y-2 border-t border-line py-8 md:grid-cols-[6rem_1fr_1.4fr]">
              <span className="text-muted">Step {i + 1}</span>
              <h3 className="text-2xl tracking-[-0.025em]">{title}</h3>
              <p className="text-lg text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </Frame>
      <UploadCall title="Start with the CV you have." />
    </>
  );
}
