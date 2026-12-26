# CareerPilot AI

Analyses your CV, matches it with job descriptions and plans the skills to learn next,
using three AI agents coordinated by a LangGraph supervisor.

It is a single-user app with no login, so it only accepts requests from your own machine.
Don't expose it to a network: anyone who could open it could read your CV.

| Agent | Does | Settings in `backend/.env` |
| --- | --- | --- |
| CV Intelligence | Extracts a profile, scores the CV, writes an improved version | `CV_AGENT_*` |
| Job Matching | Extracts job requirements, compares them with your profile | `JOB_AGENT_*` |
| Skill Gap | Ranks missing skills, builds a learning roadmap | `SKILL_AGENT_*` |

Each agent has its own `API_KEY`, `MODEL` and `BASE_URL`.

## Setup

### Windows

pgvector has no simple Windows installer, so use a free online PostgreSQL database such as
[Neon](https://neon.com). Your CVs are then stored in that account. Redis isn't needed: without
it the app only loses its cache.

1. Install Python 3.13 and Node.js LTS, then reopen VS Code:

   ```bat
   winget install -e --id Python.Python.3.13
   winget install -e --id OpenJS.NodeJS.LTS
   ```

2. Create a Neon project and copy its connection string (`postgresql://...`).
3. In a VS Code **Command Prompt** terminal (not PowerShell), set up the backend:

   ```bat
   cd backend
   py -3.13 -m venv .venv
   .venv\Scripts\python -m pip install -r requirements.txt
   copy .env.example .env
   ```

4. In `backend\.env`, set `DATABASE_URL` to the connection string and add the three Groq keys.
5. Start the backend: `.venv\Scripts\python -m uvicorn app.main:app --port 8000`
6. In a second Command Prompt terminal: `cd frontend`, `npm install`, `npm run dev`.
   Then open http://localhost:3000. The app itself starts at `/dashboard`.

### Ubuntu

You need Python 3.12+, Node.js 20.9+, PostgreSQL with pgvector, and Redis.

1. Install the services (Ubuntu; match the pgvector package to your PostgreSQL version):

   ```bash
   sudo apt install python3-venv postgresql postgresql-18-pgvector redis-server
   sudo -u postgres psql -c "CREATE USER careerpilot PASSWORD 'careerpilot'"
   sudo -u postgres createdb -O careerpilot careerpilot
   sudo -u postgres psql careerpilot -c "CREATE EXTENSION vector"
   ```

2. Start the backend:

   ```bash
   cd backend
   python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
   cp .env.example .env      # then add your three Groq keys
   .venv/bin/uvicorn app.main:app --port 8000
   ```

   The first start downloads a small embedding model (about 70 MB). API docs: http://127.0.0.1:8000/docs

3. Start the frontend in a second terminal, then open http://localhost:3000:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## How it works

```text
Next.js -> FastAPI -> Supervisor -> CV agent | Job agent | Skill agent
                          |
             PostgreSQL + pgvector, Redis
```

- The supervisor (`backend/app/agents/supervisor.py`) checks what the shared state is missing
  and runs that agent. A retry resumes after the last agent that finished.
- After an upload is analysed, the CV agent writes an improved version as a second CV (Word). Code
  keeps every line and refuses wording that adds or drops numbers or names (`services/facts.py`). New reports use it.
- Agents judge evidence; code calculates the match score (`services/scoring.py`): required
  skills 55, preferred 15, experience 20, education 10, leaving out parts a job doesn't mention.
- Learning links come from a curated list (`services/catalogue.py`), never from a model.
- pgvector orders jobs you haven't matched yet by similarity to your CV, and finds learning
  resources when no name matches. Redis caches parsed job descriptions.
- The CV text goes to the CV agent's provider. The other agents get the extracted profile
  without your contact details.

## Rate limits

Groq applies limits per organization, so three keys from one account share the same limits.
For separate limits, create the keys in different organizations or give agents different models.

## Tests

The tests use a local fake Groq server. `TEST_DATABASE_URL` must be a disposable database with
pgvector available, because its CVs and jobs are deleted.

```bash
cd backend
.venv/bin/pip install -r requirements-dev.txt
TEST_DATABASE_URL=postgresql+psycopg://USER:PASSWORD@localhost/careerpilot_test .venv/bin/python -m pytest
```

Tables are created at startup. If you later add a column in `models.py`, add it to `init_db` in
`db.py` too, because existing tables aren't changed otherwise.
