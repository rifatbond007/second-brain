import { Icon, type IconName } from "./icons";
import { Ring } from "./ui";

const MENU: [IconName, string][] = [["dashboard", "Dashboard"], ["file", "CV"], ["briefcase", "Jobs"], ["report", "Reports"]];
const MATCHES = [
  { role: "Backend developer", score: 81, color: "bg-[#fdf1c9]" },
  { role: "Python developer", score: 74, color: "bg-[#d5f5e3]" },
  { role: "Data analyst", score: 62, color: "bg-[#ebe7fd]" },
  { role: "DevOps engineer", score: 48, color: "bg-[#fde3e8]" },
];
const REPORTS = [
  { role: "Backend developer", missing: "Docker", tasks: "4 of 6", status: "Matched", tone: "bg-good-tint text-good" },
  { role: "Python developer", missing: "Django, Redis", tasks: "2 of 5", status: "Matched", tone: "bg-good-tint text-good" },
  { role: "Data analyst", missing: "Power BI, statistics", tasks: "0 of 7", status: "Skill plan", tone: "bg-tint text-ink" },
  { role: "DevOps engineer", missing: "Kubernetes, Terraform", tasks: "", status: "Working…", tone: "bg-warn-tint text-warn" },
];

/** A picture of the app with example data, for the landing page. */
export function AppPreview() {
  return (
    <div role="img" aria-label="Preview of the dashboard with example data: job matches with scores, and reports with missing skills." className="overflow-hidden rounded-2xl border border-line bg-sheet text-sm shadow-[0_24px_60px_-30px_rgb(0_0_0/0.25)]">
      <div aria-hidden="true" className="flex">
        <div className="hidden w-48 shrink-0 border-r border-line p-3 md:block">
          <p className="flex items-center gap-2 px-2 py-2 font-semibold">
            <span className="grid size-5 place-items-center rounded-md bg-ink"><svg viewBox="0 0 24 24" className="size-3 fill-white"><path d="M12 2 21 21 12 16.5 3 21Z" /></svg></span>
            CareerPilot
          </p>
          <ul className="mt-3 space-y-1">
            {MENU.map(([icon, label], i) => (
              <li key={label} className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 ${i === 0 ? "bg-tint font-medium" : "text-muted"}`}><Icon name={icon} className="size-4" />{label}</li>
            ))}
          </ul>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-4 border-b border-line px-4 py-3 sm:px-5">
            <span className="font-medium">Dashboard</span>
            <span className="rounded-full bg-tint px-3 py-1 text-xs text-muted">Example data</span>
          </div>
          <div className="p-4 sm:p-5">
            <p className="font-medium">Best matches</p>
            <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {MATCHES.map((m, i) => (
                <div key={m.role} style={{ animationDelay: `${0.35 + i * 0.08}s` }} className="animate-rise rounded-xl border border-line p-1.5">
                  <div className={`flex min-h-24 flex-col justify-between gap-2 rounded-lg p-2.5 sm:flex-row ${m.color}`}><span className="font-medium">{m.role}</span><Ring value={m.score} className="size-11 text-xs" /></div>
                </div>
              ))}
            </div>
            <p className="mt-6 font-medium">Recent reports</p>
            <div className="mt-3 rounded-xl border border-line">
              {REPORTS.map((r) => (
                <div key={r.role} className="grid grid-cols-[1fr_auto] items-center gap-4 border-b border-line px-4 py-3 last:border-0 lg:grid-cols-[1.2fr_1.2fr_0.8fr_6rem]">
                  <span className="font-medium">{r.role}</span>
                  <span className="hidden text-muted lg:block">Missing: {r.missing}</span>
                  <span className="hidden text-muted lg:block">{r.tasks && `${r.tasks} tasks done`}</span>
                  <span className={`justify-self-end rounded-full px-2.5 py-0.5 text-xs font-medium ${r.tone}`}>{r.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
