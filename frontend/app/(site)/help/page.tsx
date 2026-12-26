import type { Metadata } from "next";
import Link from "next/link";
import { Frame, Hero, Questions } from "@/components/site";
import { primaryButton, quietButton } from "@/components/ui";
import { REPO } from "@/lib/site";

export const metadata: Metadata = { title: "Help", description: "Answers to common CareerPilot problems." };

const USING: [string, string][] = [
  ["Why was my CV rejected?", "The file must be a PDF or DOCX of up to 5 MB, without a password, and its text must be selectable. A scanned photo of a CV has no text to read."],
  ["Which CV is used for a new report?", "The newest one that finished its analysis, which is normally the improved version of your last upload. The CV page marks it."],
  ["Why does an old score say it used an older CV?", "You uploaded a new CV after that match. Choose Match again on the Jobs page to update the score."],
  ["Can I change what the agent read?", "Not directly. Correct your CV file and upload it again."],
  ["What is deleted with a CV?", "The file, its analysis, its improved version and every report based on them. Saved jobs stay."],
];
const PROBLEMS: [string, string][] = [
  ["It says the backend isn't responding", "Check that the backend terminal is still open and shows no error. It has to run on port 8000."],
  ["An agent hit its rate limit", "Groq limits how much you can send per minute. Wait a minute, then choose Retry. The report continues where it stopped."],
  ["The API key was rejected", "Check the key for that agent in backend/.env, then restart the backend."],
  ["The page says address already in use", "CareerPilot is already running in another terminal. Use that one, or stop it with Ctrl+C first."],
];

export default function Help() {
  return (
    <>
      <Hero title="How can we help?" actions={<><Link href="/docs" className={primaryButton}>Read the docs</Link><a href={`${REPO}/issues`} className={quietButton}>Report a problem</a></>} note="Reports on GitHub are public, so leave out your CV and API keys.">
        Quick answers for using CareerPilot and for getting it running again.
      </Hero>
      <Frame><Questions title="Using CareerPilot" items={USING} /></Frame>
      <Frame><Questions title="Fixing a problem" items={PROBLEMS} /></Frame>
    </>
  );
}
