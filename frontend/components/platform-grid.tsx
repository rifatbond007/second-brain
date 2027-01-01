import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, type IconName } from "./icons";

function Window({ title, aside, children }: { title: string; aside?: string; children: ReactNode }) {
  return (
    <div aria-hidden="true" className="rounded-2xl border border-line bg-sheet p-4 text-sm shadow-xs">
      <p className="flex justify-between gap-4 border-b border-line pb-3"><span className="font-medium">{title}</span>{aside && <span className="text-muted">{aside}</span>}</p>
      <div className="pt-3">{children}</div>
    </div>
  );
}

function Terminal({ title, lines }: { title: string; lines: string[] }) {
  return (
    <Window title={title}>
      <div className="space-y-1.5 overflow-hidden font-mono text-[0.8125rem] whitespace-nowrap">
        {lines.map((line) => <p key={line} className={`truncate ${line.startsWith("✓") ? "text-good" : line.startsWith("$") || line.startsWith(">") ? "" : "text-muted"}`}>{line}</p>)}
      </div>
    </Window>
  );
}

const MATCHES = [["Backend Developer", 81, "bg-[#fef3c7]"], ["Python Developer", 74, "bg-[#d1fae5]"], ["Data Analyst", 62, "bg-[#ede9fe]"]] as const;

const PLATFORMS: { icon: IconName; name: string; title: string; text: string; href: string; link: string; picture: ReactNode }[] = [
  {
    icon: "dashboard", name: "web", title: "Use it in your browser.", text: "CVs, jobs, reports and roadmaps in one place, at an address only your computer can open.", href: "/dashboard", link: "Open dashboard",
    picture: (
      <Window title="CareerPilot" aside="3 matches">
        <div className="grid grid-cols-3 gap-2">
          {MATCHES.map(([role, score, color]) => <p key={role} className={`min-w-0 rounded-lg p-2.5 ${color}`}><span className="block truncate text-xs text-ink/70">{role}</span><span className="font-medium">{score}% match</span></p>)}
        </div>
        <p className="mt-3 flex justify-between border-t border-line pt-3"><span>Write a Dockerfile</span><span className="text-good">Done</span></p>
        <p className="mt-1.5 flex justify-between"><span>Run the API with Compose</span><span className="text-muted">To do</span></p>
      </Window>
    ),
  },
  {
    icon: "code", name: "api", title: "Call it from a script.", text: "Every action in the app is also an API call. Upload a CV, match a job and read the report as JSON.", href: "/developers", link: "See the API",
    picture: <Terminal title="REST API" lines={["$ curl -F file=@cv.pdf localhost:8000/api/cvs", "→ 202, status: running", "$ curl localhost:8000/api/cvs/1", "✓ status: done"]} />,
  },
  {
    icon: "briefcase", name: "ubuntu", title: "Run it on Ubuntu.", text: "The backend, the website and your database all live on the same machine.", href: "/docs/install#ubuntu", link: "Install on Ubuntu",
    picture: <Terminal title="Ubuntu" lines={["$ .venv/bin/uvicorn app.main:app --port 8000", "✓ backend on port 8000", "$ npm run dev", "✓ open localhost:3000"]} />,
  },
  {
    icon: "file", name: "windows", title: "Or on Windows.", text: "No WSL and no Redis. It uses a free online PostgreSQL database instead of a local one.", href: "/docs/install#windows", link: "Install on Windows",
    picture: <Terminal title="Command Prompt" lines={["> winget install -e --id Python.Python.3.13", "> copy .env.example .env", "> npm run dev", "✓ open localhost:3000"]} />,
  },
];

/** The ways to use CareerPilot, in a grid split by thin lines. */
export function PlatformGrid() {
  return (
    <div className="grid border-t border-line md:grid-cols-2">
      {PLATFORMS.map((p) => (
        <div key={p.name} className="flex min-w-0 flex-col border-line py-10 max-md:not-first:border-t md:p-10 md:odd:border-r md:odd:pl-0 md:even:pr-0 md:nth-[n+3]:border-t">
          <p className="flex items-center gap-2 font-mono text-sm text-muted"><Icon name={p.icon} className="size-4" />{p.name}</p>
          <h3 className="mt-3 text-[1.75rem] leading-tight tracking-[-0.02em]">{p.title}</h3>
          <p className="mt-2 mb-7 text-muted">{p.text}</p>
          <div className="reveal">{p.picture}</div>
          <Link href={p.href} className="group mt-7 inline-flex items-center gap-2 self-start border-b border-ink pb-1 font-medium">
            {p.link}<Icon name="next" className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      ))}
    </div>
  );
}
