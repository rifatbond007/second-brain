"""Local text embeddings for pgvector. Groq has no embeddings endpoint, so a small
model (about 70 MB, downloaded once) runs on the CPU and no text leaves the server."""

import logging
import threading
import time

from ..config import get_settings

log = logging.getLogger(__name__)
MODEL = "BAAI/bge-small-en-v1.5"


RETRY_AFTER = 600  # seconds to wait after a failed download, which can take a minute
_lock = threading.Lock()
_loaded = None
_failed_at: float | None = None


def _model():
    """The model, or None if loading it failed recently."""
    global _loaded, _failed_at
    with _lock:
        if _loaded is None and (_failed_at is None or time.monotonic() - _failed_at > RETRY_AFTER):
            try:
                from fastembed import TextEmbedding  # slow import, only needed here

                _loaded = TextEmbedding(MODEL, cache_dir=get_settings().embedding_cache_dir)
            except Exception:
                _failed_at = time.monotonic()
                log.exception("Embedding model unavailable, continuing without it")
        return _loaded


def embed(texts: list[str]) -> list[list[float] | None]:
    """Embeddings improve ranking but aren't essential, so failures return None."""
    if not texts:
        return []
    if get_settings().embeddings_enabled and (model := _model()):
        try:
            return [vector.tolist() for vector in model.embed(texts)]
        except Exception:
            log.exception("Embedding failed, continuing without it")
    return [None] * len(texts)


def profile_text(profile: dict) -> str:
    roles = [e["title"] for e in profile["experience"]]
    skills = profile["technical_skills"]
    return f"{profile['headline']}. {profile['summary']} Skills: {', '.join(skills)}. Roles: {', '.join(roles)}."
