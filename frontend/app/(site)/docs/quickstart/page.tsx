import type { Metadata } from "next";
import Link from "next/link";
import { Code } from "@/components/code";
import { Prose } from "@/components/site";
import { PageTitle } from "@/components/ui";
import { MATCH_SNIPPETS } from "@/lib/snippets";

export const metadata: Metadata = { title: "API quickstart" };

export default function Quickstart() {
  return (
    <>
      <PageTitle title="API quickstart">Upload a CV, match it with a job and print the score.</PageTitle>
      <Prose>
        <h2>Before you start</h2>
        <ul>
          <li>Start the backend on port 8000. See <Link href="/docs/install">Install</Link>.</li>
          <li>Put your CV as <code>cv.pdf</code> and a job description of at least 100 characters as <code>job.txt</code> in the same folder as your script.</li>
          <li>Python needs <code>requests</code>. TypeScript needs Node.js 22.18 or newer; save the file as <code>match.mts</code>. The cURL example needs <code>jq</code> and curl 7.82 or newer.</li>
        </ul>
        <h2>Run it</h2>
        <Code files={MATCH_SNIPPETS} />
        <p>One run makes several calls to Groq with your keys and counts towards your limits there.</p>
        <h2>What happens</h2>
        <ol>
          <li><code>POST /cvs</code> saves the file and returns an id at once.</li>
          <li>The script asks for the CV every 2 seconds until its status is <code>done</code>.</li>
          <li><code>POST /reports</code> starts the job agent, then the skill agent.</li>
          <li>The finished report holds the score, the evidence, the gaps and the roadmap tasks.</li>
        </ol>
        <h2>Try it without code</h2>
        <p>With the backend running, open <a href="http://localhost:8000/docs">localhost:8000/docs</a> to send requests from your browser.</p>
      </Prose>
    </>
  );
}
