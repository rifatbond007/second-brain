/** The same run in three languages: upload a CV, match it with a job, print the score. */
export const MATCH_SNIPPETS = {
  Python: `import time
import requests

API = "http://localhost:8000/api"

def wait(path):
    while True:
        result = requests.get(API + path).json()
        if result["status"] == "done":
            return result
        if result["status"] == "failed":
            raise SystemExit(result["error"])
        time.sleep(2)

with open("cv.pdf", "rb") as file:
    cv = requests.post(API + "/cvs", files={"file": file}).json()
wait(f"/cvs/{cv['id']}")

with open("job.txt") as file:
    job = requests.post(API + "/jobs", json={"description": file.read()}).json()

body = {"cv_id": cv["id"], "job_id": job["id"]}
report = requests.post(API + "/reports", json=body).json()
report = wait(f"/reports/{report['id']}")

print(report["score"], report["match"]["summary"])`,
  TypeScript: `import { readFile } from "node:fs/promises";

const API = "http://localhost:8000/api";

async function call(path: string, init?: RequestInit) {
  const response = await fetch(API + path, init);
  if (!response.ok) throw new Error(await response.text());
  return response.json();
}
const post = (path: string, body: object) =>
  call(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
async function wait(path: string) {
  for (;;) {
    const result = await call(path);
    if (result.status === "done") return result;
    if (result.status === "failed") throw new Error(result.error);
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
}

const form = new FormData();
form.append("file", new Blob([await readFile("cv.pdf")]), "cv.pdf");
const cv = await call("/cvs", { method: "POST", body: form });
await wait(\`/cvs/\${cv.id}\`);

const description = await readFile("job.txt", "utf8");
const job = await post("/jobs", { description });

const started = await post("/reports", { cv_id: cv.id, job_id: job.id });
const report = await wait(\`/reports/\${started.id}\`);
console.log(report.score, report.match.summary);`,
  cURL: `API=http://localhost:8000/api

# 1. Upload a CV. Its analysis runs in the background.
CV=$(curl -s -F file=@cv.pdf $API/cvs | jq -r .id)

# 2. Repeat until this prints "done".
curl -s $API/cvs/$CV | jq -r .status

# 3. Save a job description.
JOB=$(jq -Rs '{description: .}' job.txt |
  curl -s --json @- $API/jobs | jq -r .id)

# 4. Start the match.
REPORT=$(curl -s --json "{\\"job_id\\": \\"$JOB\\"}" \\
  $API/reports | jq -r .id)

# 5. Read the report once its status is "done".
curl -s $API/reports/$REPORT | jq '{status, score}'`,
};

export const AGENT_PROMPT = `Connect my project to the CareerPilot API, which runs on my computer.

Base URL: http://localhost:8000/api (no API key). OpenAPI schema: http://localhost:8000/openapi.json

1. POST /cvs with a multipart field "file" (PDF or DOCX, up to 5 MB). Returns 202 and an id.
2. GET /cvs/{id} every 2 seconds until "status" is "done" or "failed". On "failed", show "error".
3. POST /jobs with JSON {"description": "..."} (100 to 12,000 characters). "title" and "company" are optional.
4. POST /reports with {"job_id": "...", "weekly_hours": 8}, or {"target_role": "..."} when there is no job post.
5. GET /reports/{id} every 2 seconds until it is done. Read "score", "match", "gap" and "tasks".
6. PATCH /reports/{id}/tasks/{task_id} with {"done": true} to tick off a roadmap task.

Error responses are JSON with a "detail" field. Never call the API from a public website: it has no login.`;
