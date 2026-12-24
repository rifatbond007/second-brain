import io

import docx
import pymupdf
import pytest
from sqlalchemy.exc import OperationalError

from app.db import engine
from app.services import embeddings, runner
from app.services.documents import DOCX, PDF, extract
from app.services.scoring import HEADINGS, _has_heading, _has_phone
from tests import fake_groq
from tests.conftest import make_pdf
from tests.test_api import add_job, run_report


@pytest.mark.parametrize("text", ["+880 1700 000000", "01700-000000", "(212) 555-0134", "017 1234 5678"])
def test_phone_numbers(text):
    assert _has_phone(f"Call {text}\n")


@pytest.mark.parametrize(
    "text", ["BSc, 2022-2026", "2022 - 2026", "01.2022 \u2013 03.2024", "2019-2021 2022-2026", "2026-01-15"]
)
def test_dates_are_not_phone_numbers(text):
    assert not _has_phone(text)


@pytest.mark.parametrize(
    ("name", "line"),
    [
        ("Education", "Educational Qualification"),
        ("Education", "EDUCATION"),
        ("Education", "Academic Background"),
        ("Skills", "Skills: Python, Go, PostgreSQL, Docker, Kubernetes"),
        ("Skills", "Technical Skills"),
        ("Experience or Projects", "Work History"),
        ("Experience or Projects", "Professional Background"),
    ],
)
def test_common_headings(name, line):
    assert _has_heading(f"Nadia\n{line}\nmore", HEADINGS[name])


def test_sentences_are_not_headings():
    text = "Education is something I care about deeply and always have"
    assert not _has_heading(text, HEADINGS["Education"])


LONG = "Built and maintained services used by several teams across the company every day."


def layout_of(draw) -> dict:
    doc = pymupdf.open()
    page = doc.new_page()
    for i in range(5):
        draw(page, 60 + i * 90)
    return extract(doc.tobytes(), PDF, 9999)[1]


def test_sidebar_is_multi_column():
    def draw(page, y):
        page.insert_textbox((40, y, 170, y + 60), f"Skill group {y}\nPython", fontsize=10)
        page.insert_textbox((200, y, 560, y + 60), LONG, fontsize=10)

    assert layout_of(draw)["multi_column"]


def test_right_aligned_dates_are_one_column():
    def draw(page, y):
        page.insert_textbox((40, y, 420, y + 60), LONG, fontsize=10)
        text = f"{'Dhaka' if y % 20 else 'Chattogram, Bangladesh'} 202{y % 7}"
        page.insert_textbox((430, y, 560, y + 60), text, fontsize=10, align=pymupdf.TEXT_ALIGN_RIGHT)

    assert not layout_of(draw)["multi_column"]


def test_contact_table_in_word_header():
    doc = docx.Document()
    doc.sections[0].header.add_table(1, 1, docx.shared.Inches(5)).cell(0, 0).text = "nadia@example.com"
    doc.add_paragraph(LONG * 2)
    doc.add_section()
    out = io.BytesIO()
    doc.save(out)
    assert extract(out.getvalue(), DOCX, 9999)[0].count("nadia@example.com") == 1


def test_no_connection_is_held_while_agents_run(client, monkeypatch):
    held = []
    monkeypatch.setattr(
        "app.agents.supervisor.analyze_cv", lambda *a: held.append(engine.pool.checkedout()) or 1 / 0
    )
    client.post("/api/cvs", files={"file": ("cv.pdf", make_pdf())})
    assert held == [0]


def test_failed_status_survives_a_database_outage(client, cv_id, monkeypatch):
    real, failures = runner.SessionLocal, iter([True, True])

    def flaky():
        if next(failures, False):
            raise OperationalError("connection lost", None, Exception())
        return real()

    report = run_report(client, target_role="QA")
    monkeypatch.setattr(runner, "SessionLocal", flaky)
    monkeypatch.setattr(runner, "STATUS_RETRY_DELAYS", (0, 0))
    runner.run_report(report["id"])
    assert client.get(f"/api/reports/{report['id']}").json()["status"] == "failed"


def test_failed_rerun_keeps_dashboard_results(client, cv_id):
    job_id = add_job(client)
    first = run_report(client, job_id=job_id)
    before = client.get("/api/dashboard").json()
    for schema in ("MatchAssessment", "SkillGapAnalysis"):
        fake_groq.fail_next[schema] = 429
        assert run_report(client, job_id=job_id)["status"] == "failed"
        after = client.get("/api/dashboard").json()
        for key in ("average_match", "jobs_matched", "tasks_total", "top_gaps"):
            assert after[key] == before[key]
    assert before["average_match"] == first["score"]


def test_scores_from_an_older_cv_are_marked(client, cv_id):
    run_report(client, job_id=add_job(client))
    assert client.get("/api/jobs").json()[0]["outdated"] is False
    client.post("/api/cvs", files={"file": ("new.pdf", make_pdf())})
    assert client.get("/api/jobs").json()[0]["outdated"] is True
    data = client.get("/api/dashboard").json()
    assert (data["average_match"], data["jobs_matched"], data["jobs_outdated"]) == (None, 0, 1)


def test_dashboard_reports_a_failed_first_cv(client):
    fake_groq.fail_next["CVAnalysis"] = 429
    client.post("/api/cvs", files={"file": ("cv.pdf", make_pdf())})
    data = client.get("/api/dashboard").json()
    assert data["latest_cv"] is None and data["newest_cv"]["status"] == "failed"


def test_failed_model_download_is_not_repeated(monkeypatch):
    attempts = []
    monkeypatch.setattr("fastembed.TextEmbedding", lambda *a, **k: attempts.append(1) or 1 / 0)
    monkeypatch.setattr(embeddings, "_loaded", None)
    monkeypatch.setattr(embeddings, "_failed_at", None)
    monkeypatch.setattr(embeddings.get_settings(), "embeddings_enabled", True)
    assert embeddings.embed(["a"]) == embeddings.embed(["b"]) == [None]
    assert len(attempts) == 1
