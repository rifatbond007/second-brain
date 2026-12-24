import type { AgentName } from "@/lib/types";

const AGENTS: Record<AgentName, { name: string; doing: string }> = {
  cv: { name: "CV agent", doing: "Reading and scoring your CV" },
  job: { name: "Job agent", doing: "Comparing you with the job" },
  skill: { name: "Skill agent", doing: "Planning what to learn" },
};

/** Progress of a supervisor run, drawn as waypoints on a route. */
export function AgentRoute({ agents, current }: { agents: AgentName[]; current: AgentName | null }) {
  const at = current ? agents.indexOf(current) : 0;
  return (
    <div role="status" className="rounded-sm border border-line bg-sheet p-5">
      <ol className="space-y-4">
        {agents.map((agent, i) => (
          <li key={agent} className="flex items-start gap-3">
            <svg viewBox="0 0 16 16" aria-hidden="true" className={`mt-1 size-4 shrink-0 stroke-route stroke-2 ${i < at ? "fill-route" : "fill-none"} ${i === at ? "animate-pulse" : ""} ${i > at ? "opacity-40" : ""}`}>
              <path d="M8 2 14 13H2Z" />
            </svg>
            <span className={i > at ? "text-muted" : ""}>
              <span className="font-medium">{AGENTS[agent].name}</span>{" "}
              {i < at ? "finished" : i === at ? `${AGENTS[agent].doing}…` : "is waiting"}
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-muted">You can leave this page; the work continues.</p>
    </div>
  );
}
