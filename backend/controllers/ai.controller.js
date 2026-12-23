import mongoose from "mongoose";
import { Job } from "../models/job.model.js";
import { User } from "../models/user.model.js";
import { buildOpenJobsFilter } from "../utils/applicationPolicy.js";

const cleanStrings = (values, limit = 60) => Array.isArray(values)
    ? values.slice(0, limit).map((value) => String(value).trim()).filter(Boolean)
    : [];

export const analyzeJobFit = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.jobId)) {
        return res.status(400).json({ message: "Please provide a valid job id.", success: false });
    }

    try {
        const [user, job] = await Promise.all([
            User.findById(req.id).select("role profile.bio profile.skills").lean(),
            Job.findOne({ _id: req.params.jobId, ...buildOpenJobsFilter() })
                .select("title description requirements experienceLevel location jobType workMode")
                .lean(),
        ]);

        if (!user || user.role !== "student") {
            return res.status(403).json({ message: "Student access required.", success: false });
        }
        if (!job) {
            return res.status(404).json({ message: "Open job not found.", success: false });
        }

        const candidate = {
            bio: String(user.profile?.bio || "").slice(0, 4_000),
            skills: cleanStrings(user.profile?.skills),
        };
        if (!candidate.bio && candidate.skills.length === 0) {
            return res.status(400).json({
                message: "Add your bio or skills to your profile first so the agents have evidence to compare.",
                success: false,
            });
        }

        const configuredUrl = process.env.AI_SERVICE_URL || "http://127.0.0.1:8001";
        const serviceUrl = (/^https?:\/\//i.test(configuredUrl) ? configuredUrl : `http://${configuredUrl}`).replace(/\/+$/, "");
        const token = process.env.AI_SERVICE_TOKEN;
        if (!token) {
            return res.status(503).json({ message: "Career Copilot is not configured yet.", success: false });
        }

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 180_000);
        try {
            const response = await fetch(`${serviceUrl}/analyze`, {
                method: "POST",
                headers: { "Content-Type": "application/json", "X-CareerNest-Token": token },
                body: JSON.stringify({
                    candidate,
                    job: {
                        title: job.title,
                        description: String(job.description || "").slice(0, 12_000),
                        requirements: cleanStrings(job.requirements),
                        experience: job.experienceLevel || "",
                        location: job.location || "",
                        job_type: job.jobType || "",
                        work_mode: job.workMode || "",
                    },
                }),
                signal: controller.signal,
            });
            const result = await response.json().catch(() => ({}));
            if (!response.ok) {
                const status = response.status === 503 ? 503 : 502;
                return res.status(status).json({ message: result.detail || "Career Copilot could not complete this analysis.", success: false });
            }
            return res.status(200).json({ analysis: result, success: true });
        } catch (error) {
            if (error.name === "AbortError") {
                return res.status(504).json({ message: "Analysis took too long. Please try again.", success: false });
            }
            console.error("Career Copilot service unavailable:", error.message);
            return res.status(503).json({ message: "Career Copilot is temporarily unavailable.", success: false });
        } finally {
            clearTimeout(timeout);
        }
    } catch (error) {
        console.error("Career Copilot request failed:", error.message);
        return res.status(500).json({ message: "Could not prepare this analysis.", success: false });
    }
};
