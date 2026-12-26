import type { Metadata } from "next";
import Link from "next/link";
import { Prose, WIDTH } from "@/components/site";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "AI disclosure", description: "Which parts of CareerPilot are written by AI and which are fixed rules." };

export default function AiDisclosure() {
  return (
    <div className={`pt-16 pb-24 lg:pt-24 ${WIDTH}`}>
      <PageTitle title="AI disclosure">Which results come from AI, which come from fixed rules, and what to check yourself.</PageTitle>
      <Prose>
        <h2>Written or judged by AI</h2>
        <ul>
          <li>The profile taken from your CV</li>
          <li>The content, structure, impact and clarity scores</li>
          <li>Suggested edits, and the wording of the improved version of your CV</li>
          <li>Whether each job requirement is matched, partial or missing</li>
          <li>Skill gaps, roadmap tasks and time estimates</li>
        </ul>
        <h2>Calculated by fixed rules</h2>
        <ul>
          <li>The match score, once the requirements have been judged</li>
          <li>The seven ATS checks and their score</li>
          <li>The check that refuses added or lost numbers and names in the improved version</li>
        </ul>
        <p>Learning links come from a list chosen in advance. The AI doesn&apos;t write them.</p>
        <h2>What to check</h2>
        <p>AI can misread a CV or miss a skill. Read the evidence next to each requirement. Replace every <code>[X]</code> in a suggested edit with a true number, and never add experience you don&apos;t have.</p>
        <p>The scores are guidance for you. They shouldn&apos;t be used to choose or reject candidates. See <Link href="/docs/agents">Agents and scoring</Link> for the exact weights.</p>
      </Prose>
    </div>
  );
}
