import Link from "next/link";
import type { ReactNode } from "react";

export interface Post {
  slug: string;
  title: string;
  summary: string;
  minutes: number;
  colour: string;
  body: ReactNode;
}

export const POST_DATE = "25 December 2026";

export const POSTS: Post[] = [
  {
    slug: "how-the-match-score-works",
    title: "Why a match score of 57 can be good news",
    summary: "The number matters less than where the missing points are. Here is how to read them.",
    minutes: 3,
    colour: "bg-[#ebe7fd]",
    body: (
      <>
        <p>A score of 57 out of 100 looks like a bad exam result. It isn&apos;t one. It says how much of a job description your CV covers today, and a gap you can close in two weeks costs the same points as one that takes a year.</p>
        <h2>Where the points come from</h2>
        <p>Required skills are worth 55 points, experience 20, preferred skills 15 and education 10. The job agent marks each skill as matched, partial or missing. Matched counts fully and partial counts half.</p>
        <p>Take a job with three required skills and two preferred ones. You have two of the required skills, none of the preferred ones, half of the experience and the right degree:</p>
        <ul>
          <li>Required skills: two of three, so about 37 of 55</li>
          <li>Experience: partial, so 10 of 20</li>
          <li>Preferred skills: 0 of 15</li>
          <li>Education: 10 of 10</li>
        </ul>
        <p>That adds up to 57. Learning the one missing required skill adds about 18 points and brings you to 75. Nothing else on the list comes close.</p>
        <h2>Read the evidence first</h2>
        <p>Below the score, each requirement shows why it was marked that way. Look for skills marked missing that you do have. That usually means your CV doesn&apos;t mention them, which is quicker to fix than learning something new.</p>
        <h2>What the score can&apos;t tell you</h2>
        <p>It doesn&apos;t know who else applied or what the employer cares about most. It is not your chance of being hired. Use it to decide what to work on, not whether to apply.</p>
      </>
    ),
  },
  {
    slug: "seven-checks-for-a-readable-cv",
    title: "Seven checks before you send your CV",
    summary: "Hiring software may read your CV before a person does. These are the things that commonly get in its way.",
    minutes: 3,
    colour: "bg-[#fdf1c9]",
    body: (
      <>
        <p>Many employers use an applicant tracking system, or ATS, to turn CVs into text. If the text comes out in the wrong order, good experience can go unnoticed. CareerPilot runs seven checks for this. You can also go through them by hand.</p>
        <ol>
          <li><strong>Email address.</strong> Write it as plain text, not inside an image.</li>
          <li><strong>Phone number.</strong> Add the country code, such as +880.</li>
          <li><strong>Standard headings.</strong> Use Education, Skills, and Experience or Projects, each on its own line.</li>
          <li><strong>One column.</strong> A sidebar can be read in the middle of a sentence from the main column.</li>
          <li><strong>No tables.</strong> Put the content in plain lines or bullets.</li>
          <li><strong>No images.</strong> Many systems ignore photos and icons, along with anything written in them.</li>
          <li><strong>One or two pages.</strong> Aim for 150 to 1,200 words.</li>
        </ol>
        <h2>A quick test</h2>
        <p>Open your PDF, select everything, copy it and paste it into a plain text editor. If you can read it from top to bottom, software probably can too. If you can&apos;t select any text, the file is a picture. Export it again from Word or Google Docs.</p>
        <p>Headings are worth the most in our check, at 25 of 100 points, followed by the single column at 20. <Link href="/cv">Upload your CV</Link> to see all seven results.</p>
      </>
    ),
  },
  {
    slug: "what-the-agents-see",
    title: "What each agent sees of your CV",
    summary: "Three agents work on your CV, but only one of them reads all of it.",
    minutes: 2,
    colour: "bg-[#d5f5e3]",
    body: (
      <>
        <p>A CV holds your name, phone number and address next to your skills. An agent that compares skills with a job doesn&apos;t need the first three, so it doesn&apos;t get them.</p>
        <h2>The CV agent reads the document</h2>
        <p>It receives the text of your CV, including your contact details, and turns it into a profile. That text is sent to the AI provider you set up, which is Groq by default.</p>
        <h2>The other two get a shorter version</h2>
        <p>Before the job and skill agents run, the contact section is removed from the profile. They see your summary, skills, experience, education and projects. If you wrote your name or phone number inside one of those sections, it can still be passed on.</p>
        <h2>What stays with you</h2>
        <p>The file, the profile and your reports are saved in the database you set up. Deleting a CV also deletes the reports made from it. Read the <Link href="/privacy">privacy page</Link> for the full list.</p>
      </>
    ),
  },
];
