import uuid
from datetime import UTC, datetime

from fastapi import APIRouter, BackgroundTasks, HTTPException
from sqlalchemy import select, update
from sqlalchemy.orm import defer, selectinload

from ..db import DB
from ..models import CV, Job, Report, RoadmapTask
from ..schemas import ReportIn, ReportOut, ReportSummary, TaskIn, TaskOut
from ..services.runner import run_report
from .cvs import owned_cv
from .jobs import owned_job

router = APIRouter(prefix="/reports", tags=["career reports"])
SUMMARY_LOADS = (selectinload(Report.job).load_only(Job.company), selectinload(Report.tasks))


def owned_report(report_id: uuid.UUID, db: DB) -> Report:
    report = db.get(Report, report_id)
    if report is None:
        raise HTTPException(404, "Report not found.")
    return report


def summary_fields(report: Report) -> dict:
    return {
        "company": report.job.company if report.job else "",
        "tasks_total": len(report.tasks),
        "tasks_done": sum(t.done for t in report.tasks),
    }


def summarize(report: Report) -> ReportSummary:
    return ReportSummary.model_validate(report).model_copy(update=summary_fields(report))


@router.post("", status_code=202)
def create_report(
    body: ReportIn, db: DB, background: BackgroundTasks
) -> ReportSummary:
    if body.cv_id:
        cv = owned_cv(body.cv_id, db)
    else:
        cv = db.scalar(
            select(CV)
            .where(CV.status == "done")
            .order_by(CV.created_at.desc())
            .limit(1)
        )
    if cv is None or cv.status != "done":
        raise HTTPException(409, "Upload a CV and let its analysis finish first.")

    job = owned_job(body.job_id, db) if body.job_id else None
    role = (job.title or "Untitled job") if job else body.target_role
    if not role:
        raise HTTPException(422, "Enter a target role or choose a job.")
    report = Report(cv_id=cv.id, job_id=job.id if job else None, target_role=role, weekly_hours=body.weekly_hours)
    db.add(report)
    db.commit()
    db.refresh(report)
    background.add_task(run_report, report.id)
    return summarize(report)


@router.get("")
def list_reports(db: DB) -> list[ReportSummary]:
    query = (
        select(Report)
        .options(*SUMMARY_LOADS, defer(Report.match), defer(Report.gap))
        .order_by(Report.created_at.desc())
    )
    return [summarize(r) for r in db.scalars(query)]


@router.get("/{report_id}")
def get_report(report_id: uuid.UUID, db: DB) -> ReportOut:
    report = owned_report(report_id, db)
    return ReportOut(
        **{k: getattr(report, k) for k in ReportSummary.model_fields if hasattr(report, k)},
        **summary_fields(report),
        cv_filename=report.cv.filename,
        match=report.match,
        gap=report.gap,
        weekly_hours=report.weekly_hours,
        tasks=[TaskOut.model_validate(t) for t in report.tasks],
    )


@router.post("/{report_id}/retry", status_code=202)
def retry_report(
    report_id: uuid.UUID, db: DB, background: BackgroundTasks
) -> ReportSummary:
    """Resumes after the last agent that succeeded."""
    report = owned_report(report_id, db)
    # One conditional UPDATE, so two quick clicks can't start two runs.
    claim = (
        update(Report)
        .where(Report.id == report_id, Report.status == "failed")
        .values(status="running", error=None)
    )
    if db.execute(claim).rowcount == 0:
        raise HTTPException(409, "Only failed reports can be retried.")
    db.commit()
    db.refresh(report)
    background.add_task(run_report, report.id)
    return summarize(report)


@router.patch("/{report_id}/tasks/{task_id}")
def update_task(
    report_id: uuid.UUID, task_id: uuid.UUID, body: TaskIn, db: DB
) -> TaskOut:
    owned_report(report_id, db)
    task = db.get(RoadmapTask, task_id)
    if task is None or task.report_id != report_id:
        raise HTTPException(404, "Task not found.")
    task.done, task.done_at = body.done, datetime.now(UTC) if body.done else None
    db.commit()
    return TaskOut.model_validate(task)


@router.delete("/{report_id}", status_code=204)
def delete_report(report_id: uuid.UUID, db: DB) -> None:
    db.delete(owned_report(report_id, db))
    db.commit()
