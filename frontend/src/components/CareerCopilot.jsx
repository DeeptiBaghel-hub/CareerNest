import { useState } from "react";
import axios from "axios";
import { AlertCircle, ArrowRight, BrainCircuit, Check, CircleHelp, LoaderCircle, ShieldCheck, Sparkles } from "lucide-react";
import { AI_API_END_POINT } from "@/utils/constant";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";

const agents = [
    { key: "job_analyst", name: "Job analyst", detail: "Maps the role requirements", icon: Sparkles },
    { key: "candidate_matcher", name: "Candidate matcher", detail: "Compares profile evidence", icon: BrainCircuit },
    { key: "interview_coach", name: "Interview coach", detail: "Builds targeted practice", icon: CircleHelp },
    { key: "quality_reviewer", name: "Quality reviewer", detail: "Checks claims and caveats", icon: ShieldCheck },
];

const AgentList = ({ completed = [] }) => (
    <ol className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        {agents.map(({ key, name, detail, icon: Icon }, index) => {
            const done = completed.includes(key);
            return <li key={key} className={`flex items-center gap-3 rounded-xl border p-3 ${done ? "border-primary/25 bg-primary/[0.04]" : "border-border bg-background/70"}`}>
                <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${done ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                    {done ? <Check className="size-4" /> : <Icon className="size-4" />}
                </span>
                <span className="min-w-0"><span className="block text-xs font-semibold">{String(index + 1).padStart(2, "0")} · {name}</span><span className="block truncate text-[11px] text-muted-foreground">{detail}</span></span>
            </li>;
        })}
    </ol>
);

const ChipList = ({ values, tone = "default" }) => values?.length ? <div className="flex flex-wrap gap-2">{values.map((value, index) =>
    <Badge key={`${value}-${index}`} variant={tone === "outline" ? "outline" : "secondary"} className="rounded-full px-3 py-1 text-xs">{value}</Badge>
)}</div> : <p className="text-sm text-muted-foreground">No items returned.</p>;

export default function CareerCopilot({ jobId }) {
    const [analysis, setAnalysis] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function runAnalysis() {
        setLoading(true);
        setError("");
        setAnalysis(null);
        try {
            const response = await axios.post(`${AI_API_END_POINT}/jobs/${jobId}/copilot`, {}, { withCredentials: true, timeout: 190_000 });
            setAnalysis(response.data.analysis);
        } catch (err) {
            setError(err.response?.data?.message || "Could not reach Career Copilot. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    const fit = analysis?.candidate_fit;
    const interview = analysis?.interview_plan;
    const review = analysis?.quality_review;

    return <section className="overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/[0.06] via-card to-background shadow-sm">
        <div className="border-b border-primary/10 px-5 py-5 sm:px-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Sparkles className="size-5" /></span>
                <div><p className="text-xs font-semibold uppercase tracking-[.16em] text-primary">CareerNest · Agent team</p><h2 className="mt-1 text-lg font-bold">Career Copilot</h2><p className="mt-1 max-w-2xl text-sm text-muted-foreground">Four LangGraph specialists turn this job and your saved profile into a grounded fit review and interview practice plan. A reviewer can send one correction loop back through the team.</p></div>
                </div>
                <Button onClick={runAnalysis} disabled={loading} className="h-10 shrink-0 rounded-xl px-5">
                    {loading ? <><LoaderCircle className="mr-2 size-4 animate-spin" />Agents working</> : <>{analysis ? "Run analysis again" : "Analyze my fit"}<ArrowRight className="ml-2 size-4" /></>}
                </Button>
            </div>
        </div>
        <div className="space-y-5 px-5 py-5 sm:px-7">
            <AgentList completed={analysis?.completed_agents || []} />
            {error && <div role="alert" className="flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive"><AlertCircle className="mt-0.5 size-4 shrink-0" />{error}</div>}
            {!analysis && !loading && !error && <p className="rounded-xl border border-dashed border-border bg-background/50 p-4 text-sm text-muted-foreground">Your profile bio and listed skills are compared with this job. Your uploaded resume file is not sent to the agents. A run usually uses four model calls and can use up to eight if the reviewer requests one correction pass.</p>}
            {loading && <div role="status" className="rounded-xl border border-border bg-background/50 p-4 text-sm text-muted-foreground">Analyzing the role, matching your profile, drafting practice questions, and reviewing the result…</div>}
            {analysis && <div className="grid gap-4 lg:grid-cols-2">
                <article className="rounded-2xl border border-border bg-card p-5">
                    <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Candidate matcher</p><h3 className="mt-1 font-semibold">Your profile fit</h3></div><span className="rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-sm font-bold text-primary">{fit?.fit_score ?? 0}<span className="ml-1 text-xs font-medium">/ 100</span></span></div>
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">{fit?.assessment}</p>
                    <div className="mt-4 space-y-4"><div><p className="mb-2 text-xs font-semibold text-foreground">Aligned skills</p><ChipList values={fit?.aligned_skills} /></div><div><p className="mb-2 text-xs font-semibold text-foreground">Areas to build</p><ChipList values={fit?.development_gaps} tone="outline" /></div><div><p className="mb-2 text-xs font-semibold text-foreground">Profile evidence</p><ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">{fit?.evidence_notes?.map((item, index) => <li key={index}>{item}</li>)}</ul></div></div>
                </article>
                <article className="rounded-2xl border border-border bg-card p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Job analyst</p><h3 className="mt-1 font-semibold">Role snapshot</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">{analysis.job_analysis?.role_summary}</p>
                    <p className="mb-2 mt-4 text-xs font-semibold">Skills the role asks for</p><ChipList values={analysis.job_analysis?.must_have_skills} />
                    <p className="mb-2 mt-4 text-xs font-semibold">Responsibilities</p><ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">{analysis.job_analysis?.responsibilities?.map((item, index) => <li key={index}>{item}</li>)}</ul>
                </article>
                <article className="rounded-2xl border border-border bg-card p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Interview coach</p><h3 className="mt-1 font-semibold">Practice for this role</h3>
                    <ol className="mt-4 space-y-4">{interview?.questions?.map((item, index) => <li key={index} className="border-l-2 border-primary/30 pl-3"><p className="text-sm font-medium">{item.question}</p><p className="mt-1 text-xs text-muted-foreground">Why it matters: {item.why_it_matters}</p><p className="mt-1 text-xs text-muted-foreground">Practice: {item.practice_hint}</p></li>)}</ol>
                    <p className="mb-2 mt-5 text-xs font-semibold">Next practice steps</p><ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">{interview?.practice_steps?.map((item, index) => <li key={index}>{item}</li>)}</ul>
                </article>
                <article className="rounded-2xl border border-border bg-card p-5">
                    <div className="flex items-center gap-2"><ShieldCheck className="size-4 text-primary" /><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Quality reviewer</p></div><h3 className="mt-1 font-semibold">Review and limitations</h3>
                    {review?.needs_revision && <p className="mt-3 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-xs text-muted-foreground">The reviewer still flagged an issue after the single revision pass: {review.revision_request}</p>}
                    <p className="mt-3 text-xs font-semibold">Review notes</p><ul className="mt-1 list-inside list-disc space-y-1 text-sm text-muted-foreground">{review?.review_notes?.map((item, index) => <li key={index}>{item}</li>)}</ul>
                    <p className="mt-4 text-xs font-semibold">Caveats</p><ul className="mt-1 list-inside list-disc space-y-1 text-sm text-muted-foreground">{review?.caveats?.map((item, index) => <li key={index}>{item}</li>)}</ul>
                    <p className="mt-4 rounded-xl bg-muted/60 p-3 text-xs leading-5 text-muted-foreground">Career guidance only. The fit score is a rough profile-to-role comparison, not a hiring probability or decision.</p>
                </article>
            </div>}
        </div>
    </section>;
}
