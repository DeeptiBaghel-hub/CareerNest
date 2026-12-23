import hmac
import logging
import os

from fastapi import FastAPI, Header, HTTPException
from dotenv import load_dotenv

from .graph import build_graph
from .schemas import AnalyzeRequest

logging.basicConfig(level=os.getenv("LOG_LEVEL", "INFO"))
load_dotenv()
logger = logging.getLogger("careernest.ai")
app = FastAPI(title="CareerNest Career Copilot", docs_url=None, redoc_url=None)


@app.get("/health")
def health():
    return {"ok": True}


@app.post("/analyze")
def analyze(body: AnalyzeRequest, x_careernest_token: str | None = Header(default=None)):
    expected = os.getenv("AI_SERVICE_TOKEN", "")
    if not expected or not x_careernest_token or not hmac.compare_digest(expected, x_careernest_token):
        raise HTTPException(status_code=401, detail="Unauthorized.")

    try:
        result = build_graph().invoke({
            "job": body.job.model_dump(),
            "candidate": body.candidate.model_dump(),
            "completed_agents": [],
        })
    except RuntimeError as exc:
        logger.error("AI service is not configured: %s", exc)
        raise HTTPException(status_code=503, detail="Career Copilot is not configured yet.") from exc
    except Exception as exc:
        logger.exception("Career Copilot graph run failed")
        raise HTTPException(status_code=502, detail="The AI analysis could not be completed. Please try again.") from exc

    return {
        "job_analysis": result["job_analysis"],
        "candidate_fit": result["candidate_fit"],
        "interview_plan": result["interview_plan"],
        "quality_review": result["quality_review"],
        "completed_agents": result["completed_agents"],
    }
