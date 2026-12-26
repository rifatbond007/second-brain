import type { Recommendation } from "@/lib/types";
import { PriorityTag, Sheet } from "./ui";

export function Recommendations({ items }: { items: Recommendation[] }) {
  if (items.length === 0) return <Sheet className="p-6 text-muted">The CV agent has no changes to suggest.</Sheet>;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {items.map((item, i) => (
        <Sheet key={i} className="flex flex-col p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <h3 className="text-lg font-medium">{item.section}</h3>
            <PriorityTag priority={item.priority} />
          </div>
          <p className="mt-1.5 text-muted">{item.issue}</p>
          <div className="mt-4 flex-1 rounded-xl bg-tint p-4">
            <p className="text-sm text-muted">Try this</p>
            <p className="mt-1">{item.suggestion}</p>
          </div>
        </Sheet>
      ))}
    </div>
  );
}
