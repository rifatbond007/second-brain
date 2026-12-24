import type { Metadata } from "next";
import Link from "next/link";
import { Prose } from "@/components/site";
import { PageTitle } from "@/components/ui";
import { DOCS } from "@/lib/site";

export const metadata: Metadata = { title: "Docs" };

const ABOUT: Record<string, string> = {
  "/docs/install": "Set it up on Ubuntu or Windows.",
  "/docs/quickstart": "Upload a CV and match it from code.",
  "/docs/api": "Every endpoint, its fields and its errors.",
  "/docs/agents": "What each agent does and how scores are calculated.",
  "/docs/errors": "What can go wrong and how to continue.",
};

export default function Docs() {
  return (
    <>
      <PageTitle title="CareerPilot docs">Install CareerPilot, call its API and understand its scores.</PageTitle>
      <ul className="grid gap-4 sm:grid-cols-2">
        {DOCS.flatMap(([, links]) => links.filter(([href]) => ABOUT[href]).map(([href, label]) => (
          <li key={href}>
            <Link href={href} className="block h-full rounded-2xl border border-line bg-sheet p-5 transition hover:-translate-y-0.5 hover:shadow-md">
              <span className="text-lg font-medium">{label}</span>
              <span className="mt-1 block text-muted">{ABOUT[href]}</span>
            </Link>
          </li>
        )))}
      </ul>
      <div className="mt-14">
        <Prose>
          <h2>How a report is made</h2>
          <ol>
            <li>You upload a CV. The CV agent turns it into a profile and scores it.</li>
            <li>You save a job description, or name a target role.</li>
            <li>The job agent compares the profile with the job. A target role skips this step.</li>
            <li>The skill agent ranks the gaps and writes a roadmap.</li>
          </ol>
          <h2>Good to know</h2>
          <ul>
            <li>CareerPilot is for one person on one computer. It has no accounts and no login.</li>
            <li>The agents run on Groq, so you need your own Groq API key.</li>
            <li>Scores are guidance. They don&apos;t predict whether you will be hired.</li>
          </ul>
        </Prose>
      </div>
    </>
  );
}
