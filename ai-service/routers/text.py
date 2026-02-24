from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import traceback
import sys

router = APIRouter()

class TextRequest(BaseModel):
    text: str

try:
    from transformers import pipeline
    # Load model once on startup
    # j-hartmann/emotion-english-distilroberta-base predicts 7 emotions: anger, disgust, fear, joy, neutral, sadness, surprise
    print("Loading text emotion pipeline...", file=sys.stderr)
    emotion_classifier = pipeline("text-classification", model="j-hartmann/emotion-english-distilroberta-base", top_k=1)
    print("Loaded text emotion pipeline", file=sys.stderr)
    TEXT_AVAILABLE = True
except Exception as e:
    print(f"Warning: Text classification model could not load. {e}", file=sys.stderr)
    TEXT_AVAILABLE = False

# Heuristic lists for cognitive distortions
CD_KEYWORDS = {
    "all_or_nothing": ["always", "never", "every", "nobody", "none", "must", "ruined", "perfect"],
    "overgeneralization": ["everything", "nothing", "everyone"],
    "catastrophizing": ["disaster", "terrible", "awful", "horrible", "end of the world"],
    "should_statements": ["should", "ought", "must", "have to"]
}

def detect_distortions(text: str) -> list:
    text_lower = text.lower()
    distortions = []
    for cd_type, keywords in CD_KEYWORDS.items():
        for kw in keywords:
            if kw in text_lower:
                distortions.append(cd_type)
                break # count once per type
    return list(set(distortions))

@router.post("/detect-text")
async def detect_text(req: TextRequest):
    if not TEXT_AVAILABLE:
        import random
        emotions = ["happy", "sad", "angry", "neutral"]
        random_emotion = random.choice(emotions)
        random_confidence = round(random.uniform(0.5, 0.9), 4)
        
        return {
            "emotion": random_emotion,
            "confidence": random_confidence,
            "cognitive_distortions": [],
            "risk_flag": False,
            "fallback": True
        }
        
    try:
        text = req.text.strip()
        if not text:
            raise HTTPException(status_code=400, detail="Empty text.")

        results = emotion_classifier(text)
        # pipeline with top_k=1 returns [[{'label': 'joy', 'score': 0.99}]]
        if isinstance(results, list) and isinstance(results[0], list):
            prediction = results[0][0]
        elif isinstance(results, list) and len(results) > 0 and isinstance(results[0], dict):
            prediction = results[0]
        else:
            prediction = results
            
        label_map = {
            "joy": "happy",
            "sadness": "sad",
            "anger": "angry",
            "fear": "fear",
            "neutral": "neutral",
            "surprise": "surprise",
            "disgust": "disgust"
        }
        
        raw_emotion = prediction.get("label", "neutral")
        emotion = label_map.get(raw_emotion, "neutral")
        confidence = float(prediction.get("score", 0.0))
        
        distortions = detect_distortions(text)
        
        risk_flag = False
        if emotion in ["sad", "fear", "angry"] and confidence > 0.8:
            risk_flag = True
        
        # Check text length / depth for crisis
        if any(w in text.lower() for w in ["suicide", "kill myself", "end it all", "want to die"]):
            risk_flag = True

        return {
            "emotion": emotion,
            "confidence": round(confidence, 4),
            "cognitive_distortions": distortions,
            "risk_flag": risk_flag
        }

    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Text analysis error: {str(e)}")
