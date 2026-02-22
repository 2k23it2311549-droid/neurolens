import os
import logging
from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional

router = APIRouter()
logger = logging.getLogger("api.report")

class ReportRequest(BaseModel):
    face_emotion: str
    voice_emotion: str
    recent_chat_summary: Optional[str] = None
    face_severity: Optional[str] = "none"
    face_micro_expressions: Optional[list] = []
    text_emotion: Optional[str] = "neutral"
    text_cognitive_distortions: Optional[list] = []
    text_risk_flag: Optional[bool] = False
    voice_transcript: Optional[str] = None

@router.post("/generate-report")
async def generate_report(req: ReportRequest):
    try:
        api_key = os.environ.get("GEMINI_API_KEY")
        if not api_key:
            return {"success": False, "error": "Gemini API Key missing in AI service"}

        try:
            from google import genai
            from google.genai import types
        except ImportError:
            return {"success": False, "error": "google-generativeai package not installed"}

        client = genai.Client(api_key=api_key)
        
        micro_exp_str = ", ".join(req.face_micro_expressions) if req.face_micro_expressions else "None detected"
        distort_str = ", ".join(req.text_cognitive_distortions) if req.text_cognitive_distortions else "None detected"
        transcript_str = f'"{req.voice_transcript}"' if req.voice_transcript else "Not available"

        prompt = f"""
        You are an expert AI Mental Wellness Analyst for the 'NeuroLens' platform.
        A user has just completed a multisensory wellness scan. 
        
        === EXTRACTED CLINICAL DATA ===
        Current Detected Face Expression: {req.face_emotion}
        Facial Clinical Severity: {req.face_severity}
        Detected Micro-expressions: {micro_exp_str}
        
        Current Detected Vocal Tone: {req.voice_emotion}
        Voice Transcript: {transcript_str}
        
        Journal/Text Emotion: {req.text_emotion}
        Detected Cognitive Distortions: {distort_str}
        Elevated Risk Flag: {req.text_risk_flag}
        
        Recent Check-in context: {req.recent_chat_summary or 'No chat context provided.'}
        ===============================
        
        Analyze these inputs cohesively. Act as a compassionate but highly analytical psychologist.
        1. Is there a discrepancy between their facial expression (including micro-expressions) and vocal tone? What might this combination indicate about their hidden emotional state?
        2. Give a brief, empathetic summary of their current mental state, noting any significant cognitive distortions or severity levels if present. Cross-reference the voice transcript and journal emotion if available.
        3. Provide 3 actionable, highly specific preventative care recommendations based on this exact combination of data.
        
        If Elevated Risk Flag is True, prioritize immediate grounding and safety planning.

        Keep the tone professional, comforting, and analytical. Format with markdown headers and bullet points. Never give formal medical diagnoses.
        """

        logger.info(f"Generating Enhanced NeuroLens report for Face: {req.face_emotion} | Voice: {req.voice_emotion} | Text: {req.text_emotion}")

        response = await client.aio.models.generate_content(
            model='gemini-1.5-flash',
            contents=prompt,
        )

        return {"success": True, "report": response.text}

    except Exception as e:
        logger.error(f"Failed to generate multimodal report: {e}")
        return {"success": False, "error": str(e)}

