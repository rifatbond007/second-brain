import { Outfit } from "next/font/google";
import { Icon, type IconName } from "./icons";

const outfit = Outfit({ subsets: ["latin"] });

const GREEN = "bg-[#15362b]";
const LINE = "border-[#e5e7eb]";
const SOFT = "text-[#6b7280]";

const MENU: [IconName, string, number?][] = [["dashboard", "Dashboard"], ["file", "CV"], ["briefcase", "Jobs", 12], ["report", "Reports", 5]];
const MORE: [IconName, string][] = [["route", "How it works"], ["code", "Docs"]];

const COMPANIES = {
  northlight: { name: "Northlight Labs", letter: "N", tile: "bg-[#dc2f3f] text-white" },
  fernway: { name: "Fernway", letter: "F", tile: "bg-[#5b3df5] text-white" },
  kitebox: { name: "Kitebox", letter: "K", tile: "bg-black text-white" },
  tidewell: { name: "Tidewell", letter: "T", tile: "bg-[#1d4ed8] text-white" },
  oakline: { name: "Oakline", letter: "O", tile: "bg-[#43e55e] text-black" },
};
type Company = keyof typeof COMPANIES;

const MATCHES: { company: Company; role: string; score: number; color: string }[] = [
  { company: "northlight", role: "Backend Developer", score: 81, color: "bg-[#fef3c7]" },
  { company: "fernway", role: "Python Developer", score: 74, color: "bg-[#d1fae5]" },
  { company: "kitebox", role: "Data Analyst", score: 62, color: "bg-[#ede9fe]" },
  { company: "oakline", role: "DevOps Engineer", score: 48, color: "bg-[#ffe4e1]" },
];

const STATUS = {
  done: { label: "Done", pill: "bg-[#ecfdf5] text-[#065f46]", dot: "bg-[#10b981]" },
  running: { label: "Matching", pill: "bg-[#eff6ff] text-[#1e40af]", dot: "bg-[#3b82f6]" },
  failed: { label: "Failed", pill: "bg-[#fef2f2] text-[#991b1b]", dot: "bg-[#ef4444]" },
  planning: { label: "Planning", pill: "bg-[#fffbeb] text-[#92400e]", dot: "bg-[#d97706]" },
};
const REPORTS: { company: Company; role: string; match?: number; tasks?: string; status: keyof typeof STATUS; when: string; live?: boolean }[] = [
  { company: "northlight", role: "Backend Developer", match: 81, tasks: "4 of 6", status: "done", when: "2 days ago" },
  { company: "fernway", role: "Python Developer", match: 74, tasks: "2 of 5", status: "done", when: "2 days ago" },
  { company: "tidewell", role: "Junior Software Engineer", status: "running", when: "Comparing you with the job…", live: true },
  { company: "kitebox", role: "Data Analyst", match: 62, status: "failed", when: "1 day ago" },
  { company: "oakline", role: "DevOps Engineer", match: 48, status: "planning", when: "Just now" },
];

const COLUMNS = "grid grid-cols-[minmax(0,2.4fr)_minmax(0,1fr)_minmax(0,1.27fr)_minmax(0,1.4fr)_minmax(0,1.4fr)] items-center px-[15px]";

function Tile({ company, className }: { company: Company; className: string }) {
  const { letter, tile } = COMPANIES[company];
  return <span className={`grid shrink-0 place-items-center font-semibold ${tile} ${className}`}>{letter}</span>;
}

function MatchRing({ value }: { value: number }) {
  return (
    <span className="relative grid size-9 shrink-0 place-items-center text-[10.5px] font-semibold">
      <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90 fill-none stroke-3">
        <circle cx="18" cy="18" r="16" className="stroke-white/70" />
        <circle cx="18" cy="18" r="16" pathLength="100" strokeDasharray={`${value} 100`} strokeLinecap="round" className="stroke-[#404040]" />
      </svg>
      {value}%
    </span>
  );
}

/** A picture of the app with example data, for the landing page. It is drawn at full size and
 *  scaled down on wide screens; on narrow ones its right side is cut off instead of reflowing. */
export function AppPreview() {
  return (
    <div role="img" aria-label="Preview of the dashboard with example data: job matches with scores, and reports with their progress." className={`overflow-hidden rounded-[18px] border bg-white ${LINE}`}>
      <div aria-hidden="true" className={`flex h-[760px] text-[13px] leading-[1.4] text-[#111827] lg:[zoom:0.88] ${outfit.className}`}>
        <div className={`hidden w-50 shrink-0 flex-col border-r px-3 pt-4 pb-3.5 md:flex ${LINE}`}>
          <p className="flex items-center gap-2 px-1 text-[17px] font-semibold text-[#15362b]">
            <span className={`grid size-[18px] place-items-center rounded-[5px] ${GREEN}`}><svg viewBox="0 0 24 24" className="size-3 fill-white"><path d="M12 2 21 21 12 16.5 3 21Z" /></svg></span>
            careerpilot
          </p>
          <p className="mt-4.5 mb-1.5 px-3 text-[10.5px] font-medium tracking-[0.06em] text-[#9ca3af] uppercase">Dashboard</p>
          <ul className="space-y-0.5">
            {MENU.map(([icon, label, count], i) => (
              <li key={label} className={`relative flex h-[34px] items-center gap-3 rounded-[10px] px-3 text-[14px] ${i === 0 ? "bg-[#15362b]/8 font-medium text-[#15362b]" : "text-[#374151]"}`}>
                {i === 0 && <span className={`absolute inset-y-1.5 left-0 w-[3px] ${GREEN}`} />}
                <Icon name={icon} className="size-4" />
                <span className="flex-1">{label}</span>
                {count && <span className="rounded-full bg-[#ecfdf5] px-1.5 py-px text-[11px] font-medium text-[#15362b]">{count}</span>}
              </li>
            ))}
          </ul>
          <ul className={`mx-3 mt-3.5 space-y-0.5 border-t pt-3.5 ${LINE}`}>
            {MORE.map(([icon, label]) => <li key={label} className="flex h-[34px] items-center gap-3 text-[14px] text-[#374151]"><Icon name={icon} className="size-4" />{label}</li>)}
          </ul>
          <div className={`mt-auto flex items-center gap-2.5 rounded-[14px] border p-2.5 ${LINE}`}>
            <span className={`grid size-7 place-items-center rounded-[10px] bg-[#f3f4f6] ${SOFT}`}><Icon name="help" className="size-4" /></span>
            <p><span className="block font-medium">Help &amp; support</span><span className="block text-[11px] text-[#9ca3af]">Report a problem</span></p>
          </div>
          <div className={`mt-2 flex items-center gap-2 rounded-[14px] p-2.5 text-white ${GREEN}`}>
            <span className="grid size-6 place-items-center rounded-full bg-white/20 text-[11px] font-semibold">NR</span>
            <p><span className="block font-medium">Nadia Rahman</span><span className="block text-[11px] text-white/70">CV quality 74</span></p>
          </div>
        </div>

        <div className="min-w-0 flex-1 overflow-hidden">
          <div className={`flex h-[57px] items-center border-b px-5 ${LINE}`}>
            <span className="flex-1 text-[17px] font-semibold">Dashboard</span>
            <span className="hidden h-8 w-[42%] items-center gap-2.5 rounded-full bg-[#f3f4f6] px-3 text-[#9ca3af] lg:flex"><Icon name="briefcase" className="size-3.5" />Paste a job description…</span>
            <span className={`hidden flex-1 justify-end gap-5 pr-2 md:flex ${SOFT}`}><Icon name="upload" className="size-4" /><Icon name="help" className="size-4" /></span>
          </div>
          <div className="px-5 pt-5">
            <p className="flex items-center justify-between font-semibold">Top job matches<span className={`font-normal max-lg:hidden ${SOFT}`}>All jobs ›</span></p>
            <div className="mt-2.5 flex gap-2.5">
              {MATCHES.map((m) => (
                <div key={m.role} className={`shrink-0 basis-[278px] rounded-2xl border p-[5px] lg:shrink lg:flex-1 ${LINE}`}>
                  <div className={`flex h-[110px] justify-between gap-2 rounded-xl p-3 ${m.color}`}>
                    <p className="min-w-0"><span className="block truncate text-[11.5px] text-[#111827]/65">{COMPANIES[m.company].name}</span><span className="block font-semibold">{m.role}</span></p>
                    <MatchRing value={m.score} />
                  </div>
                  <div className={`flex items-center gap-1.5 px-1.5 pt-2 pb-1 text-xs ${SOFT}`}>
                    <Tile company={m.company} className="size-[18px] rounded-[4px] text-[10px]" />
                    <span className="min-w-0 flex-1 truncate">{COMPANIES[m.company].name}</span>
                    <span className={`rounded-full px-3 py-1 font-medium text-white ${GREEN}`}>View</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between">
              <p className="font-semibold">All reports</p>
              <p className="flex gap-1.5 text-[12.5px] max-lg:hidden"><span className={`rounded-full border px-3 py-1 text-[#374151] ${LINE}`}>Plan for a role</span><span className={`rounded-full px-3 py-1 font-medium text-white ${GREEN}`}>Match a job</span></p>
            </div>
            <p className="mt-2.5 flex gap-1.5 text-[12.5px] whitespace-nowrap text-[#374151] lg:mt-1.5">
              <span className="rounded-full bg-[#111827] px-2.5 py-[3px] font-medium text-white">All</span>
              {["Job matches", "Skill plans"].map((label) => <span key={label} className={`rounded-full border px-2.5 py-0.5 ${LINE}`}>{label}</span>)}
            </p>
            <div className={`mt-2 min-w-[1060px] overflow-hidden rounded-[14px] border lg:min-w-0 ${LINE}`}>
              <p className={`${COLUMNS} h-8 border-b bg-[#f9fafb] text-[11px] tracking-[0.05em] uppercase ${SOFT} ${LINE}`}>
                <span>Position</span><span>Match</span><span>Tasks</span><span>Status</span><span className="text-right">Created</span>
              </p>
              {REPORTS.map((r) => {
                const status = STATUS[r.status];
                return (
                  <div key={r.company} className={`${COLUMNS} h-[52px] border-b border-[#f3f4f6] text-xs last:border-0`}>
                    <span className="flex items-center gap-2.5">
                      <Tile company={r.company} className="size-7 rounded-[9px] text-sm" />
                      <span><span className="block text-[13.5px] font-medium">{COMPANIES[r.company].name}</span><span className={`block ${SOFT}`}>{r.role}</span></span>
                    </span>
                    <span className={r.match ? "text-[#047857]" : "text-[#9ca3af]"}>{r.match ? `${r.match}%` : "Waiting"}</span>
                    <span className={r.tasks ? "text-[#374151]" : "text-[#9ca3af]"}>{r.tasks ?? "None yet"}</span>
                    <span><span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-medium ${status.pill}`}><span className={`size-[5px] rounded-full ${status.dot}`} />{status.label}</span></span>
                    {r.live ? (
                      <span className="flex items-center justify-end gap-2 text-[#0369a1] italic"><span className="size-1.5 shrink-0 animate-pulse rounded-full bg-[#0ea5e9]" /><span className="truncate">{r.when}</span></span>
                    ) : <span className={`text-right ${SOFT}`}>{r.when}</span>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
