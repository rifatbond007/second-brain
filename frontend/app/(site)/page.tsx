import Link from "next/link";
import type { ReactNode } from "react";
import { AppPreview } from "@/components/app-preview";
import { Icon } from "@/components/icons";
import { Pipeline } from "@/components/pipeline";
import { Plans } from "@/components/plans";
import { RouteGlobe } from "@/components/route-globe";
import { Frame, H2, Questions, TITLE, UploadCall, WIDTH } from "@/components/site";
import { primaryButton, quietButton } from "@/components/ui";

const CHECKS = ["Email address", "Phone number", "Standard headings", "Single column", "No tables", "No images", "Suitable length"];

const QUESTIONS: [string, string][] = [
  ["Is the match score my chance of getting hired?", "No. It shows how much of the job description your CV covers. The agents can also misread things, so check the evidence and use the score as guidance."],
  ["Which files can I upload?", "PDF and Word (DOCX) files up to 5 MB. The text has to be selectable, so a scanned photo of a CV won't work."],
  ["Do I need an account?", "No. CareerPilot runs on your own computer for one person, so there is nothing to sign up for."],
  ["Where does my CV go?", "It is saved in the database you set up. Its text is sent to Groq, the AI service that runs the agents. You can delete a CV and its reports at any time."],
  ["Can I use it without a job posting?", "Yes. Type a target role, such as Junior Data Analyst, and the skill agent plans what to learn from your CV alone."],
];

function Feature({ title, text, href, link, flip = false, children }: { title: string; text: string; href: string; link: string; flip?: boolean; children: ReactNode }) {
  return (
    <div className="grid items-center gap-x-14 gap-y-8 border-line py-14 not-first:border-t first:pt-0 last:pb-0 md:grid-cols-2">
      <div className={`reveal ${flip ? "md:order-2" : ""}`}>
        <h2 className={`${TITLE} text-3xl leading-[1.12] lg:text-4xl`}>{title}</h2>
        <p className="mt-4 max-w-md text-lg text-muted">{text}</p>
        <Link href={href} className="group mt-6 inline-flex items-center gap-2 border-b border-ink pb-1 font-medium">
          {link}<Icon name="next" className="size-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
      <div className="reveal rounded-2xl border border-line bg-sheet p-3"><div className="rounded-xl bg-tint p-5">{children}</div></div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <>
      <section className={`pt-16 pb-20 lg:pt-24 ${WIDTH}`}>
        <p className="inline-flex animate-rise items-center gap-2.5 rounded-full border border-line bg-sheet px-4 py-1.5 text-sm shadow-xs">
          <span aria-hidden="true" className="size-2 rounded-full bg-route" />
          Three AI agents, one report
        </p>
        <h1 className={`${TITLE} mt-7 max-w-4xl animate-rise text-[clamp(2.6rem,5.4vw,4.25rem)] leading-[1.04] [animation-delay:0.08s]`}>
          <span className="sm:block">See how you fit any job.</span> <span className="sm:block">Then close the gap.</span>
        </h1>
        <div className="mt-8 grid animate-rise items-start gap-x-10 gap-y-7 [animation-delay:0.18s] lg:grid-cols-[1.7fr_1fr]">
          <p className="max-w-2xl text-lg text-pretty text-muted">
            CareerPilot reads your CV, compares it with the job you want and plans what to learn next. Every score comes with its reasons.
          </p>
          <div>
            <div className="flex flex-wrap gap-2.5">
              <Link href="/cv" className={primaryButton}>Upload your CV</Link>
              <Link href="/how-it-works" className={quietButton}>See how it works</Link>
            </div>
            <p className="mt-3 text-sm text-muted">No account needed. PDF or Word.</p>
          </div>
        </div>
        <div className="mt-14 animate-rise [animation-delay:0.3s] lg:mt-16"><AppPreview /></div>
      </section>

      <Frame label="ATS checks" className="py-12">
        <p className="text-muted">Seven checks for whether hiring software can read your CV</p>
        <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
          {CHECKS.map((check) => <li key={check} className="flex items-center gap-2"><Icon name="check" className="size-4 text-route" />{check}</li>)}
        </ul>
      </Frame>

      <Frame id="how">
        <h2 className={`${H2} reveal mb-12 max-w-2xl`}>Three agents. Each one builds on the last.</h2>
        <Pipeline />
      </Frame>

      <Frame id="route" className="pt-20 lg:pt-28">
        <h2 className={`${H2} reveal max-w-2xl`}>From the CV you have to the job you want</h2>
        <p className="reveal mt-5 max-w-xl text-lg text-muted">
          The solid line is what your CV already shows. The dashed line is what to learn next.
        </p>
        <div className="mt-12"><RouteGlobe /></div>
      </Frame>

      <Frame>
        <div>
          <Feature title="No job post yet? Start with a role." text="Name the role you want. The skill agent compares your CV with what that role usually asks for and builds the plan." href="/reports" link="Plan for a role">
            <div className="rounded-xl border border-line bg-sheet p-4">
              <p className="text-sm text-muted">Target role</p>
              <p className="mt-1 text-lg">Junior Data Analyst</p>
            </div>
            <ul className="mt-3 space-y-2">
              {[["SQL", "You have this"], ["Power BI", "To learn"], ["Statistics", "To learn"]].map(([skill, state]) => (
                <li key={skill} className="flex justify-between rounded-xl border border-line bg-sheet px-4 py-3"><span>{skill}</span><span className="text-muted">{state}</span></li>
              ))}
            </ul>
          </Feature>
          <Feature flip title="Your contact details stay out of matching" text="Only the CV agent reads the whole document. The job and skill agents get your skills and experience, without your contact details." href="/cv" link="Upload your CV">
            <ul className="space-y-2">
              {[["Skills and projects", true], ["Experience and education", true], ["Name, email and phone", false], ["Address and links", false]].map(([part, shared]) => (
                <li key={String(part)} className="flex items-center justify-between gap-4 rounded-xl border border-line bg-sheet px-4 py-3">
                  <span className={shared ? "" : "text-muted line-through"}>{part}</span>
                  <span className={`shrink-0 text-sm font-medium ${shared ? "text-good" : "text-route"}`}>{shared ? "Shared" : "Held back"}</span>
                </li>
              ))}
            </ul>
          </Feature>
        </div>
      </Frame>

      <Frame id="pricing"><Plans title="Plans in taka, for later" /></Frame>

      <Frame id="questions"><Questions title="Good questions to ask first" items={QUESTIONS} /></Frame>

      <UploadCall title="Find out where you stand today." />
    </>
  );
}
