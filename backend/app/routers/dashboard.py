from collections import defaultdict

from fastapi import APIRouter
from sqlalchemy import select
from sqlalchemy.orm import defer

from ..db import DB
from ..models import CV, Report
from ..schemas import CVSummary
from .cvs import SUMMARY_ONLY
from .reports import SUMMARY_LOADS, summarize

router = APIRouter(tags=["dashboard"])
PRIORITY_RANK = {"high": 3, "medium": 2, "low": 1}


def _newest_per_role(reports: list[Report]) -> list[Report]:
    """Re-running a job shouldn't count twice. Expects the newest report first."""
    newest: dict = {}
    for report in reports:
        newest.setdefault(report.job_id or report.target_role.lower(), report)
    return list(newest.values())


@router.get("/dashboard")
def dashboard(db: DB) -> dict:
    cvs = list(db.scalars(select(CV).options(*SUMMARY_ONLY).order_by(CV.created_at.desc())))
    analysed = [cv for cv in cvs if cv.status == "done"]
    latest = analysed[0] if analysed else None
    reports = list(
        db.scalars(
            select(Report)
            .options(*SUMMARY_LOADS, defer(Report.match))
            .order_by(Report.created_at.desc())
        )
    )

    # Chosen separately, so a re-run that is unfinished or failed doesn't hide older results.
    scored = _newest_per_role([r for r in reports if r.score is not None])
    planned = _newest_per_role([r for r in reports if r.gap])
    # Scores from an older CV say nothing about the latest one.
    current = [r for r in scored if latest and r.cv_id == latest.id]
    scores = [r.score for r in current]

    gaps: dict[str, dict] = defaultdict(lambda: {"count": 0, "priority": "low"})
    for report in planned:
        for gap in report.gap["gaps"]:
            entry = gaps[gap["skill"].casefold()]
            entry.setdefault("skill", gap["skill"])
            entry["count"] += 1
            entry["priority"] = max(entry["priority"], gap["priority"], key=PRIORITY_RANK.__getitem__)
    top_gaps = sorted(gaps.values(), key=lambda g: (-g["count"], -PRIORITY_RANK[g["priority"]]))

    return {
        "newest_cv": CVSummary.model_validate(cvs[0]) if cvs else None,
        "latest_cv": CVSummary.model_validate(latest) if latest else None,
        "previous_quality_score": analysed[1].quality_score if len(analysed) > 1 else None,
        "top_recommendations": latest.evaluation["recommendations"][:3] if latest else [],
        "jobs_matched": len(scores),
        "jobs_outdated": len(scored) - len(scores),
        "average_match": round(sum(scores) / len(scores)) if scores else None,
        "best_matches": [summarize(r) for r in sorted(current, key=lambda r: -r.score)[:5]],
        "top_gaps": top_gaps[:6],
        "gap_reports": len(planned),
        "tasks_total": sum(len(r.tasks) for r in planned),
        "tasks_done": sum(t.done for r in planned for t in r.tasks),
        "recent_reports": [summarize(r) for r in reports[:5]],
    }
