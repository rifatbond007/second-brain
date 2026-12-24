import io
import os
import socket
import threading
import time

import pytest

if "TEST_DATABASE_URL" not in os.environ:
    raise pytest.UsageError("Set TEST_DATABASE_URL to an empty PostgreSQL database with pgvector.")

with socket.socket() as probe:
    probe.bind(("127.0.0.1", 0))
    PORT = probe.getsockname()[1]

os.environ["DATABASE_URL"] = os.environ["TEST_DATABASE_URL"]
os.environ["REDIS_URL"] = os.environ.get("TEST_REDIS_URL", "redis://localhost:6379/15")
os.environ["ALLOWED_HOSTS"] = '["testserver"]'
os.environ["EMBEDDINGS_ENABLED"] = "false"  # the model download is not needed for these tests
for name in ("CV", "JOB", "SKILL"):
    os.environ[f"{name}_AGENT_API_KEY"] = f"key-{name.lower()}"
    os.environ[f"{name}_AGENT_BASE_URL"] = f"http://127.0.0.1:{PORT}"

import docx  # noqa: E402
import pymupdf  # noqa: E402
import uvicorn  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app import cache  # noqa: E402
from app.main import app  # noqa: E402
from tests import fake_groq  # noqa: E402

CV_TEXT = """Nadia Rahman
nadia@example.com | +880 1700 000000 | Cumilla

Education
BSc in Computer Science and Engineering, Comilla University, 2022-2026

Work Experience
Backend Intern, Example Ltd, January to June 2026
Built three REST endpoints used by the mobile app

Projects
Library API: a book lending service with FastAPI and PostgreSQL

Technical Skills
Python, FastAPI, PostgreSQL, Git, React
"""
JOB_TEXT = "We are hiring a Junior Backend Developer. You need Python, PostgreSQL and Docker. " * 3


def make_pdf(text: str = CV_TEXT, **save) -> bytes:
    doc = pymupdf.open()
    doc.new_page().insert_text((50, 60), text, fontsize=10)
    return doc.tobytes(**save)


def make_docx(text: str = CV_TEXT) -> bytes:
    doc = docx.Document()
    for line in text.splitlines():
        doc.add_paragraph(line)
    out = io.BytesIO()
    doc.save(out)
    return out.getvalue()


@pytest.fixture(scope="session", autouse=True)
def groq():
    server = uvicorn.Server(uvicorn.Config(fake_groq.app, port=PORT, log_level="warning"))
    threading.Thread(target=server.run, daemon=True).start()
    while not server.started:
        time.sleep(0.02)
    yield
    server.should_exit = True


@pytest.fixture(autouse=True)
def clean():
    fake_groq.calls.clear()
    fake_groq.fail_next.clear()
    try:
        for key in cache._client.scan_iter("job:*"):
            cache._client.delete(key)
    except cache.redis.RedisError:
        pass


@pytest.fixture(scope="session")
def app_client():
    with TestClient(app) as client:
        yield client


@pytest.fixture
def client(app_client):
    """A client with no stored data. TEST_DATABASE_URL must be a disposable database."""
    for path in ("cvs", "jobs"):
        for row in app_client.get(f"/api/{path}").json():
            app_client.delete(f"/api/{path}/{row['id']}")
    return app_client


@pytest.fixture
def cv_id(client):
    response = client.post("/api/cvs", files={"file": ("cv.pdf", make_pdf())})
    assert response.status_code == 202, response.text
    return response.json()["id"]
