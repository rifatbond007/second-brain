import uuid
from datetime import datetime
from typing import Annotated, Any

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

Text = StringConstraints(strip_whitespace=True)
Short = Annotated[str, Text, Field(max_length=120)]


class Output(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class CVSummary(Output):
    id: uuid.UUID
    filename: str
    status: str
    error: str | None
    quality_score: int | None
    ats_score: int | None
    created_at: datetime
    parent_id: uuid.UUID | None  # the original, if this is an improved version


class CVOut(CVSummary):
    layout: dict[str, Any]
    profile: dict[str, Any] | None
    evaluation: dict[str, Any] | None
    changes: list[dict[str, Any]] | None
    improved: CVSummary | None


class JobIn(BaseModel):
    title: Annotated[str, Text, Field(max_length=200)] = ""
    company: Annotated[str, Text, Field(max_length=200)] = ""
    description: Annotated[str, Text, Field(min_length=100, max_length=12_000)]


class JobSummary(Output):
    id: uuid.UUID
    title: str
    company: str
    created_at: datetime
    # Latest finished match for this job, if any.
    score: int | None = None
    report_id: uuid.UUID | None = None
    report_status: str | None = None
    outdated: bool = False  # the score came from an older CV
    # Quick embedding similarity (0-1) with the latest CV, used to order unanalysed jobs.
    similarity: float | None = None


class JobOut(Output):
    id: uuid.UUID
    title: str
    company: str
    description: str
    created_at: datetime


class ReportIn(BaseModel):
    """Give job_id for a job match plus skill gap, or target_role for a skill gap only."""

    job_id: uuid.UUID | None = None
    target_role: Short = ""
    weekly_hours: int = Field(default=8, ge=1, le=60)
    cv_id: uuid.UUID | None = None


class ReportSummary(Output):
    id: uuid.UUID
    job_id: uuid.UUID | None
    cv_id: uuid.UUID
    target_role: str
    status: str
    current_agent: str | None
    error: str | None
    score: int | None
    created_at: datetime
    company: str = ""
    tasks_total: int = 0
    tasks_done: int = 0


class TaskOut(Output):
    id: uuid.UUID
    phase: int
    skill: str
    title: str
    hours: int
    done: bool
    done_at: datetime | None


class ReportOut(ReportSummary):
    weekly_hours: int
    cv_filename: str
    match: dict[str, Any] | None
    gap: dict[str, Any] | None
    tasks: list[TaskOut]


class TaskIn(BaseModel):
    done: bool
