import type { Recommendation } from "@/lib/types";
import { PriorityTag, Sheet } from "./ui";

export function Recommendations({ items }: { items: Recommendation[] }) {
  return (
    <Sheet className="divide-y divide-line">
      {items.map((item, i) => (
        <div key={i} className="p-4">
          <div className="flex flex-wrap justify-between gap-x-4">
            <h3 className="font-semibold">{item.section}</h3>
            <PriorityTag priority={item.priority} />
          </div>
          <p className="mt-1 max-w-prose">{item.issue}</p>
          <p className="mt-2 max-w-prose bg-tint px-3 py-2">{item.suggestion}</p>
        </div>
      ))}
    </Sheet>
  );
}
