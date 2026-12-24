import logging
from contextlib import asynccontextmanager
from urllib.parse import urlsplit

from fastapi import FastAPI, Request
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import JSONResponse

from .config import get_settings
from .db import SessionLocal, init_db
from .routers import cvs, dashboard, jobs, reports
from .services.resources import sync_catalogue
from .services.runner import fail_interrupted_runs

logging.basicConfig(level=logging.INFO)
log = logging.getLogger(__name__)


def _prepare() -> None:
    init_db()
    fail_interrupted_runs()
    with SessionLocal() as db:
        sync_catalogue(db)
    for name in ("cv", "job", "skill"):
        if not get_settings().agent(name).api_key:
            log.warning("%s_AGENT_API_KEY is not set; that agent will not run", name.upper())


@asynccontextmanager
async def lifespan(app: FastAPI):
    await run_in_threadpool(_prepare)
    yield


app = FastAPI(title="CareerPilot AI", version="1.0.0", lifespan=lifespan)


@app.middleware("http")
async def local_requests_only(request: Request, call_next):
    """There is no login, so keep other websites from using the API through the browser.
    Next.js proxies requests, which is why the forwarded host is checked as well."""
    headers = request.headers
    hosts = [f"//{headers[h]}" for h in ("host", "x-forwarded-host") if h in headers]
    if "origin" in headers:
        hosts.append(headers["origin"])
    if any(urlsplit(h).hostname not in get_settings().allowed_hosts for h in hosts):
        return JSONResponse({"detail": "This host is not in ALLOWED_HOSTS."}, 403)
    return await call_next(request)


for module in (cvs, jobs, reports, dashboard):
    app.include_router(module.router, prefix="/api")


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok"}
