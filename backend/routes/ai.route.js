import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import { analyzeJobFit } from "../controllers/ai.controller.js";

const router = express.Router();
router.post("/jobs/:jobId/copilot", isAuthenticated, analyzeJobFit);

export default router;
