"""Runs the supervisor in the background and saves each agent's result as it lands."""

import logging
import time
import uuid
from collections.abc import Callable
from datetime import timedelta
from pathlib import PurePath
from typing import Any

from sqlalchemy import update
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from ..agents.llm import AgentError
from ..agents.supervisor import CareerState, run_supervisor
from ..db import SessionLocal
from ..models import CV, Job, Report, RoadmapTask
from .documents import DOCX, contact_links
from .embeddings import embed, profile_text
from .resources import find_resources

log = logging.getLogger(__name__)
UNEXPECTED = "Something went wrong during the analysis. Please retry."
STATUS_RETRY_DELAYS = (1, 5, 15, 30, 60)  # seconds; long enough to outlast a short outage


def fail_interrupted_runs() -> None:
    """Background work dies with the process, so unblock its rows at startup.
    Assumes one backend process; several would need a shared job queue."""
    with SessionLocal() as db:
        for model in (CV, Report):
            db.execute(
                update(model)
                .where(model.status == "running")
                .values(status="failed", error="The server restarted during this analysis. Please retry.")
            )
        db.commit()


def run_cv(cv_id: uuid.UUID) -> None:
    """Analyses a CV. An uploaded one is then improved, as a second CV with its own status."""
    if version_id := _guarded(CV, cv_id, _run_cv):
        _guarded(CV, version_id, _run_cv)


def improved_version(cv: CV) -> CV:
    """An empty row for the CV agent to fill. It sorts right after its original, so a CV
    uploaded in the meantime stays the newest."""
    return CV(
        parent_id=cv.id,
        filename=f"{PurePath(cv.filename).stem[:200]} (improved).docx",
        content_type=DOCX,
        content=b"",
        text="",
        layout={},
        created_at=cv.created_at + timedelta(microseconds=1),
    )


def run_report(report_id: uuid.UUID) -> None:
    _guarded(Report, report_id, _run_report)


def embed_job(job_id: uuid.UUID) -> None:
    """Runs after the job is saved, because the first use may download the model."""
    with SessionLocal() as db:
        if job := db.get(Job, job_id):
            text = f"{job.title}\n{job.description}"
            db.commit()
            db.execute(update(Job).where(Job.id == job_id).values(embedding=embed([text])[0]))
            db.commit()


def _run_cv(db: Session, cv_id: uuid.UUID) -> uuid.UUID | None:
    """Returns the id of the improved version to write next, if there is one."""
    cv = db.get(CV, cv_id)
    if cv is None:
        return None
    version: CV | None = None
    # A retry keeps text that was already rewritten, so only the analysis runs again.
    state: CareerState = {"cv_text": cv.text, "cv_layout": cv.layout}
    if cv.parent_id:
        original = db.get_one(CV, cv.parent_id)
        state["source"] = {
            "text": original.text,
            "links": contact_links(original.content, original.content_type),
            "recommendations": original.evaluation["recommendations"],
        }
    db.commit()  # release the connection while the agent works

    def save(output: CareerState) -> None:
        nonlocal version
        if rewrite := output.get("rewrite"):
            cv.content, cv.text = rewrite["document"], rewrite["text"]
            cv.layout, cv.changes = rewrite["layout"], rewrite["changes"]
            db.commit()
            return
        result = output["cv_result"]
        cv.profile, cv.evaluation = result["profile"], result["evaluation"]
        cv.quality_score, cv.ats_score = result["quality_score"], result["ats_score"]
        cv.embedding = embed([profile_text(cv.profile)])[0]
        cv.status = "done"
        # Rewriting a CV that was cut off would lose its end.
        if not cv.parent_id and not cv.layout.get("truncated"):
            version = improved_version(cv)
            db.add(version)
        db.commit()

    run_supervisor(state, lambda agent: None, save)
    return version.id if version else None


def _run_report(db: Session, report_id: uuid.UUID) -> None:
    report = db.get(Report, report_id)
    if report is None:
        return
    job = report.job
    state: CareerState = {
        "profile": report.cv.profile,
        "target_role": report.target_role,
        "weekly_hours": report.weekly_hours,
        "wants_gap": True,
    }
    if job:
        state["job_description"] = job.description
        if job.requirements:
            state["requirements"] = job.requirements
    # Results saved by an earlier attempt are kept, so a retry skips those agents.
    if report.match:
        state["match"] = report.match
    if report.gap:
        state["gap"] = report.gap
    db.commit()

    def start(agent: str) -> None:
        report.current_agent = agent
        db.commit()

    def save(output: CareerState) -> None:
        if "match" in output:
            _save_match(report, job, output)
        if "gap" in output:
            _save_gap(db, report, output["gap"])
        db.commit()

    run_supervisor(state, start, save)
    report.status, report.current_agent = "done", None
    db.commit()


def _save_match(report: Report, job: Job, output: CareerState) -> None:
    requirements = output["requirements"]
    job.requirements = requirements
    job.title = job.title or requirements["title"][:200] or "Untitled job"
    job.company = job.company or requirements["company"][:200]
    report.target_role = job.title
    report.match, report.score = output["match"], output["match"]["score"]


def _save_gap(db: Session, report: Report, gap: dict) -> None:
    resources = find_resources(db, [g["skill"] for g in gap["gaps"]])
    for item in gap["gaps"]:
        item["resources"] = resources[item["skill"]]
    phases = [
        {k: phase[k] for k in ("title", "goal", "milestone", "hours", "weeks")} for phase in gap["phases"]
    ]
    report.gap = {**gap, "phases": phases}
    tasks = [(i, task) for i, phase in enumerate(gap["phases"]) for task in phase["tasks"]]
    report.tasks = [
        RoadmapTask(
            position=n, phase=phase, skill=task["skill"][:200], title=task["title"], hours=task["hours"]
        )
        for n, (phase, task) in enumerate(tasks)
    ]


def _guarded(model: type, row_id: uuid.UUID, work: Callable[[Session, uuid.UUID], Any]) -> Any:
    try:
        with SessionLocal() as db:
            return work(db, row_id)
    except AgentError as exc:
        message = str(exc)
    except Exception:
        log.exception("%s %s failed", model.__name__, row_id)
        message = UNEXPECTED
    _mark_failed(model, row_id, message)


def _mark_failed(model: type, row_id: uuid.UUID, message: str) -> None:
    """Keeps trying, because a row left "running" can't be retried or deleted."""
    # A plain UPDATE, because the user may have deleted the row while the agent ran.
    statement = update(model).where(model.id == row_id).values(status="failed", error=message)
    for delay in (*STATUS_RETRY_DELAYS, None):
        try:
            with SessionLocal() as db:
                db.execute(statement)
                db.commit()
            return
        except SQLAlchemyError:
            log.exception("Could not mark %s %s as failed", model.__name__, row_id)
            if delay is not None:
                time.sleep(delay)
