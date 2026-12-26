import type { Metadata } from "next";
import { Code } from "@/components/code";
import { Prose } from "@/components/site";
import { PageTitle } from "@/components/ui";
import { REPO } from "@/lib/site";

export const metadata: Metadata = { title: "Install" };

const CLONE = `git clone ${REPO} careerpilot-ai\ncd careerpilot-ai`;

export default function Install() {
  return (
    <>
      <PageTitle title="Install">You need a Groq API key and an internet connection for the downloads.</PageTitle>
      <Prose>
        <p>Create a key at <a href="https://console.groq.com/keys">console.groq.com/keys</a>. Each agent has its own setting, but the same key works for all three.</p>

        <h2 id="ubuntu">Ubuntu</h2>
        <h3>1. Install the services</h3>
        <p>Change <code>18</code> if you have another PostgreSQL version.</p>
        <Code files={{ Terminal: `sudo apt install git nodejs npm python3-venv postgresql postgresql-18-pgvector redis-server
sudo -u postgres psql -c "CREATE USER careerpilot PASSWORD 'careerpilot'"
sudo -u postgres createdb -O careerpilot careerpilot
sudo -u postgres psql careerpilot -c "CREATE EXTENSION vector"` }} />
        <h3>2. Get the code and set up the backend</h3>
        <Code files={{ Terminal: `${CLONE}/backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
cp .env.example .env` }} />
        <p>Open <code>backend/.env</code> and fill in the three <code>_AGENT_API_KEY</code> lines.</p>
        <h3>3. Start the backend</h3>
        <Code files={{ Terminal: ".venv/bin/uvicorn app.main:app --port 8000" }} />
        <p>The first start downloads a small text model of about 70 MB.</p>
        <h3>4. Start the frontend in a second terminal</h3>
        <Code files={{ Terminal: "cd careerpilot-ai/frontend\nnpm install\nnpm run dev" }} />
        <p>Open <a href="http://localhost:3000">localhost:3000</a>.</p>

        <h2 id="windows">Windows</h2>
        <p>Windows needs no WSL and no Redis. It uses a free online database from <a href="https://neon.com">Neon</a>, so your CVs are stored in your Neon account.</p>
        <h3>1. Install the tools</h3>
        <Code files={{ "Command Prompt": `winget install -e --id Git.Git
winget install -e --id Python.Python.3.13
winget install -e --id OpenJS.NodeJS.LTS` }} />
        <p>Close and reopen the Command Prompt afterwards. PowerShell may block <code>npm</code>.</p>
        <h3>2. Get the code and set up the backend</h3>
        <Code files={{ "Command Prompt": `${CLONE}\\backend
py -3.13 -m venv .venv
.venv\\Scripts\\python -m pip install -r requirements.txt
copy .env.example .env` }} />
        <p>Create a Neon project and copy its connection link. In <code>backend\.env</code>, paste it after <code>DATABASE_URL=</code> and fill in the three keys.</p>
        <h3>3. Start the backend</h3>
        <Code files={{ "Command Prompt": ".venv\\Scripts\\python -m uvicorn app.main:app --port 8000" }} />
        <p>You can ignore the message <code>Redis unavailable</code>.</p>
        <h3>4. Start the frontend in a second Command Prompt</h3>
        <Code files={{ "Command Prompt": "cd careerpilot-ai\\frontend\nnpm install\nnpm run dev" }} />
        <p>Open <a href="http://localhost:3000">localhost:3000</a>.</p>
      </Prose>
    </>
  );
}
