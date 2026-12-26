export interface Endpoint {
  method: "GET" | "POST" | "PATCH" | "DELETE";
  path: string;
  text: string;
  success: string;
  body?: [name: string, type: string, note: string][];
  errors?: string;
}

const CV_ERRORS = "404 if the CV doesn't exist.";
const JOB_ERRORS = "404 if the job doesn't exist.";
const REPORT_ERRORS = "404 if the report doesn't exist.";

/** Every route of the FastAPI backend. Keep in step with backend/app/routers. */
export const ENDPOINTS: { id: string; title: string; text: string; items: Endpoint[] }[] = [
  {
    id: "cvs",
    title: "CVs",
    text: "Upload a CV and read its analysis. The newest finished CV is used for new reports unless you choose another.",
    items: [
      { method: "POST", path: "/api/cvs", text: "Upload a CV and start its analysis. An improved version follows on its own.", success: "202, a CV summary with status running", body: [["file", "file", "Multipart form field. PDF or DOCX, up to 5 MB, with selectable text."]], errors: "413 if the file is over 5 MB. 422 if it can't be read." },
      { method: "GET", path: "/api/cvs", text: "List CVs, newest first, without the full analysis.", success: "200, a list of CV summaries" },
      { method: "GET", path: "/api/cvs/{cv_id}", text: "Read one CV with its profile, scores and suggestions. improved links to its improved version. On that version, parent_id is the original and changes lists what was reworded.", success: "200, a CV", errors: CV_ERRORS },
      { method: "GET", path: "/api/cvs/{cv_id}/file", text: "Download the original file.", success: "200, the PDF or DOCX", errors: `409 if an improved version isn't written yet. ${CV_ERRORS}` },
      { method: "POST", path: "/api/cvs/{cv_id}/retry", text: "Run a failed analysis again.", success: "202, a CV summary", errors: `409 unless the status is failed. ${CV_ERRORS}` },
      { method: "POST", path: "/api/cvs/{cv_id}/improve", text: "Write an improved version of an older CV that has none.", success: "202, a CV summary of the new version", errors: `409 if it has one, is one, isn't analysed yet or is too long. ${CV_ERRORS}` },
      { method: "DELETE", path: "/api/cvs/{cv_id}", text: "Delete a CV, its improved version and every report based on them.", success: "204, no content", errors: CV_ERRORS },
    ],
  },
  {
    id: "jobs",
    title: "Jobs",
    text: "Save job descriptions to match now or later.",
    items: [
      { method: "POST", path: "/api/jobs", text: "Save a job description.", success: "201, a job", body: [["description", "string", "Required. 100 to 12,000 characters."], ["title", "string", "Optional, up to 200 characters. Left empty, the job agent fills it in."], ["company", "string", "Optional, up to 200 characters."]], errors: "422 if the description is too short or too long." },
      { method: "GET", path: "/api/jobs", text: "List jobs with their latest score, best fit first.", success: "200, a list of job summaries" },
      { method: "GET", path: "/api/jobs/{job_id}", text: "Read one job with its description.", success: "200, a job", errors: JOB_ERRORS },
      { method: "DELETE", path: "/api/jobs/{job_id}", text: "Delete a job and every report based on it.", success: "204, no content", errors: JOB_ERRORS },
    ],
  },
  {
    id: "reports",
    title: "Reports",
    text: "A report compares a CV with a job and plans what to learn. Give a target role instead of a job for the plan alone.",
    items: [
      { method: "POST", path: "/api/reports", text: "Start a report.", success: "202, a report summary with status running", body: [["job_id", "uuid", "The job to match. Needed unless you give target_role."], ["target_role", "string", "A role to plan for, up to 120 characters. Ignored when job_id is given."], ["weekly_hours", "integer", "Study hours per week, 1 to 60. Default 8."], ["cv_id", "uuid", "Optional. Defaults to the newest finished CV."]], errors: "404 if the CV or job doesn't exist. 409 if no CV has finished. 422 without a job or role." },
      { method: "GET", path: "/api/reports", text: "List reports, newest first.", success: "200, a list of report summaries" },
      { method: "GET", path: "/api/reports/{report_id}", text: "Read one report with its match, gaps and tasks.", success: "200, a report", errors: REPORT_ERRORS },
      { method: "POST", path: "/api/reports/{report_id}/retry", text: "Continue a failed report after the last agent that finished.", success: "202, a report summary", errors: `409 unless the status is failed. ${REPORT_ERRORS}` },
      { method: "PATCH", path: "/api/reports/{report_id}/tasks/{task_id}", text: "Tick or untick a roadmap task.", success: "200, the task", body: [["done", "boolean", "Required."]], errors: "404 if the report or task doesn't exist." },
      { method: "DELETE", path: "/api/reports/{report_id}", text: "Delete a report and its roadmap.", success: "204, no content", errors: REPORT_ERRORS },
    ],
  },
  {
    id: "other",
    title: "Dashboard and health",
    text: "One call for an overview, and one to check that the backend is up.",
    items: [
      { method: "GET", path: "/api/dashboard", text: "Read the latest scores, best matches, common gaps and task progress.", success: "200, the dashboard" },
      { method: "GET", path: "/api/health", text: "Check that the backend is running.", success: '200, {"status": "ok"}' },
    ],
  },
];
