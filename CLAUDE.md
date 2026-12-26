# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

CareerPilot AI analyses a CV, matches it with job descriptions and plans the skills to learn next. It is a single-user, local-only app with **no login**: FastAPI backend, Next.js frontend, PostgreSQL + pgvector, optional Redis, and Groq (or any OpenAI-compatible provider) for the models.

## Commands

Backend, from `backend/` (Python 3.12+, settings in `backend/.env`, copied from `.env.example`):

```bash
.venv/bin/pip install -r requirements-dev.txt      # includes requirements.txt; pytest is only in the dev file
.venv/bin/uvicorn app.main:app --port 8000         # API docs at http://127.0.0.1:8000/docs

export TEST_DATABASE_URL=postgresql+psycopg://USER:PASSWORD@localhost/careerpilot_test
.venv/bin/python -m pytest
.venv/bin/python -m pytest tests/test_api.py::test_full_report
```

`TEST_DATABASE_URL` is required and must be a disposable database: the tests delete its CVs and jobs. Never point it at the `DATABASE_URL` from `.env`.

Frontend, from `frontend/`:

```bash
npm run dev            # http://localhost:3000; the app itself starts at /dashboard
npm run build
npm run lint
npx tsc --noEmit       # type-check; there are no frontend tests
```

To run the app without real API keys, start the fake provider with `.venv/bin/uvicorn tests.fake_groq:app --port 9999` and set the three `*_AGENT_BASE_URL` values to `http://127.0.0.1:9999`, with any non-empty `*_AGENT_API_KEY`.

## Backend architecture

**Request flow.** Routers save a row with `status="running"`, return 202 and hand the work to a FastAPI background task in `services/runner.py`. The frontend polls until the status is `done` or `failed`. Work lives in the process, so `fail_interrupted_runs()` marks leftover `running` rows as failed at startup; this assumes one backend process.

**Supervisor** (`agents/supervisor.py`). A LangGraph loop in which `next_agent()` chooses the next agent (`rewrite`, `cv`, `job`, `skill`) only from what `CareerState` is missing. The runner saves each agent's output as it arrives and rebuilds the state from the database on retry, so a retry resumes after the last agent that finished. A new agent output therefore needs a check in `next_agent()`, saving in the runner and reloading in `_run_cv` or `_run_report`.

**Improved CVs.** When an upload is analysed, the runner adds a second `CV` row (`parent_id` set) in the same commit and runs it: rewrite, build a DOCX, analyse again. It is an ordinary CV, so "newest finished CV" picks it for matching. Code owns the structure: `read_lines()` in `services/cv_document.py` keeps every line in order, the model only suggests a new wording per line number, and `is_faithful()` in `services/facts.py` rejects it if numbers, names or strength of claim differ from that same line. Earlier designs that let the model return whole sections lost and invented content on real CVs, so don't go back to that. Its `created_at` is one microsecond after the original's, so lineage order survives later uploads.

**Agents** (`agents/*_agent.py`) all call `run_agent()` in `llm.py`, which handles each agent's own key, model and base URL, structured output and error translation. `AgentError` messages are shown to the user; any other exception becomes a generic message.

Rules that hold across files:

- Models in `agents/schemas.py` become strict JSON schemas: every field is required, with no defaults and no bounds. Clamp ranges in code after parsing. The fake Groq server rejects schemas that break this.
- Models judge evidence and code does the arithmetic. Scores come from `services/scoring.py`, never from a model.
- Learning links come only from `services/catalogue.py`, never from a model. Its rows are synced to the database at startup.
- Only the CV agent sees contact details. The others get `candidate_view()`, and a test checks this.
- CV and job text is untrusted. Prompts wrap or label it as data and tell the model to ignore instructions in it.
- Don't hold a database connection while an agent runs. That is why the runner commits before calling the supervisor and why `DB` uses `scope="function"`.
- Retry endpoints claim the row with one conditional `UPDATE ... WHERE status = 'failed'`, so two clicks can't start two runs.
- Redis and embeddings are optional: `cache.py` and `services/embeddings.py` log failures and continue, so callers must handle `None`.
- The middleware in `main.py` checks Host, X-Forwarded-Host and Origin against `ALLOWED_HOSTS`. It stands in for the missing login, so don't loosen it.

**Database.** Tables are made by `create_all` at startup and there is no migration tool. Columns added to an existing table also need an `ADD COLUMN IF NOT EXISTS` in `init_db()`. Agent results are stored as JSONB (`profile`, `evaluation`, `requirements`, `match`, `gap`), so older rows keep their old shape. List queries defer the large columns.

**Tests** run the real app against the fake Groq server in `tests/fake_groq.py`, which records calls in `calls` and forces a one-time error through `fail_next[schema_name] = status`. A new agent schema needs a canned answer in `ANSWERS`. Embeddings are off in tests.

## Frontend architecture

This is Next.js 16 with React 19 and Tailwind 4. Follow `frontend/AGENTS.md`: this Next.js version differs from older ones, so read the relevant guide in `frontend/node_modules/next/dist/docs/` before writing Next.js code. `next dev` maintains the marked blocks in that file.

- `app/(app)/` is the product (dashboard, CVs, jobs, reports). Its pages are client components that load data with `useApi` (with an optional polling condition) and run actions with `useAction`, both from `lib/api.ts`. Toasts and confirmation dialogs come from `useFeedback()`, which only works inside this group.
- `app/(site)/` is the public website: landing page, docs, blog, pricing and policies. Its content lives partly in `lib/` (`site.ts` for navigation and prices, `posts.tsx`, `endpoints.ts`, `snippets.ts`).
- The browser calls only `/api/*` on Next.js, which `next.config.ts` rewrites to the backend (`BACKEND_URL`, default `http://127.0.0.1:8000`).
- Colours and animations are tokens in the `@theme` block of `app/globals.css`; there is no Tailwind config file. Shared building blocks are in `components/ui.tsx` (product) and `components/site.tsx` (website). Status is shown with an icon and a word, never colour alone.

## Keep in step

Nothing generates or checks these copies, so change them together:

- **API shapes:** `backend/app/schemas.py`, the JSON the agents and `routers/dashboard.py` return, and `frontend/lib/types.ts`.
- **Routes:** `backend/app/routers/` and `frontend/lib/endpoints.ts` (the published API reference), plus `lib/snippets.ts` if the main flow changes.
- **Score weights and ATS checks:** `services/scoring.py`, `docs/agents/page.tsx`, `components/pipeline.tsx`, `lib/posts.tsx` and the README.
- **Limits** (5 MB uploads, 12,000-character job descriptions): `config.py`, `schemas.py` and the error text in `routers/cvs.py`; `components/cv-upload.tsx`, `app/(app)/jobs/page.tsx` and the website text.
- **What is AI and where data goes:** the `ai-disclosure` and `privacy` pages.
