"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { AgentRoute } from "@/components/agent-route";
import { Recommendations } from "@/components/recommendations";
import {
  Bullets, ErrorNote, Loading, Meter, PageTitle, Score, Section, Sheet, Status, primaryButton, quietButton, textLink,
} from "@/components/ui";
import { api, formatDate, useAction, useApi } from "@/lib/api";
import type { CV, CandidateProfile } from "@/lib/types";

const SECTION_TONE = { good: "good", weak: "warn", missing: "bad" } as const;
const SECTION_LABEL = { good: "Good", weak: "Weak", missing: "Missing" };

export default function CVDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: cv, error, reload } = useApi<CV>(`/cvs/${id}`, (c) => c.status === "running");
  const action = useAction();
  if (!cv) return <Loading error={error} />;

  const retry = () =>
    action.run(async () => {
      await api(`/cvs/${id}/retry`, { method: "POST" });
      reload();
    });

  return (
    <>
      <PageTitle title={cv.filename}>
        Uploaded {formatDate(cv.created_at)}. <a href={`/api/cvs/${id}/file`} className={textLink}>Download original</a>
      </PageTitle>
      {error && <ErrorNote>{error}</ErrorNote>}
      {cv.status === "running" && <AgentRoute agents={["cv"]} current="cv" />}
      {cv.status === "failed" && (
        <ErrorNote action={<button type="button" disabled={action.busy} onClick={retry} className={quietButton}>Retry</button>}>
          {action.error ?? cv.error}
        </ErrorNote>
      )}
      {cv.evaluation && cv.profile && <Analysis cv={cv} evaluation={cv.evaluation} profile={cv.profile} />}
    </>
  );
}

function Analysis({ cv, evaluation, profile }: { cv: CV; evaluation: NonNullable<CV["evaluation"]>; profile: CandidateProfile }) {
  const { scores, ats_checks, sections, strengths, recommendations } = evaluation;
  return (
    <>
      {cv.layout.truncated && (
        <ErrorNote>This CV is very long, so only the first part was analysed. Shorten it to get a full review.</ErrorNote>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        <Sheet className="p-5">
          <Score value={cv.quality_score ?? 0} label="CV quality, judged by the CV agent" />
          <div className="mt-5 space-y-3">
            <Meter label="Content" value={scores.content} />
            <Meter label="Structure" value={scores.structure} />
            <Meter label="Impact" value={scores.impact} />
            <Meter label="Clarity" value={scores.clarity} />
          </div>
        </Sheet>
        <Sheet className="p-5">
          <Score value={cv.ats_score ?? 0} label="ATS readability, from fixed checks" />
          <ul className="mt-5 space-y-2">
            {ats_checks.map((check) => (
              <li key={check.label}>
                <div className="flex gap-3">
                  <span className="w-14 shrink-0"><Status tone={check.passed ? "good" : "bad"}>{check.passed ? "Pass" : "Fix"}</Status></span>
                  {check.label}
                </div>
                {check.fix && <p className="pl-17 text-muted">{check.fix}</p>}
              </li>
            ))}
          </ul>
        </Sheet>
      </div>

      <Section title="What to change">
        <Recommendations items={recommendations} />
      </Section>

      <Section title="Section by section">
        <Sheet className="divide-y divide-line">
          {sections.map((s) => (
            <div key={s.section} className="grid gap-x-4 px-4 py-3 sm:grid-cols-[10rem_7rem_1fr]">
              <span className="font-medium">{s.section}</span>
              <Status tone={SECTION_TONE[s.status]}>{SECTION_LABEL[s.status]}</Status>
              <span>{s.comment}</span>
            </div>
          ))}
        </Sheet>
      </Section>

      {strengths.length > 0 && (
        <Section title="Strengths">
          <Bullets items={strengths} />
        </Section>
      )}

      <Section title="What the agent read" aside="Used for job matching. If something is wrong, fix the CV and upload it again.">
        <Profile profile={profile} />
      </Section>
      <Link href="/jobs" className={`${primaryButton} mt-8`}>Match this CV with a job</Link>
    </>
  );
}

function Profile({ profile }: { profile: CandidateProfile }) {
  const { contact } = profile;
  const rows: [string, React.ReactNode][] = [
    ["Contact", [contact.name, contact.email, contact.phone, contact.location, ...contact.links].filter(Boolean).join(", ")],
    ["Summary", profile.summary],
    ["Work experience", `${profile.years_experience} ${profile.years_experience === 1 ? "year" : "years"}`],
    ["Technical skills", profile.technical_skills.join(", ")],
    ["Soft skills", profile.soft_skills.join(", ")],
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
          <div key={label} className="grid gap-x-4 px-4 py-3 sm:grid-cols-[10rem_1fr]">
            <dt className="font-medium">{label}</dt>
            <dd className="min-w-0 wrap-anywhere">{value || <span className="text-muted">Not found</span>}</dd>
          </div>
        ))}
      </dl>
    </Sheet>
  );
}
