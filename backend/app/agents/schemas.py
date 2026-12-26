"""Structured outputs for each agent.

These become strict JSON schemas, so every field is required and there are no
defaults or numeric bounds. Ranges are enforced in code after parsing.
"""

from typing import Literal

from pydantic import BaseModel

Priority = Literal["high", "medium", "low"]


# --- Agent 01: CV Intelligence ---
class Contact(BaseModel):
    name: str
    email: str
    phone: str
    location: str
    links: list[str]


class Education(BaseModel):
    institution: str
    degree: str
    period: str


class Experience(BaseModel):
    title: str
    company: str
    period: str
    highlights: list[str]


class Project(BaseModel):
    name: str
    description: str
    technologies: list[str]


class CandidateProfile(BaseModel):
    contact: Contact
    headline: str
    summary: str
    years_experience: float
    technical_skills: list[str]
    soft_skills: list[str]
    education: list[Education]
    experience: list[Experience]
    projects: list[Project]
    certifications: list[str]
    achievements: list[str]


class QualityScores(BaseModel):
    content: int
    structure: int
    impact: int
    clarity: int


class SectionReview(BaseModel):
    section: str
    status: Literal["good", "weak", "missing"]
    comment: str


class Recommendation(BaseModel):
    priority: Priority
    section: str
    issue: str
    suggestion: str


class CVAnalysis(BaseModel):
    is_cv: bool
    profile: CandidateProfile
    scores: QualityScores
    sections: list[SectionReview]
    strengths: list[str]
    recommendations: list[Recommendation]


class RewrittenLine(BaseModel):
    line: int
    improved: str


class CVRewrite(BaseModel):
    lines: list[RewrittenLine]
    new_summary: str


# --- Agent 02: Job Matching ---
class Requirement(BaseModel):
    name: str
    kind: Literal["technical", "soft", "qualification"]
    required: bool


class JobRequirements(BaseModel):
    is_job_description: bool
    title: str
    company: str
    seniority: str
    summary: str
    min_years_experience: float
    education_requirement: str
    requirements: list[Requirement]


class RequirementAssessment(BaseModel):
    index: int
    status: Literal["matched", "partial", "missing"]
    evidence: str


class FitAssessment(BaseModel):
    status: Literal["meets", "partial", "below"]
    explanation: str


class MatchAssessment(BaseModel):
    assessments: list[RequirementAssessment]
    experience: FitAssessment
    education: FitAssessment
    summary: str
    strengths: list[str]
    concerns: list[str]


# --- Agent 03: Skill Gap Analysis ---
class CurrentSkill(BaseModel):
    skill: str
    level: Literal["beginner", "intermediate", "advanced"]
    note: str


class SkillGap(BaseModel):
    skill: str
    category: Literal["technical", "professional"]
    priority: Priority
    current_level: Literal["none", "beginner", "intermediate"]
    target_level: Literal["beginner", "intermediate", "advanced"]
    reason: str


class PhaseTask(BaseModel):
    skill: str
    title: str
    hours: int


class RoadmapPhase(BaseModel):
    title: str
    goal: str
    tasks: list[PhaseTask]
    milestone: str


class SkillGapAnalysis(BaseModel):
    summary: str
    current_skills: list[CurrentSkill]
    gaps: list[SkillGap]
    phases: list[RoadmapPhase]
