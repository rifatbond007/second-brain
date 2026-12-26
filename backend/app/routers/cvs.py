import uuid
from urllib.parse import quote

from fastapi import APIRouter, BackgroundTasks, HTTPException, Response, UploadFile
from sqlalchemy import select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import defer

from ..config import get_settings
from ..db import DB
from ..models import CV
from ..schemas import CVOut, CVSummary
from ..services.documents import DocumentError, detect_type, extract
from ..services.runner import improved_version, run_cv

router = APIRouter(prefix="/cvs", tags=["cv intelligence"])
# Lists don't need the full analysis of every CV.
SUMMARY_ONLY = (defer(CV.profile), defer(CV.evaluation), defer(CV.layout), defer(CV.changes))


def owned_cv(cv_id: uuid.UUID, db: DB) -> CV:
    cv = db.get(CV, cv_id)
    if cv is None:
        raise HTTPException(404, "CV not found.")
    return cv


@router.post("", status_code=202)
def upload_cv(file: UploadFile, db: DB, background: BackgroundTasks) -> CVSummary:
    settings = get_settings()
    data = file.file.read(settings.max_upload_bytes + 1)
    if len(data) > settings.max_upload_bytes:
        raise HTTPException(413, "This file is larger than 5 MB.")
    try:
        content_type = detect_type(data)
        text, layout = extract(data, content_type, settings.max_document_chars)
    except DocumentError as exc:
        raise HTTPException(422, str(exc)) from exc
    cv = CV(
        filename=(file.filename or "cv")[-255:],
        content_type=content_type,
        content=data,
        text=text,
        layout=layout,
    )
    db.add(cv)
    db.commit()
    db.refresh(cv)
    background.add_task(run_cv, cv.id)
    return CVSummary.model_validate(cv)


@router.get("")
def list_cvs(db: DB) -> list[CVSummary]:
    query = select(CV).options(*SUMMARY_ONLY).order_by(CV.created_at.desc())
    return [CVSummary.model_validate(cv) for cv in db.scalars(query)]


@router.get("/{cv_id}")
def get_cv(cv_id: uuid.UUID, db: DB) -> CVOut:
    return CVOut.model_validate(owned_cv(cv_id, db))


@router.get("/{cv_id}/file")
def download_cv(cv_id: uuid.UUID, db: DB) -> Response:
    cv = owned_cv(cv_id, db)
    if not cv.content:
        raise HTTPException(409, "This version hasn't been written yet.")
    return Response(
        cv.content,
        media_type=cv.content_type,
        headers={
            "Content-Disposition": f"attachment; filename*=UTF-8''{quote(cv.filename)}",
            "X-Content-Type-Options": "nosniff",
        },
    )


@router.post("/{cv_id}/retry", status_code=202)
def retry_cv(cv_id: uuid.UUID, db: DB, background: BackgroundTasks) -> CVSummary:
    cv = owned_cv(cv_id, db)
    # One conditional UPDATE, so two quick clicks can't start two runs.
    claim = update(CV).where(CV.id == cv_id, CV.status == "failed").values(status="running", error=None)
    if db.execute(claim).rowcount == 0:
        raise HTTPException(409, "Only failed analyses can be retried.")
    db.commit()
    db.refresh(cv)
    background.add_task(run_cv, cv.id)
    return CVSummary.model_validate(cv)


@router.post("/{cv_id}/improve", status_code=202)
def improve_cv(cv_id: uuid.UUID, db: DB, background: BackgroundTasks) -> CVSummary:
    """For CVs without an improved version. New uploads get one on their own."""
    cv = owned_cv(cv_id, db)
    if cv.parent_id:
        raise HTTPException(409, "This is already an improved version.")
    if cv.status != "done":
        raise HTTPException(409, "Let the analysis of this CV finish first.")
    if cv.layout.get("truncated"):
        raise HTTPException(409, "This CV is too long to rewrite in full. Shorten it and upload it again.")
    version = improved_version(cv)
    db.add(version)
    try:
        db.commit()
    except IntegrityError as exc:  # parent_id is unique, which also stops double clicks
        raise HTTPException(409, "This CV already has an improved version.") from exc
    db.refresh(version)
    background.add_task(run_cv, version.id)
    return CVSummary.model_validate(version)


@router.delete("/{cv_id}", status_code=204)
def delete_cv(cv_id: uuid.UUID, db: DB) -> None:
    """Also deletes its improved version and the reports based on either, since they contain
    data taken from it."""
    db.delete(owned_cv(cv_id, db))
    db.commit()
