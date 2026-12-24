import { DocsNav, DocsPager } from "@/components/docs-nav";
import { WIDTH } from "@/components/site";

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`grid gap-x-14 gap-y-8 pt-6 pb-24 lg:grid-cols-[13rem_minmax(0,1fr)] lg:pt-12 ${WIDTH}`}>
      <div className="min-w-0"><DocsNav /></div>
      <div className="min-w-0">
        {children}
        <DocsPager />
      </div>
    </div>
  );
}
