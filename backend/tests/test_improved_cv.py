import io

import docx
import pymupdf
import pytest
from sqlalchemy import text

from app.db import engine, init_db
from app.services.cv_document import read_lines
from app.services.documents import PDF, contact_links
from app.services.facts import is_faithful
from tests import fake_groq
from tests.conftest import CV_TEXT, make_pdf
from tests.test_api import add_job, run_report


def get(client, cv_id) -> dict:
    return client.get(f"/api/cvs/{cv_id}").json()


def file_text(client, cv_id) -> str:
    data = client.get(f"/api/cvs/{cv_id}/file").content
    return "\n".join(p.text for p in docx.Document(io.BytesIO(data)).paragraphs)


def test_upload_creates_an_improved_version(client, cv_id):
    original = get(client, cv_id)
    improved = get(client, original["improved"]["id"])
    assert original["status"] == improved["status"] == "done", improved["error"]
    assert improved["parent_id"] == cv_id and improved["filename"] == "cv (improved).docx"
    assert [c["section"] for c in improved["changes"]] == ["Summary", "Work Experience"]
    written = file_text(client, improved["id"])
    assert "Delivered three REST endpoints used by the mobile app" in written
    for fact in ("Nadia Rahman", "nadia@example.com", "+880 1700 000000", "Example Ltd", "Comilla University"):
        assert fact in written
    assert improved["changes"][1]["before"] == "Built three REST endpoints used by the mobile app"
    assert improved["evaluation"] and improved["layout"]["multi_column"] is False


def test_invented_facts_are_left_out(client, cv_id):
    written = file_text(client, get(client, cv_id)["improved"]["id"])
    for invented in ("Kubernetes", "500", "Dr Nadia", "github.com"):
        assert invented not in written
    assert "a book lending service with FastAPI and PostgreSQL" in written  # the old line stays


def test_jobs_are_matched_with_the_improved_version(client, cv_id):
    improved = get(client, cv_id)["improved"]["id"]
    assert run_report(client, job_id=add_job(client))["cv_id"] == improved
    data = client.get("/api/dashboard").json()
    assert data["latest_cv"]["id"] == improved and data["jobs_matched"] == 1
    assert run_report(client, target_role="QA", cv_id=cv_id)["cv_id"] == cv_id


def test_failed_rewrite_keeps_the_original_usable(client):
    fake_groq.fail_next["CVRewrite"] = 429
    created = client.post("/api/cvs", files={"file": ("cv.pdf", make_pdf())}).json()
    original = get(client, created["id"])
    version = original["improved"]
    assert (original["status"], version["status"]) == ("done", "failed")
    assert client.get(f"/api/cvs/{version['id']}/file").status_code == 409
    assert run_report(client, target_role="QA")["cv_id"] == original["id"]
    assert client.post(f"/api/cvs/{version['id']}/retry").status_code == 202
    assert get(client, version["id"])["status"] == "done"


def test_retry_does_not_rewrite_twice(client, cv_id):
    version = get(client, cv_id)["improved"]["id"]
    with engine.begin() as conn:
        conn.execute(text("UPDATE cvs SET status = 'failed' WHERE id = :id"), {"id": version})
    fake_groq.calls.clear()
    client.post(f"/api/cvs/{version}/retry")
    assert [c["schema"] for c in fake_groq.calls] == ["CVAnalysis"]


def test_improving_an_older_cv(client, cv_id):
    version = get(client, cv_id)["improved"]["id"]
    assert client.post(f"/api/cvs/{cv_id}/improve").status_code == 409  # has one
    assert client.post(f"/api/cvs/{version}/improve").status_code == 409  # is one
    assert client.delete(f"/api/cvs/{version}").status_code == 204
    assert get(client, cv_id)["improved"] is None
    assert client.post(f"/api/cvs/{cv_id}/improve").status_code == 202
    assert get(client, cv_id)["improved"]["status"] == "done"


def test_a_newer_upload_stays_the_newest(client, cv_id):
    newer = client.post("/api/cvs", files={"file": ("new.pdf", make_pdf())}).json()["id"]
    client.delete(f"/api/cvs/{get(client, cv_id)['improved']['id']}")
    client.post(f"/api/cvs/{cv_id}/improve")
    assert client.get("/api/dashboard").json()["latest_cv"]["parent_id"] == newer


def test_deleting_the_original_deletes_its_version(client, cv_id):
    version = get(client, cv_id)["improved"]["id"]
    client.delete(f"/api/cvs/{cv_id}")
    assert client.get(f"/api/cvs/{version}").status_code == 404


def test_very_long_cvs_are_not_rewritten(client):
    created = client.post("/api/cvs", files={"file": ("cv.docx", long_docx())}).json()
    cv = get(client, created["id"])
    assert cv["layout"]["truncated"] and cv["status"] == "done" and cv["improved"] is None
    assert client.post(f"/api/cvs/{cv['id']}/improve").status_code == 409


def long_docx() -> bytes:
    from tests.conftest import make_docx

    return make_docx(CV_TEXT + "Built another feature\n" * 700)


def test_existing_databases_get_the_new_columns(client):
    with engine.begin() as conn:
        conn.execute(text("ALTER TABLE cvs DROP COLUMN parent_id, DROP COLUMN changes"))
    init_db()
    init_db()
    assert client.get("/api/cvs").status_code == 200


LINE = "Built APIs with Node.js and CI/CD at Acme for 3 teams, contributing to React/Redux work"


@pytest.mark.parametrize("line", [
    "Delivered APIs with Node.js and CI/CD at Acme for 3 teams, contributing to React/Redux work",
    "Built APIs at Acme for 3 teams with Node.js and CI/CD, contributing to React and Redux work.",
])
def test_rewording_is_allowed(line):
    assert is_faithful(line, LINE)


@pytest.mark.parametrize("line", [
    "",
    LINE.replace("3", "4"),
    LINE.replace("for 3 teams", ""),  # a fact is lost
    LINE.replace("CI/CD", "CI/CD and Docker"),
    LINE.replace("at Acme", ""),
    LINE.replace("contributing to", "leading"),  # claims more
    LINE + " for [X] users",
    LINE + ", raising revenue, morale, quality, velocity and customer satisfaction everywhere",
])
def test_additions_and_losses_are_refused(line):
    assert not is_faithful(line, LINE)


def test_stronger_claims_are_refused():
    old = "Collaborating with engineers on production-ready features, code reviews, and CI/CD workflows."
    for new in (
        "Collaborating on production-ready features, conducting code reviews, and maintaining CI/CD workflows.",
        "Collaborated with engineers on production-ready features, code reviews, and CI/CD workflows.",
    ):
        assert not is_faithful(new, old)
    assert is_faithful("Collaborating with engineers on production-ready features, reviews and CI/CD.", old)


def test_dropping_details_is_refused():
    old = "Developed a tracker with a physically deployed module on buses for location tracking in live hardware"
    assert not is_faithful("Developed a tracker with a module on buses", old)


def test_no_line_is_lost(client, cv_id):
    written = file_text(client, get(client, cv_id)["improved"]["id"])
    for line in CV_TEXT.splitlines():
        if line and not line.startswith("Built three"):
            assert line in written


def test_pdf_lines_are_put_back_together():
    long = "Contributed to backend services and REST APIs in Node.js and TypeScript with a"
    text = f"A Name\nSKILLS\nCloud\nAWS, Azure\nESP32, DHT11\nEXPERIENCE\nAcme\nJan 2024 - Present\nHR\n•\n{long}\nteam.\n• Led"
    assert [(x.kind, x.text) for x in read_lines(text)] == [
        ("name", "A Name"), ("heading", "SKILLS"), ("text", "Cloud: AWS, Azure"), ("text", "ESP32, DHT11"),
        ("heading", "EXPERIENCE"), ("entry", "Acme | Jan 2024 - Present"), ("text", "HR"),
        ("bullet", f"{long} team."), ("bullet", "Led"),
    ]


def test_addresses_behind_contact_labels_are_found():
    doc = pymupdf.open()
    page = doc.new_page()
    for y, uri in ((40, "https://github.com/nadia"), (50, "mailto:n@example.com"), (60, "https://github.com/"), (700, "https://x.example")):
        page.insert_link({"kind": pymupdf.LINK_URI, "from": pymupdf.Rect(50, y, 90, y + 9), "uri": uri})
    assert contact_links(doc.tobytes(), PDF) == ["https://github.com/nadia"]
    assert contact_links(b"broken", PDF) == []
