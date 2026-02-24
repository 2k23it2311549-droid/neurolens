from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, Dict, Any
import uuid
from datetime import datetime

router = APIRouter()


class ReportRequest(BaseModel):
    # Optional wrapper; allow extra fields for flat payloads (face, voice, text)
    data: Optional[Dict[str, Any]] = None
    class Config:
        extra = "allow"


class ReportResponse(BaseModel):
    success: bool
    report_id: str
    summary: str
    details: Optional[Dict[str, Any]] = None


@router.post("/generate-report", response_model=ReportResponse)
async def generate_report(req: ReportRequest):
    # Enhanced, aggregated report generation based on provided inputs.
    # Support both wrapped data: { data: { face: ..., voice: ..., text: ... } }
    # and flat payloads: { face: ..., voice: ..., text: ... }
    payload = req.dict()
    data = payload.get("data")
    if data is None:
        data = {}
        for key in ("face", "voice", "text"):
            if key in payload:
                data[key] = payload[key]
    if not data:
        raise HTTPException(status_code=400, detail="No data provided for report generation.")

    # Prepare structured sections if present
    sections = {}

    # Facial emotion data
    face = data.get("face") if isinstance(data, dict) else None
    if isinstance(face, dict):
        sections["facial_emotion"] = {
            "emotion": face.get("emotion"),
            "confidence": face.get("confidence"),
            "clinical_severity": face.get("clinical_severity"),
        }

    # Voice data
    voice = data.get("voice") if isinstance(data, dict) else None
    if isinstance(voice, dict):
        sections["voice_analysis"] = {
            "emotion": voice.get("emotion"),
            "transcript": voice.get("transcript"),
            "crisis": voice.get("crisis"),
        }

    # Text data
    text = data.get("text") if isinstance(data, dict) else None
    if isinstance(text, dict):
        sections["text_analysis"] = {
            "emotion": text.get("emotion"),
            "cognitive_distortions": text.get("cognitive_distortions"),
            "risk_flag": text.get("risk_flag"),
        }

    # Overall assessment
    # Heuristic scoring based on available indicators
    risk_score = 0
    # face severity levels: none=0, low=1, moderate=2, high=3
    if isinstance(face, dict):
        sev = face.get("clinical_severity", "none")
        risk_map = {"none": 0, "low": 1, "moderate": 2, "high": 3}
        risk_score += int(risk_map.get(str(sev), 0))
    if isinstance(voice, dict):
        if voice.get("crisis"):
            risk_score += 2
    if isinstance(text, dict):
        if text.get("risk_flag"):
            risk_score += 1

    if risk_score >= 4:
        overall_risk = "high"
    elif risk_score >= 2:
        overall_risk = "moderate"
    elif risk_score == 1:
        overall_risk = "low"
    else:
        overall_risk = "none"

    # Recommendations based on risk
    recommendations = []
    if overall_risk in ["high", "moderate"]:
        recommendations.append("Consider urgent outreach or crisis resources if applicable.")
        recommendations.append("Document and escalate according to local mental health protocols.")
    else:
        recommendations.append("Monitor and follow up with user as needed.")

    summary = (
        f"Integrated AI report generated on {datetime.utcnow().isoformat()} using provided data."
        if data
        else "Integrated AI report generated."
    )

    details = {
        "sections": sections,
        "overall_risk": overall_risk,
        "recommendations": recommendations,
        "generated_at_utc": datetime.utcnow().isoformat(),
    }

    return {
        "success": True,
        "report_id": str(uuid.uuid4()),
        "summary": summary,
        "details": details,
    }
