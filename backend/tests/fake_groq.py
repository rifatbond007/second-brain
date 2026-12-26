"""A local stand-in for Groq's chat endpoint, so tests need no real API keys.

It applies Groq's strict-schema rules, answers with canned data and records which
API key each request used. For a manual demo: uvicorn tests.fake_groq:app --port 9999
"""

import json
import time

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

app = FastAPI()
calls: list[dict] = []
fail_next: dict[str, int] = {}  # schema name -> HTTP status to return once
UNSUPPORTED = {"default", "minimum", "maximum", "minItems", "maxItems", "minLength", "maxLength"}

CV = {
    "is_cv": True,
    "profile": {
        "contact": {"name": "Nadia Rahman", "email": "nadia@example.com", "phone": "+880 1700 000000",
                    "location": "Cumilla", "links": ["github.com/nadia"]},
        "headline": "Computer science graduate and backend developer",
        "summary": "Builds Python web services.",
        "years_experience": 0.5,
        "technical_skills": ["Python", "FastAPI", "PostgreSQL", "Git", "React"],
        "soft_skills": ["Teamwork"],
        "education": [{"institution": "Comilla University", "degree": "BSc in CSE", "period": "2022-2026"}],
        "experience": [{"title": "Backend Intern", "company": "Example Ltd", "period": "Jan-Jun 2026",
                        "highlights": ["Built three REST endpoints used by the mobile app"]}],
        "projects": [{"name": "Library API", "description": "Book lending service.",
                      "technologies": ["FastAPI", "PostgreSQL"]}],
        "certifications": [],
        "achievements": ["Finalist, university hackathon"],
    },
    "scores": {"content": 70, "structure": 80, "impact": 45, "clarity": 140},
    "sections": [
        {"section": "Experience", "status": "weak", "comment": "Results aren't measured."},
        {"section": "Education", "status": "good", "comment": "Clear and complete."},
        {"section": "Certifications", "status": "missing", "comment": "None listed."},
    ],
    "strengths": ["Relevant internship", "Projects match the skills listed"],
    "recommendations": [
        {"priority": "high", "section": "Experience", "issue": "The internship bullet has no result.",
         "suggestion": "Built three REST endpoints serving [X] daily requests for the mobile app."},
        {"priority": "medium", "section": "Projects", "issue": "No link to the code.",
         "suggestion": "Add the GitHub link next to Library API."},
    ],
}
REWRITE = {  # line numbers of CV_TEXT in conftest.py
    "lines": [
        {"line": 6, "improved": "Delivered three REST endpoints used by the mobile app"},
        {"line": 8, "improved": "Library API on Kubernetes, used by 500 students"},  # invented
        {"line": 0, "improved": "Dr Nadia Rahman"},  # not a line it may change
        {"line": 99, "improved": "Nothing"},
    ],
    "new_summary": "Backend developer who builds web services with Python and FastAPI.",
}
JOB = {
    "is_job_description": True, "title": "Junior Backend Developer", "company": "Acme",
    "seniority": "Junior", "summary": "Build Python APIs.", "min_years_experience": 1,
    "education_requirement": "BSc in CSE or similar",
    "requirements": [
        {"name": "Python", "kind": "technical", "required": True},
        {"name": "PostgreSQL", "kind": "technical", "required": True},
        {"name": "Docker", "kind": "technical", "required": True},
        {"name": "Kubernetes", "kind": "technical", "required": False},
        {"name": "Communication", "kind": "soft", "required": False},
    ],
}
MATCH = {
    "assessments": [  # index 4 is left out on purpose
        {"index": 0, "status": "matched", "evidence": "Used in the internship and Library API."},
        {"index": 1, "status": "matched", "evidence": "Used in Library API."},
        {"index": 2, "status": "missing", "evidence": "No container work is mentioned."},
        {"index": 3, "status": "missing", "evidence": "Not mentioned."},
    ],
    "experience": {"status": "partial", "explanation": "Six months of the one year requested."},
    "education": {"status": "meets", "explanation": "BSc in CSE."},
    "summary": "You cover the core of this job. Learn Docker before you apply.",
    "strengths": ["Python and PostgreSQL in real projects"], "concerns": ["No Docker experience"],
}
GAP = {
    "summary": "You're close: Docker is the main thing between you and this role.",
    "current_skills": [{"skill": "Python", "level": "intermediate", "note": "Internship and one project."}],
    "gaps": [
        {"skill": "Docker", "category": "technical", "priority": "high", "current_level": "none",
         "target_level": "intermediate", "reason": "A required skill for this job."},
        {"skill": "Kubernetes", "category": "technical", "priority": "low", "current_level": "none",
         "target_level": "beginner", "reason": "Listed as nice to have."},
    ],
    "phases": [
        {"title": "Containers", "goal": "Run your own API in Docker.",
         "tasks": [{"skill": "Docker", "title": "Write a Dockerfile for Library API", "hours": 6},
                   {"skill": "Docker", "title": "Run the API and PostgreSQL with Compose", "hours": 8}],
         "milestone": "Anyone can start your project with one command."},
        {"title": "Orchestration", "goal": "Understand deployments.",
         "tasks": [{"skill": "Kubernetes", "title": "Deploy Library API to a local cluster", "hours": 10}],
         "milestone": "A short write-up with your manifests."},
    ],
}
ANSWERS = {"CVAnalysis": CV, "CVRewrite": REWRITE, "JobRequirements": JOB, "MatchAssessment": MATCH, "SkillGapAnalysis": GAP}


def strict_errors(node, path="$") -> list[str]:
    errors = []
    if isinstance(node, dict):
        if path.rsplit(".", 1)[-1] not in ("properties", "$defs"):
            errors += [f"{path}: '{k}' is not supported" for k in UNSUPPORTED & node.keys()]
        if node.get("type") == "object":
            if node.get("additionalProperties") is not False:
                errors.append(f"{path}: additionalProperties must be false")
            if set(node.get("required", [])) != set(node["properties"]):
                errors.append(f"{path}: every property must be required")
        for key, value in node.items():
            errors += strict_errors(value, f"{path}.{key}")
    elif isinstance(node, list):
        for value in node:
            errors += strict_errors(value, path)
    return errors


def error(status: int, message: str) -> JSONResponse:
    return JSONResponse({"error": {"message": message}}, status, {"x-should-retry": "false"})


@app.post("/chat/completions")
async def chat(request: Request):
    body = await request.json()
    fmt = body["response_format"]["json_schema"]
    calls.append({"key": request.headers["authorization"].removeprefix("Bearer "), "model": body["model"],
                  "schema": fmt["name"], "user": body["messages"][-1]["content"]})
    if status := fail_next.pop(fmt["name"], None):
        return error(status, "forced failure")
    if not fmt.get("strict") or (problems := strict_errors(fmt["schema"])):
        return error(400, f"invalid schema: {problems}")
    return {
        "id": "x", "object": "chat.completion", "created": int(time.time()), "model": body["model"],
        "choices": [{"index": 0, "finish_reason": "stop",
                     "message": {"role": "assistant", "content": json.dumps(ANSWERS[fmt["name"]])}}],
    }
