import Link from "next/link";
import type { ReactNode } from "react";
import { AppPreview } from "@/components/app-preview";
import { CVUpload } from "@/components/cv-upload";
import { Icon, type IconName } from "@/components/icons";
import { Pipeline } from "@/components/pipeline";
import { Plans } from "@/components/plans";
import { PlatformGrid } from "@/components/platform-grid";
import { QuestionTabs } from "@/components/question-tabs";
import { RouteGlobe } from "@/components/route-globe";
import { EYEBROW, Frame, H2, TITLE, UploadCall, WIDTH } from "@/components/site";
import { primaryButton, quietButton, textLink } from "@/components/ui";

const CHECKS = ["Email address", "Phone number", "Standard headings", "Single column", "No tables", "No images", "Suitable length"];

const AVAILABLE: [string, string, IconName][] = [["/platforms#web", "Browser", "dashboard"], ["/developers", "REST API", "code"], ["/docs/install#ubuntu", "Ubuntu", "briefcase"], ["/docs/install#windows", "Windows", "file"]];

const QUESTIONS: [string, [string, string][]][] = [
  ["Scores", [
    ["Is the match score my chance of getting hired?", "No. It shows how much of the job description your CV covers. The agents can also misread things, so check the evidence and use the score as guidance."],
    ["Who decides the score?", "The agents judge the evidence, and fixed weights in the code turn those judgements into points. Required skills count the most."],
    ["Can I use it without a job posting?", "Yes. Type a target role, such as Junior Data Analyst, and the skill agent plans what to learn from your CV alone."],
  ]],
  ["Your CV", [
    ["Which files can I upload?", "PDF and Word (DOCX) files up to 5 MB. The text has to be selectable, so a scanned photo of a CV won't work."],
    ["Will the improved version make things up?", "It is built to avoid that. The agent only suggests new wording for a line you wrote, and a check refuses it if the numbers, names or strength of a claim differ. Read it before you send it anyway."],
    ["Which CV is used for a match?", "The newest one that finished its analysis, which is normally the improved version of your last upload."],
  ]],
  ["Privacy", [
    ["Do I need an account?", "No. CareerPilot runs on your own computer for one person, so there is nothing to sign up for."],
    ["Where does my CV go?", "It is saved in the database you set up. Its text is sent to Groq, the AI service that runs the agents. You can delete a CV and its reports at any time."],
  ]],
];

function Feature({ label, title, text, href, link, flip = false, children }: { label: string; title: string; text: string; href: string; link: string; flip?: boolean; children: ReactNode }) {
  return (
    <div className="grid items-center gap-x-14 gap-y-8 border-line py-14 not-first:border-t first:pt-0 last:pb-0 md:grid-cols-2">
      <div className={`reveal ${flip ? "md:order-2" : ""}`}>
        <p className="font-mono text-sm text-muted">{label}</p>
        <h3 className={`${TITLE} mt-3 text-3xl leading-[1.12] lg:text-4xl`}>{title}</h3>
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
      <section className={`pt-14 pb-20 lg:pt-20 ${WIDTH}`}>
        <div className="grid items-center gap-x-16 gap-y-12 lg:grid-cols-[1.35fr_1fr]">
          <div className="min-w-0">
            <p className="inline-flex animate-rise items-center gap-2.5 rounded-full border border-line bg-sheet px-4 py-1.5 text-sm shadow-xs">
              <span aria-hidden="true" className="size-2 rounded-full bg-route" />
              Three AI agents, one report
            </p>
            <h1 className={`${TITLE} mt-6 animate-rise text-[clamp(2.6rem,4.6vw,3.5rem)] leading-[1.05] [animation-delay:0.08s]`}>
              See how you fit any job. Then close the gap.
            </h1>
            <p className="mt-6 max-w-xl animate-rise text-lg text-pretty text-muted [animation-delay:0.14s]">
              CareerPilot reads your CV, compares it with the job you want and plans what to learn next. Every score comes with its reasons.
            </p>
            <div className="mt-7 flex animate-rise flex-wrap gap-2.5 [animation-delay:0.2s]">
              <Link href="/cv" className={primaryButton}>Get started</Link>
              <Link href="#how" className={quietButton}>See how it works</Link>
            </div>
            <ul aria-label="Available on" className="mt-8 flex animate-rise flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted [animation-delay:0.26s]">
              {AVAILABLE.map(([href, name, icon]) => <li key={name}><Link href={href} className="inline-flex items-center gap-1.5 py-1 hover:text-ink"><Icon name={icon} className="size-4" />{name}</Link></li>)}
            </ul>
          </div>
          <div className="min-w-0 animate-rise rounded-3xl border border-line bg-sheet p-5 shadow-sm [animation-delay:0.2s] sm:p-6">
            <CVUpload stacked />
            <p aria-hidden="true" className="my-5 flex items-center gap-4 text-sm text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">or</p>
            <p className="font-medium">Already uploaded one?</p>
            <p className="mt-1 text-muted"><Link href="/jobs" className={textLink}>Match it with a job</Link> or <Link href="/reports" className={textLink}>plan for a role</Link>.</p>
          </div>
        </div>
        <div className="mt-16 animate-rise [animation-delay:0.3s] lg:mt-20"><AppPreview /></div>
      </section>

      <Frame label="ATS checks" className="py-12">
        <p className="text-muted">Seven checks for whether hiring software can read your CV</p>
        <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
          {CHECKS.map((check) => <li key={check} className="flex items-center gap-2"><Icon name="check" className="size-4 text-route" />{check}</li>)}
        </ul>
      </Frame>

      <Frame id="how">
        <p className={`${EYEBROW} mb-3`}>The pipeline</p>
        <h2 className={`${H2} reveal mb-12 max-w-2xl`}>Three agents. Each one builds on the last.</h2>
        <Pipeline />
      </Frame>

      <Frame id="route" className="pt-20 lg:pt-28">
        <p className={`${EYEBROW} mb-3`}>The route</p>
        <h2 className={`${H2} reveal max-w-2xl`}>From the CV you have to the job you want</h2>
        <p className="reveal mt-5 max-w-xl text-lg text-muted">
          The solid line is what your CV already shows. The dashed line is what to learn next.
        </p>
        <div className="mt-12"><RouteGlobe /></div>
      </Frame>

      <Frame>
        <p className={`${EYEBROW} mb-3`}>Beyond the score</p>
        <h2 className={`${H2} reveal mb-14 max-w-2xl`}>It does the next part too</h2>
        <div>
          <Feature label="01 · improved CV" title="Get a better-worded CV back" text="Every upload comes back as a Word file with clearer wording. Your lines stay in order, and a reworded line is refused if its facts change." href="/cv" link="Improve your CV">
            <div className="rounded-xl border border-line bg-sheet p-4">
              <p className="text-sm text-muted">Your line</p>
              <p className="mt-1 text-muted line-through">I have built 3 FastAPI endpoints for the mobile app.</p>
              <p className="mt-4 text-sm text-muted">Improved</p>
              <p className="mt-1">Built 3 FastAPI endpoints for the mobile app.</p>
            </div>
            <ul className="mt-3 space-y-2">
              {["Same numbers", "Same names", "No stronger claim"].map((check) => <li key={check} className="flex items-center justify-between rounded-xl border border-line bg-sheet px-4 py-3">{check}<span className="flex items-center gap-1.5 text-sm font-medium text-good"><Icon name="check" className="size-4" />Pass</span></li>)}
            </ul>
          </Feature>
          <Feature flip label="02 · target role" title="No job post yet? Start with a role." text="Name the role you want. The skill agent compares your CV with what that role usually asks for and builds the plan." href="/reports" link="Plan for a role">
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
          <Feature label="03 · privacy" title="Your contact details stay out of matching" text="Only the CV agent reads the whole document. The job and skill agents get your skills and experience, without your contact details." href="/cv" link="Upload your CV">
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

      <Frame id="platforms">
        <p className={`${EYEBROW} mb-3`}>Wherever you work</p>
        <h2 className={`${H2} reveal mb-12`}>Your computer. Your way in.</h2>
        <PlatformGrid />
      </Frame>

      <Frame id="pricing"><Plans title="Plans in taka, for later" /></Frame>

      <Frame id="questions">
        <div className="grid gap-x-14 gap-y-10 lg:grid-cols-[1fr_1.7fr]">
          <div>
            <p className={`${EYEBROW} mb-3`}>Questions</p>
            <h2 className={`${H2} reveal`}>Good things to ask first</h2>
            <p className="mt-5 text-muted">Something not working? The <Link href="/help" className={textLink}>help page</Link> covers common problems.</p>
          </div>
          <QuestionTabs groups={QUESTIONS} />
        </div>
      </Frame>

      <UploadCall title="Find out where you stand today." />
    </>
  );
}
