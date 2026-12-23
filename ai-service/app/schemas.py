from pydantic import BaseModel, Field


class JobInput(BaseModel):
    title: str = Field(min_length=1, max_length=160)
    description: str = Field(min_length=1, max_length=12_000)
    requirements: list[str] = Field(default_factory=list, max_length=60)
    experience: str = Field(default="", max_length=80)
    location: str = Field(default="", max_length=200)
    job_type: str = Field(default="", max_length=100)
    work_mode: str = Field(default="", max_length=100)


class CandidateInput(BaseModel):
    bio: str = Field(default="", max_length=4_000)
    skills: list[str] = Field(default_factory=list, max_length=60)


class AnalyzeRequest(BaseModel):
    job: JobInput
    candidate: CandidateInput


class JobAnalysis(BaseModel):
    role_summary: str
    must_have_skills: list[str]
    responsibilities: list[str]


class CandidateFit(BaseModel):
    fit_score: int
    assessment: str
    aligned_skills: list[str]
    development_gaps: list[str]
    evidence_notes: list[str]


class InterviewQuestion(BaseModel):
    question: str
    why_it_matters: str
    practice_hint: str


class InterviewPlan(BaseModel):
    questions: list[InterviewQuestion]
    practice_steps: list[str]


class QualityReview(BaseModel):
    needs_revision: bool
    revision_request: str
    review_notes: list[str]
    caveats: list[str]
    confidence: str
