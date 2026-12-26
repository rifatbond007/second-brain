import type { Metadata } from "next";
import { Code } from "@/components/code";
import { Prose } from "@/components/site";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Agents and scoring" };

const TABLE = "w-full border-collapse text-left [&_td]:border-b [&_td]:border-line [&_td]:py-3 [&_td]:pr-4 [&_th]:border-b [&_th]:border-line [&_th]:py-3 [&_th]:pr-4 [&_th]:font-medium";

function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className={TABLE}>
        <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{rows.map((row) => <tr key={row[0]}>{row.map((cell, i) => <td key={i}>{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export default function Agents() {
  return (
    <>
      <PageTitle title="Agents and scoring">Agents judge the evidence. Code does the arithmetic.</PageTitle>
      <Prose>
        <h2>The agents</h2>
        <Table head={["Agent", "Reads", "Produces"]} rows={[["CV", "The text of your CV", "A profile, four writing scores, suggested edits and an improved version"], ["Job", "Your profile and the job description", "Each requirement as matched, partial or missing, with evidence"], ["Skill", "Your profile, the role and the match", "Ranked gaps and a roadmap"]]} />
        <p>A supervisor looks at what is still missing and runs the agent that provides it. The job and skill agents get your profile without your contact details.</p>

        <h2 id="match">Match score</h2>
        <p>A matched requirement counts fully, a partial one counts half and a missing one counts zero. Each part then has a weight:</p>
        <Table head={["Part", "Weight"]} rows={[["Required skills", "55"], ["Experience", "20"], ["Preferred skills", "15"], ["Education", "10"]]} />
        <p>If the job doesn&apos;t mention a part, that part is left out and the others are scaled up to 100.</p>

        <h2 id="quality">CV quality</h2>
        <p>The CV agent scores content, structure, impact and clarity from 0 to 100. The quality score is their average. It is a judgement, so two runs can differ a little.</p>

        <h2 id="improved">Improved version</h2>
        <p>After the analysis, the CV agent rewords your CV and saves the result as a second CV in Word format. It is scored again, and new job matches use it. Your original stays unchanged.</p>
        <p>Every line stays, in the same order. The agent may only suggest new wording for one line at a time. Fixed rules keep your old line if a number or name was added or lost, or if the new one claims more. They can&apos;t catch every exaggeration, so compare the changes before you use it.</p>

        <h2 id="ats">ATS readability</h2>
        <p>Applicant tracking systems (ATS) are the programs that read CVs for employers. These checks are fixed rules, so the same file always gets the same score.</p>
        <Table head={["Check", "Points"]} rows={[["Standard section headings", "25"], ["Single-column layout", "20"], ["Email address found", "15"], ["Suitable length: 150 to 1,200 words, up to 2 pages", "15"], ["Phone number found", "10"], ["No tables", "10"], ["No images", "5"]]} />

        <h2 id="models">Keys and models</h2>
        <p>Each agent has its own settings in <code>backend/.env</code>. Any provider with an OpenAI-compatible API and structured output can be used.</p>
        <Code files={{ "backend/.env": `JOB_AGENT_API_KEY=your_key
JOB_AGENT_MODEL=openai/gpt-oss-120b
JOB_AGENT_BASE_URL=https://api.groq.com/openai/v1` }} />
        <p>Replace <code>JOB</code> with <code>CV</code> or <code>SKILL</code> for the other agents, then restart the backend.</p>
      </Prose>
    </>
  );
}
