"""Finds learning resources for a skill gap with pgvector, or by keyword without it."""

import re

from sqlalchemy import select
from sqlalchemy.orm import Session

from ..models import LearningResource
from .catalogue import RESOURCES
from .embeddings import embed

MAX_DISTANCE = 0.32  # tuned on the catalogue: beyond this, results stop being about the skill


def sync_catalogue(db: Session) -> None:
    """Store new or changed catalogue rows, and embed any row still missing a vector."""
    existing = {r.url: r for r in db.scalars(select(LearningResource))}
    current = {url for _, _, url, _ in RESOURCES}
    for url, row in existing.items():
        if url not in current:
            db.delete(row)
    pending = []
    for title, provider, url, topics in RESOURCES:
        row = existing.get(url)
        changed = row is None or (row.title, row.topics) != (title, topics)
        if row is None:
            row = LearningResource(url=url)
            db.add(row)
        row.title, row.provider, row.topics = title, provider, topics
        if changed or row.embedding is None:
            pending.append(row)
    for row, vector in zip(pending, embed([f"{r.title}: {r.topics}" for r in pending]), strict=True):
        row.embedding = vector
    db.commit()


def _words(text: str) -> set[str]:
    return set(re.findall(r"[a-z0-9+#]+(?:\.[a-z]+)?", text.lower())) - {"and", "in", "with", "of", "the"}


def find_resources(db: Session, skills: list[str], per_skill: int = 2) -> dict[str, list[dict]]:
    rows = list(db.scalars(select(LearningResource)))
    found = {}
    for skill, vector in zip(skills, embed(skills), strict=True):
        wanted = _words(skill)
        # An exact word match beats similarity: "Go" and "Django" are close as vectors.
        overlap = {r.url: len(wanted & _words(f"{r.title} {r.topics}")) / max(1, len(wanted)) for r in rows}
        picks = sorted((r for r in rows if overlap[r.url] > 0.5), key=lambda r: -overlap[r.url])
        if vector is not None and not picks:
            distance = LearningResource.embedding.cosine_distance(vector)
            query = select(LearningResource).where(distance < MAX_DISTANCE)
            picks = list(db.scalars(query.order_by(distance).limit(per_skill)))
        found[skill] = [{"title": r.title, "provider": r.provider, "url": r.url} for r in picks[:per_skill]]
    return found
