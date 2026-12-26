import pytest

from app.config import Settings
from tests import fake_groq
from tests.conftest import JOB_TEXT, make_docx, make_pdf


def add_job(client) -> str:
    response = client.post("/api/jobs", json={"description": JOB_TEXT})
    assert response.status_code == 201, response.text
    return response.json()["id"]


def run_report(client, **body) -> dict:
    response = client.post("/api/reports", json=body)
    assert response.status_code == 202, response.text
    return client.get(f"/api/reports/{response.json()['id']}").json()


# --- CV agent ---
@pytest.mark.parametrize("make", [make_pdf, make_docx])
def test_cv_analysis(client, make):
    created = client.post("/api/cvs", files={"file": ("my cv", make())}).json()
    cv = client.get(f"/api/cvs/{created['id']}").json()
    assert cv["status"] == "done", cv["error"]
    assert cv["profile"]["technical_skills"][0] == "Python"
    assert cv["evaluation"]["scores"]["clarity"] == 100  # the model said 140
    assert cv["quality_score"] == round((70 + 80 + 45 + 100) / 4)
    failed = [c["label"] for c in cv["evaluation"]["ats_checks"] if not c["passed"]]
    assert failed == ["Suitable length"]
    assert cv["ats_score"] == 85
    assert client.get(f"/api/cvs/{created['id']}/file").status_code == 200


@pytest.mark.parametrize(
    ("data", "message"),
    [
        (b"plain text pretending to be a CV", "PDF or DOCX"),
        (b"PK\x03\x04 broken", "PDF or DOCX"),
        (b"%PDF-1.7 broken", "couldn't be read"),
        (make_pdf("Hi"), "Almost no text"),
        (make_pdf(encryption=5, user_pw="secret", owner_pw="secret"), "password protected"),
    ],
)
def test_unusable_files_are_explained(client, data, message):
    response = client.post("/api/cvs", files={"file": ("cv.pdf", data)})
    assert response.status_code == 422
    assert message in response.json()["detail"]


def test_oversized_file(client):
    big = b"%PDF-" + b"0" * (5 * 1024 * 1024)
    assert client.post("/api/cvs", files={"file": ("cv.pdf", big)}).status_code == 413


# --- Job and skill agents through the supervisor ---
def test_full_report(client, cv_id):
    job_id = add_job(client)
    report = run_report(client, job_id=job_id)
    assert report["status"] == "done", report["error"]
    # required 2/3 of 55, preferred 0 of 15, experience half of 20, education 10 of 10
    assert report["score"] == round(55 * 2 / 3 + 10 + 10)
    assert sum(b["weight"] for b in report["match"]["breakdown"]) == 100
    assert report["match"]["requirements"][4]["status"] == "missing"  # the model skipped it
    assert report["company"] == "Acme" and report["target_role"] == "Junior Backend Developer"
    docker = report["gap"]["gaps"][0]
    assert docker["resources"][0]["url"].startswith("https://docs.docker.com")
    assert [p["weeks"] for p in report["gap"]["phases"]] == [2, 2]
    assert len(report["tasks"]) == 3
    assert client.get("/api/jobs").json()[0]["score"] == report["score"]


def test_each_agent_uses_its_own_key(client, cv_id):
    run_report(client, job_id=add_job(client))
    used = [(c["schema"], c["key"]) for c in fake_groq.calls]
    assert used == [
        ("CVAnalysis", "key-cv"),
        ("CVRewrite", "key-cv"),
        ("CVAnalysis", "key-cv"),
        ("JobRequirements", "key-job"),
        ("MatchAssessment", "key-job"),
        ("SkillGapAnalysis", "key-skill"),
    ]


def test_contact_details_stay_with_the_cv_agent(client, cv_id):
    run_report(client, job_id=add_job(client))
    for call in fake_groq.calls[3:]:
        assert "nadia@example.com" not in call["user"]
        assert "1700 000000" not in call["user"]


def test_skill_gap_for_a_role_without_a_job(client, cv_id):
    report = run_report(client, target_role="Data Engineer", weekly_hours=4)
    assert report["status"] == "done"
    assert report["match"] is None and report["gap"]["gaps"]
    assert [p["weeks"] for p in report["gap"]["phases"]] == [4, 3]
    assert [c["schema"] for c in fake_groq.calls][3:] == ["SkillGapAnalysis"]


def test_retry_resumes_after_the_last_finished_agent(client, cv_id):
    fake_groq.fail_next["SkillGapAnalysis"] = 429
    report = run_report(client, job_id=add_job(client))
    assert report["status"] == "failed" and "rate limit" in report["error"]
    assert report["match"] and not report["gap"]
    fake_groq.calls.clear()
    assert client.post(f"/api/reports/{report['id']}/retry").status_code == 202
    assert client.get(f"/api/reports/{report['id']}").json()["status"] == "done"
    assert [c["schema"] for c in fake_groq.calls] == ["SkillGapAnalysis"]


def test_one_bad_answer_is_retried(client, cv_id):
    fake_groq.fail_next["SkillGapAnalysis"] = 400
    assert run_report(client, target_role="QA Engineer")["status"] == "done"


def test_rejected_key_names_the_agent(client):
    fake_groq.fail_next["CVAnalysis"] = 401
    created = client.post("/api/cvs", files={"file": ("cv.pdf", make_pdf())}).json()
    cv = client.get(f"/api/cvs/{created['id']}").json()
    assert cv["status"] == "failed" and "CV Intelligence agent's API key" in cv["error"]
    assert client.post("/api/reports", json={"target_role": "QA"}).status_code == 409


def test_progress_and_dashboard(client, cv_id):
    assert client.get("/api/dashboard").json()["average_match"] is None
    report = run_report(client, job_id=add_job(client))
    task = report["tasks"][0]["id"]
    url = f"/api/reports/{report['id']}/tasks/{task}"
    assert client.patch(url, json={"done": True}).json()["done_at"]
    data = client.get("/api/dashboard").json()
    assert (data["tasks_done"], data["tasks_total"]) == (1, 3)
    assert data["average_match"] == report["score"]
    assert data["top_gaps"][0]["skill"] == "Docker"


# --- Privacy ---
def test_deleting_a_cv_deletes_its_reports(client, cv_id):
    report = run_report(client, target_role="QA Engineer")
    assert client.delete(f"/api/cvs/{cv_id}").status_code == 204
    assert client.get(f"/api/cvs/{cv_id}/file").status_code == 404
    assert client.get(f"/api/reports/{report['id']}").status_code == 404


@pytest.mark.parametrize("header", ["host", "x-forwarded-host", "origin"])
def test_other_sites_are_refused(client, header):
    value = "https://evil.example" if header == "origin" else "evil.example"
    assert client.get("/api/cvs", headers={header: value}).status_code == 403


def test_plain_database_links_work():
    url = "postgresql://u:p@host/db?sslmode=require"
    assert Settings(database_url=url).database_url == "postgresql+psycopg" + url.removeprefix("postgresql")
