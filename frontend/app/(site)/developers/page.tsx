import type { Metadata } from "next";
import Link from "next/link";
import { Code, CopyButton } from "@/components/code";
import { Frame, H2, Hero, TITLE, WIDTH } from "@/components/site";
import { primaryButton, quietButton } from "@/components/ui";
import { ENDPOINTS } from "@/lib/endpoints";
import { AGENT_PROMPT, MATCH_SNIPPETS } from "@/lib/snippets";

export const metadata: Metadata = { title: "Developers", description: "Match CVs with jobs from your own code with the CareerPilot REST API." };

const RESPONSE = `{
  "status": "done",
  "score": 57,
  "match": {
    "summary": "You cover the core of this job.",
    "requirements": [
      {
        "name": "Docker",
        "required": true,
        "status": "missing",
        "evidence": "Not on the CV."
      }
    ]
  },
  "tasks": [
    {
      "title": "Write a Dockerfile",
      "hours": 6,
      "done": false
    }
  ]
}`;

const FACTS = [
  [String(ENDPOINTS.reduce((sum, group) => sum + group.items.length, 0)), "endpoints", "Everything the app does, and nothing hidden."],
  ["3", "AI agents", "Each with its own key, model and provider."],
  ["0", "API keys to call it", "It only answers requests from your computer."],
];

const FEATURES = [
  ["It answers right away", "Uploads and reports return 202 with an id. The agents work in the background while you check the status."],
  ["It resumes after a failure", "A retry continues after the last agent that finished, so you don't pay for the same work twice."],
  ["It shows its evidence", "Every requirement comes with a status and the reason for it. The score is plain arithmetic you can repeat."],
  ["It describes itself", "The backend serves an OpenAPI schema, so tools can generate a client in your language."],
];

export default function Developers() {
  return (
    <>
      <Hero
        title={<><span className="sm:block">Send a CV and a job.</span> <span className="sm:block">Get back a match.</span></>}
        actions={<><CopyButton text={AGENT_PROMPT} label="Copy prompt for your AI agent" className={primaryButton} /><Link href="/docs/quickstart" className={quietButton}>Read the docs</Link></>}
        note="No API key needed on your own computer."
      >
        The CareerPilot API scores the fit, explains each requirement and plans what to learn. Use it from a script, a notebook or your own app.
      </Hero>
      <div className={`grid gap-4 pb-20 lg:grid-cols-[1.35fr_1fr] ${WIDTH}`}>
        <Code files={MATCH_SNIPPETS} className="h-[34rem]" />
        <Code files={{ "Example response, shortened": RESPONSE }} className="h-[34rem]" />
      </div>
      <Frame label="At a glance" className="py-0">
        <dl className="grid divide-line max-md:divide-y md:grid-cols-3 md:divide-x">
          {FACTS.map(([value, label, note]) => (
            <div key={label} className="flex flex-col py-10 md:px-8 md:first:pl-0">
              <dt className="order-2 mt-2 font-medium">{label}</dt>
              <dd className="order-1 text-6xl tracking-[-0.04em]">{value}</dd>
              <dd className="order-3 mt-1 text-muted">{note}</dd>
            </div>
          ))}
        </dl>
      </Frame>
      <Frame>
        <h2 className={`${H2} reveal max-w-2xl`}>Built for slow work and honest answers</h2>
        <div className="mt-12 grid gap-x-14 border-t border-line md:grid-cols-2">
          {FEATURES.map(([title, text]) => (
            <div key={title} className="reveal border-b border-line py-8">
              <h3 className="text-2xl tracking-[-0.025em]">{title}</h3>
              <p className="mt-2 text-lg text-muted">{text}</p>
            </div>
          ))}
        </div>
      </Frame>
      <Frame>
        <div className="grid items-start gap-x-14 gap-y-8 lg:grid-cols-2">
          <div>
            <h2 className={`${H2} reveal`}>Keep it on your computer</h2>
            <p className="mt-5 text-lg text-muted">The API has no login. Anyone who could reach it could read the CVs in it, so the backend refuses requests that come through another host name. Add a login before you put it online.</p>
          </div>
          <Code files={{ "backend/.env": 'ALLOWED_HOSTS=["localhost","127.0.0.1"]' }} />
        </div>
      </Frame>
      <Frame>
        <h2 className={`${TITLE} reveal max-w-3xl text-[clamp(2.5rem,6vw,4.5rem)] leading-[1.04]`}>Make your first call.</h2>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/docs/quickstart" className={`${primaryButton} min-h-13 px-7 text-lg`}>Open the quickstart</Link>
          <Link href="/docs/api" className={`${quietButton} min-h-13 px-7 text-lg`}>API reference</Link>
        </div>
      </Frame>
    </>
  );
}
