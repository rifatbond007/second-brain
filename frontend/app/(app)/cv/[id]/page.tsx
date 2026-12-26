"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AgentRoute } from "@/components/agent-route";
import { Recommendations } from "@/components/recommendations";
import { Icon } from "@/components/icons";
import { PageSections } from "@/components/page-sections";
import {
  Bullets, Chips, DarkBar, ErrorNote, Loading, PageTitle, ScoreCard, Section, Sheet, Status, primaryButton, quietButton, textLink,
} from "@/components/ui";
import { api, formatDate, useAction, useApi } from "@/lib/api";
import type { CV, CVSummary, CandidateProfile } from "@/lib/types";

const SECTION_TONE = { good: "good", weak: "warn", missing: "bad" } as const;
const SECTION_LABEL = { good: "Good", weak: "Weak", missing: "Missing" };

const BACK = { href: "/cv", label: "All CVs" };

export default function CVDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: cv, error, reload } = useApi<CV>(`/cvs/${id}`, (c) => c.status === "running" || c.improved?.status === "running");
  const action = useAction();
  if (!cv) return <><PageTitle title="CV analysis" back={BACK} /><Loading error={error} onRetry={reload} /></>;

  const retry = () =>
    action.run(async () => {
      await api(`/cvs/${id}/retry`, { method: "POST" });
      reload();
    });

  return (
    <>
      <PageTitle
        title={cv.filename}
        back={BACK}
        actions={
          <>
            {(!cv.parent_id || cv.changes) && <a href={`/api/cvs/${id}/file`} className={quietButton}><Icon name="download" className="size-4" />Download</a>}
            {cv.status === "done" && <Link href="/jobs" className={primaryButton}>Match with a job</Link>}
          </>
        }
      >
        {cv.parent_id ? <>Written by the CV agent from <Link href={`/cv/${cv.parent_id}`} className={textLink}>your original</Link></> : `Uploaded ${formatDate(cv.created_at)}`}
      </PageTitle>
      {error && <ErrorNote>{error}</ErrorNote>}
      {cv.status === "running" && <AgentRoute agents={["cv"]} current="cv" />}
      {cv.status === "failed" && (
        <ErrorNote action={<button type="button" disabled={action.busy} onClick={retry} className={quietButton}>Retry</button>}>
          {action.error ?? cv.error}
        </ErrorNote>
      )}
      {cv.status === "done" && !cv.parent_id && <ImprovedVersion cv={cv} reload={reload} />}
      {cv.changes && <Changes items={cv.changes} />}
      {cv.evaluation && cv.profile && <Analysis cv={cv} evaluation={cv.evaluation} profile={cv.profile} />}
    </>
  );
}

/** Where the improved version of an uploaded CV stands, and the way to it. */
function ImprovedVersion({ cv, reload }: { cv: CV; reload: () => void }) {
  const router = useRouter();
  const action = useAction();
  const { improved } = cv;
  if (!improved && cv.layout.truncated) return null;
  const improve = () =>
    action.run(async () => {
      const version = await api<CVSummary>(`/cvs/${cv.id}/improve`, { method: "POST" });
      reload();
      router.push(`/cv/${version.id}`);
    });
  const text = !improved
    ? "The CV agent can reword this CV without adding facts. Your original stays as it is."
    : improved.status === "running"
      ? "The CV agent is rewording this CV and scoring the result. This page updates on its own."
      : improved.status === "failed"
        ? `It couldn't be finished. ${improved.error ?? ""}`
        : `Quality ${cv.quality_score} before, ${improved.quality_score} after. ATS ${cv.ats_score} before, ${improved.ats_score} after. New job matches use it if this is your latest CV.`;
  return (
    <Sheet className="mb-8 flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
      <div className="min-w-0 flex-1 basis-72" role="status">
        <h2 className="text-xl tracking-[-0.02em]">{improved?.status === "running" ? "Writing your improved version…" : "Improved version"}</h2>
        <p className="mt-1.5 max-w-prose text-muted">{text}</p>
        {action.error && <p className="mt-1.5 text-bad">{action.error}</p>}
      </div>
      {improved
        ? <Link href={`/cv/${improved.id}`} className={improved.status === "done" ? primaryButton : quietButton}>{improved.status === "failed" ? "Open and retry" : "Open it"}</Link>
        : <button type="button" disabled={action.busy} onClick={improve} className={primaryButton}>{action.busy ? "Starting…" : "Improve this CV"}</button>}
    </Sheet>
  );
}

function Changes({ items }: { items: NonNullable<CV["changes"]> }) {
  return (
    <section className="mb-10">
      <h2 className="text-2xl tracking-[-0.025em]">What the agent reworded</h2>
      <p className="mt-1.5 mb-4 max-w-prose text-muted">Every other line is unchanged. Read each new line before you send this CV to anyone.</p>
      {items.length === 0 ? (
        <Sheet className="p-5 text-muted">Your wording was kept. Only the layout is new.</Sheet>
      ) : (
        <Sheet className="divide-y divide-line">
          {items.map((item, i) => (
            <div key={i} className="grid gap-x-6 gap-y-2 px-5 py-4 sm:px-6 lg:grid-cols-[11rem_1fr_1fr]">
              <h3 className="font-medium wrap-anywhere">{item.section}</h3>
              <p className="text-muted wrap-anywhere"><span className="block text-sm">Before</span>{item.before || "Not in your CV"}</p>
              <p className="wrap-anywhere"><span className="block text-sm text-muted">After</span>{item.after}</p>
            </div>
          ))}
        </Sheet>
      )}
    </section>
  );
}

function Analysis({ cv, evaluation, profile }: { cv: CV; evaluation: NonNullable<CV["evaluation"]>; profile: CandidateProfile }) {
  const { scores, ats_checks, sections, strengths, recommendations } = evaluation;
  return (
    <>
      {cv.layout.truncated && (
        <ErrorNote>This CV is very long, so only the first part was analysed. Shorten it to get a full review.</ErrorNote>
      )}
      <PageSections items={[["scores", "Scores"], ["changes", "What to change"], ["sections", "Sections"], ["profile", "What the agent read"]]} />
      <div id="scores" className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <ScoreCard title="CV quality, judged by the CV agent" value={cv.quality_score ?? 0}>
          <DarkBar label="Content" value={String(scores.content)} fill={scores.content} />
          <DarkBar label="Structure" value={String(scores.structure)} fill={scores.structure} />
          <DarkBar label="Impact" value={String(scores.impact)} fill={scores.impact} />
          <DarkBar label="Clarity" value={String(scores.clarity)} fill={scores.clarity} />
        </ScoreCard>
        <Sheet className="p-5 sm:p-6">
          <h2 className="text-xl tracking-[-0.02em]">ATS readability, from fixed checks</h2>
          <p className="mt-5 text-5xl tracking-[-0.04em]">{cv.ats_score ?? 0} <span className="text-xl tracking-normal text-muted">/ 100</span></p>
          <ul className="mt-5 rounded-xl bg-tint px-4">
            {ats_checks.map((check) => (
              <li key={check.label} className="border-b border-line py-3 last:border-0">
                <div className="flex items-center justify-between gap-4">
                  {check.label}
                  <span className={`flex shrink-0 items-center gap-1.5 text-sm font-medium ${check.passed ? "text-good" : "text-bad"}`}>
                    <Icon name={check.passed ? "check" : "close"} className="size-4" />{check.passed ? "Pass" : "Fix"}
                  </span>
                </div>
                {check.fix && <p className="mt-1 text-sm text-muted">{check.fix}</p>}
              </li>
            ))}
          </ul>
        </Sheet>
      </div>

      {strengths.length > 0 && (
        <div className="mt-4 rounded-2xl bg-good-tint p-5 sm:p-6">
          <h2 className="text-xl tracking-[-0.02em]">Keep these strengths</h2>
          <ul className="mt-4 grid gap-x-10 gap-y-2.5 sm:grid-cols-2">
            {strengths.map((strength, i) => <li key={i} className="flex gap-2.5"><Icon name="check" className="mt-1 size-4 text-good" />{strength}</li>)}
          </ul>
        </div>
      )}

      <Section id="changes" title="What to change">
        <Recommendations items={recommendations} />
      </Section>

      <Section id="sections" title="Section by section">
        <Sheet className="divide-y divide-line">
          {sections.map((s) => (
            <div key={s.section} className="grid gap-x-4 gap-y-1 px-5 py-4 sm:grid-cols-[10rem_7rem_1fr] sm:px-6">
              <span className="font-medium">{s.section}</span>
              <Status tone={SECTION_TONE[s.status]}>{SECTION_LABEL[s.status]}</Status>
              <span>{s.comment}</span>
            </div>
          ))}
        </Sheet>
      </Section>

      <Section id="profile" title="What the agent read" aside="Used for job matching. If something is wrong, fix the CV and upload it again.">
        <Profile profile={profile} />
      </Section>
    </>
  );
}

function Profile({ profile }: { profile: CandidateProfile }) {
  const { contact } = profile;
  const rows: [string, React.ReactNode][] = [
    ["Contact", [contact.name, contact.email, contact.phone, contact.location, ...contact.links].filter(Boolean).join(", ")],
    ["Summary", profile.summary],
    ["Work experience", `${profile.years_experience} ${profile.years_experience === 1 ? "year" : "years"}`],
    ["Technical skills", profile.technical_skills.length > 0 && <Chips items={profile.technical_skills} />],
    ["Soft skills", profile.soft_skills.length > 0 && <Chips items={profile.soft_skills} />],
    ["Roles", profile.experience.length > 0 && profile.experience.map((e, i) => (
      <div key={i} className="mb-3 last:mb-0">
        <p className="font-medium">{[e.title, e.company].filter(Boolean).join(", ")} <span className="font-normal text-muted">{e.period}</span></p>
        <Bullets items={e.highlights} />
      </div>
    ))],
    ["Projects", profile.projects.length > 0 && profile.projects.map((p, i) => (
      <p key={i} className="mb-2 last:mb-0"><span className="font-medium">{p.name}</span>: {p.description} <span className="text-muted">{p.technologies.join(", ")}</span></p>
    ))],
    ["Education", profile.education.length > 0 && profile.education.map((e, i) => (
      <p key={i}>{[e.degree, e.institution].filter(Boolean).join(", ")} <span className="text-muted">{e.period}</span></p>
    ))],
    ["Certifications", profile.certifications.join(", ")],
    ["Achievements", profile.achievements.length > 0 && <Bullets items={profile.achievements} />],
  ];
  return (
    <Sheet>
      <dl className="divide-y divide-line">
        {rows.map(([label, value]) => (
          <div key={label} className="grid gap-x-4 gap-y-1 px-5 py-5 sm:grid-cols-[11rem_1fr] sm:px-6">
            <dt className="text-muted">{label}</dt>
            <dd className="min-w-0 wrap-anywhere">{value || <span className="text-muted">Not found</span>}</dd>
          </div>
        ))}
      </dl>
    </Sheet>
  );
}
