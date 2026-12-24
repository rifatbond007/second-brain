import uuid

from fastapi import APIRouter, BackgroundTasks, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import load_only

from ..db import DB
from ..models import CV, Job, Report
from ..schemas import JobIn, JobOut, JobSummary
from ..services.runner import embed_job

router = APIRouter(prefix="/jobs", tags=["job matching"])


def owned_job(job_id: uuid.UUID, db: DB) -> Job:
    job = db.get(Job, job_id)
    if job is None:
        raise HTTPException(404, "Job not found.")
    return job


@router.post("", status_code=201)
def create_job(body: JobIn, db: DB, background: BackgroundTasks) -> JobOut:
    job = Job(**body.model_dump())
    db.add(job)
    db.commit()
    db.refresh(job)
    background.add_task(embed_job, job.id)
    return JobOut.model_validate(job)


@router.get("")
def list_jobs(db: DB) -> list[JobSummary]:
    """Jobs ranked for the latest CV: current scores first, then scores from an older CV,
    then unmatched jobs by similarity."""
    cv = db.execute(
        select(CV.id, CV.embedding).where(CV.status == "done").order_by(CV.created_at.desc()).limit(1)
    ).first()
    columns = [Job]
    if cv and cv.embedding is not None:
        columns.append(Job.embedding.cosine_distance(cv.embedding))
    rows = db.execute(select(*columns).options(load_only(Job.title, Job.company, Job.created_at))).all()

    latest, scored = {}, {}
    reports = select(Report.id, Report.job_id, Report.cv_id, Report.score, Report.status)
    for report in db.execute(reports.where(Report.job_id.is_not(None)).order_by(Report.created_at)):
        latest[report.job_id] = report
        if report.score is not None:
            scored[report.job_id] = report

    result = []
    for job, *distance in rows:
        item = JobSummary.model_validate(job)
        if report := scored.get(job.id) or latest.get(job.id):
            item.score, item.report_id = report.score, report.id
            item.report_status = latest[job.id].status
            item.outdated = report.score is not None and cv is not None and report.cv_id != cv.id
        if distance and distance[0] is not None:
            item.similarity = round(1 - distance[0], 3)
        result.append(item)
    result.sort(
        key=lambda j: (j.score is not None, not j.outdated, j.score or 0, j.similarity or 0), reverse=True
    )
    return result


@router.get("/{job_id}")
def get_job(job_id: uuid.UUID, db: DB) -> JobOut:
    return JobOut.model_validate(owned_job(job_id, db))


@router.delete("/{job_id}", status_code=204)
def delete_job(job_id: uuid.UUID, db: DB) -> None:
    db.delete(owned_job(job_id, db))
    db.commit()
