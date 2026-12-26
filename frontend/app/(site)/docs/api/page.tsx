import type { Metadata } from "next";
import { Code } from "@/components/code";
import { PageTitle, Sheet } from "@/components/ui";
import { ENDPOINTS, type Endpoint } from "@/lib/endpoints";

export const metadata: Metadata = { title: "API reference" };

const COLOURS: Record<Endpoint["method"], string> = { GET: "bg-tint", POST: "bg-good-tint text-good", PATCH: "bg-warn-tint text-warn", DELETE: "bg-bad-tint text-bad" };

export default function ApiReference() {
  return (
    <>
      <PageTitle title="API reference">Requests and answers are JSON, except file uploads and downloads. Ids are UUIDs.</PageTitle>
      <Code files={{ "Base URL": "http://localhost:8000" }} />
      <p className="mt-4 max-w-2xl text-muted">
        CVs and reports have a <code className="font-mono text-sm text-ink">status</code> of running, done or failed. When it is failed, <code className="font-mono text-sm text-ink">error</code> says why. For every field, see the <a href="http://localhost:8000/openapi.json" className="font-medium text-ink underline underline-offset-3">OpenAPI schema</a> on your running backend.
      </p>
      {ENDPOINTS.map((group) => (
        <section key={group.id} id={group.id} className="mt-14">
          <h2 className="text-2xl tracking-[-0.025em]">{group.title}</h2>
          <p className="mt-2 max-w-2xl text-muted">{group.text}</p>
          <Sheet className="mt-5 divide-y divide-line">
            {group.items.map((e) => (
              <div key={e.method + e.path} className="p-5">
                <h3 className="flex flex-wrap items-center gap-3 font-mono text-sm">
                  <span className={`rounded-md px-2 py-1 font-medium ${COLOURS[e.method]}`}>{e.method}</span>
                  <span className="min-w-0 wrap-anywhere">{e.path}</span>
                </h3>
                <p className="mt-3">{e.text}</p>
                {e.body && (
                  <dl className="mt-4 rounded-xl bg-tint px-4">
                    {e.body.map(([name, type, note]) => (
                      <div key={name} className="grid gap-x-5 border-b border-line py-3 last:border-0 sm:grid-cols-[11rem_1fr]">
                        <dt className="font-mono text-sm">{name} <span className="text-muted">{type}</span></dt>
                        <dd>{note}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                <p className="mt-3 text-sm text-muted">Returns {e.success}.{e.errors && ` Errors: ${e.errors}`}</p>
              </div>
            ))}
          </Sheet>
        </section>
      ))}
    </>
  );
}
