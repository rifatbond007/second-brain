import type { Metadata } from "next";
import { Code } from "@/components/code";
import { Prose } from "@/components/site";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Errors and retries" };

const CODES = [
  ["403", "The request came through a host name that isn't in ALLOWED_HOSTS."],
  ["404", "The CV, job, report or task doesn't exist."],
  ["409", "It can't be done now, such as retrying a run that hasn't failed."],
  ["413", "The file is larger than 5 MB."],
  ["422", "A field is missing or invalid, or the file couldn't be read."],
];

export default function Errors() {
  return (
    <>
      <PageTitle title="Errors and retries">Errors come in two kinds: a request that is refused, and a run that fails later.</PageTitle>
      <Prose>
        <h2>Refused requests</h2>
        <p>The answer has a <code>detail</code> field.</p>
        <Code files={{ "409 Conflict": '{"detail": "Only failed reports can be retried."}' }} />
        <p>For an invalid field, <code>detail</code> is a list that names each field and its problem.</p>
        <dl className="border-t border-line">
          {CODES.map(([code, text]) => <div key={code} className="grid grid-cols-[4rem_1fr] border-b border-line py-3"><dt className="font-mono">{code}</dt><dd>{text}</dd></div>)}
        </dl>

        <h2>Failed runs</h2>
        <p>Uploads and reports are accepted first and processed afterwards. If an agent fails, the status becomes <code>failed</code> and <code>error</code> explains why. Common reasons:</p>
        <ul>
          <li>An API key is missing or was rejected. Fix it in <code>backend/.env</code> and restart the backend.</li>
          <li>Groq&apos;s rate limit was reached. Wait a minute, then retry.</li>
          <li>The document isn&apos;t a CV, or the job text contains no requirements.</li>
          <li>The backend was restarted during the run.</li>
        </ul>

        <h2>Retrying</h2>
        <Code files={{ Terminal: "curl -X POST http://localhost:8000/api/reports/REPORT_ID/retry" }} />
        <p>A report continues after the last agent that finished. If the match is done but the roadmap failed, only the skill agent runs again.</p>
        <p>Retry only after the status is <code>failed</code>. The API answers a second retry with 409, so two quick calls can&apos;t start two runs.</p>
      </Prose>
    </>
  );
}
