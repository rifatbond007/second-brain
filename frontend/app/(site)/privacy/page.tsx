import type { Metadata } from "next";
import Link from "next/link";
import { Prose, WIDTH } from "@/components/site";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Privacy", description: "Where CareerPilot stores your CV and what it sends to AI providers." };

export default function Privacy() {
  return (
    <div className={`pt-16 pb-24 lg:pt-24 ${WIDTH}`}>
      <PageTitle title="Privacy">You run CareerPilot yourself, so its makers never receive your CV. This page explains where your data goes.</PageTitle>
      <Prose>
        <h2>What is stored</h2>
        <p>Your CV file, its improved version, their text, the profile made from it, your job descriptions, reports and roadmap progress. They are saved in the PostgreSQL database named in your settings. If you chose an online database, its provider stores them.</p>
        <p>If you use Redis, it keeps the requirements found in job descriptions for up to 7 days.</p>
        <h2>What is sent to AI providers</h2>
        <ul>
          <li>The CV agent sends the text of your CV, including contact details.</li>
          <li>The job agent sends the job description and your profile without its contact section.</li>
          <li>The skill agent sends that same shorter profile, the role and the match.</li>
        </ul>
        <p>The default provider is Groq, and its own privacy terms apply to what it receives.</p>
        <h2>What isn&apos;t collected</h2>
        <p>CareerPilot has no accounts, advertising or visitor tracking.</p>
        <h2>Deleting your data</h2>
        <p>Delete a CV on the <Link href="/cv">CV page</Link>. This also removes its improved version and every report based on them. Deleting a job on the <Link href="/jobs">Jobs page</Link> removes its reports too. Text already sent to an AI provider follows that provider&apos;s rules.</p>
        <h2>Other people&apos;s access</h2>
        <p>There is no login. Anyone who can use your computer account can open the app and read your CVs.</p>
      </Prose>
    </div>
  );
}
