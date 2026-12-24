import type { AgentName } from "@/lib/types";
import { Icon } from "./icons";
import { Sheet } from "./ui";

const AGENTS: Record<AgentName, { name: string; doing: string }> = {
  cv: { name: "Read", doing: "The CV agent is reading and scoring your CV" },
  job: { name: "Match", doing: "The job agent is comparing you with the job" },
  skill: { name: "Learn", doing: "The skill agent is planning what to learn" },
};

/** Progress of a supervisor run: one step per agent, as on the landing page. */
export function AgentRoute({ agents, current }: { agents: AgentName[]; current: AgentName | null }) {
  const at = Math.max(0, current ? agents.indexOf(current) : 0);
  return (
    <Sheet className="p-6 sm:p-8">
      <div role="status">
        <ol className="flex items-center gap-2 sm:gap-4">
          {agents.map((agent, i) => (
            <li key={agent} className="contents">
              {i > 0 && <span aria-hidden="true" className={`h-px flex-1 ${i <= at ? "bg-route" : "bg-line"}`} />}
              <span className={`flex min-h-11 items-center gap-2 rounded-full border px-4 font-medium sm:px-5 ${i === at ? "border-ink bg-ink text-white" : i < at ? "border-route" : "border-line text-muted"}`}>
                {i < at && <Icon name="check" className="size-4 text-route" />}
                {i === at && <span aria-hidden="true" className="size-2 animate-pulse rounded-full bg-white" />}
                {AGENTS[agent].name}
                <span className="sr-only">{i < at ? "finished" : i === at ? "in progress" : "waiting"}</span>
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-2xl tracking-[-0.025em]">{AGENTS[agents[at]].doing}…</p>
      </div>
      <p className="mt-2 text-muted">This page updates on its own. You can leave; the work continues.</p>
    </Sheet>
  );
}
