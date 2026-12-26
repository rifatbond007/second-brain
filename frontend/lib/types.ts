export type RunStatus = "running" | "done" | "failed";
export type Priority = "high" | "medium" | "low";
export type AgentName = "cv" | "job" | "skill";

export interface CVSummary {
  id: string;
  filename: string;
  status: RunStatus;
  error: string | null;
  quality_score: number | null;
  ats_score: number | null;
  created_at: string;
  parent_id: string | null;
}

export interface Recommendation {
  priority: Priority;
  section: string;
  issue: string;
  suggestion: string;
}

export interface CandidateProfile {
  contact: { name: string; email: string; phone: string; location: string; links: string[] };
  headline: string;
  summary: string;
  years_experience: number;
  technical_skills: string[];
  soft_skills: string[];
  education: { institution: string; degree: string; period: string }[];
  experience: { title: string; company: string; period: string; highlights: string[] }[];
  projects: { name: string; description: string; technologies: string[] }[];
  certifications: string[];
  achievements: string[];
}

export interface CV extends CVSummary {
  layout: { truncated?: boolean };
  changes: { section: string; before: string; after: string }[] | null;
  improved: CVSummary | null;
  profile: CandidateProfile | null;
  evaluation: {
    scores: Record<"content" | "structure" | "impact" | "clarity", number>;
    sections: { section: string; status: "good" | "weak" | "missing"; comment: string }[];
    strengths: string[];
    recommendations: Recommendation[];
    ats_checks: { label: string; passed: boolean; fix: string }[];
  } | null;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  created_at: string;
  score: number | null;
  report_id: string | null;
  report_status: RunStatus | null;
  outdated: boolean;
  similarity: number | null;
}

export interface ReportSummary {
  id: string;
  job_id: string | null;
  cv_id: string;
  target_role: string;
  company: string;
  status: RunStatus;
  current_agent: AgentName | null;
  error: string | null;
  score: number | null;
  created_at: string;
  tasks_total: number;
  tasks_done: number;
}

export interface Task {
  id: string;
  phase: number;
  skill: string;
  title: string;
  hours: number;
  done: boolean;
}

export interface Match {
  score: number;
  breakdown: { label: string; score: number; weight: number }[];
  requirements: {
    name: string;
    required: boolean;
    status: "matched" | "partial" | "missing";
    evidence: string;
  }[];
  experience: { explanation: string; required_years: number };
  education: { explanation: string; requirement: string };
  summary: string;
  strengths: string[];
  concerns: string[];
}

export interface Gap {
  skill: string;
  category: "technical" | "professional";
  priority: Priority;
  current_level: string;
  target_level: string;
  reason: string;
  resources: { title: string; provider: string; url: string }[];
}

export interface Report extends ReportSummary {
  cv_filename: string;
  weekly_hours: number;
  match: Match | null;
  gap: {
    summary: string;
    current_skills: { skill: string; level: string; note: string }[];
    gaps: Gap[];
    phases: { title: string; goal: string; milestone: string; hours: number; weeks: number }[];
  } | null;
  tasks: Task[];
}

export interface Dashboard {
  newest_cv: CVSummary | null;
  latest_cv: CVSummary | null;
  previous_quality_score: number | null;
  top_recommendations: Recommendation[];
  jobs_matched: number;
  jobs_outdated: number;
  average_match: number | null;
  best_matches: ReportSummary[];
  top_gaps: { skill: string; count: number; priority: Priority }[];
  gap_reports: number;
  tasks_total: number;
  tasks_done: number;
  recent_reports: ReportSummary[];
}
