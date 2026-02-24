from fastapi import APIRouter, File, UploadFile, HTTPException
import traceback
import sys
import numpy as np
import cv2

router = APIRouter()

try:
    from transformers import pipeline
    from PIL import Image
    import io
    print("Loading HuggingFace face emotion pipeline...", file=sys.stderr)
    face_emotion_classifier = pipeline("image-classification", model="dima806/facial_emotions_image_detection")
    print("Loaded HF face pipeline successfully", file=sys.stderr)
    HF_FACE_AVAILABLE = True
except Exception as e:
    print(f"Warning: HF face pipeline could not load. {e}", file=sys.stderr)
    HF_FACE_AVAILABLE = False

@router.post("/detect-face")
async def detect_face(file: UploadFile = File(...)):
    if not HF_FACE_AVAILABLE:
        import random
        emotions = ["happy", "sad", "angry", "neutral"]
        random_emotion = random.choice(emotions)
        random_confidence = round(random.uniform(0.5, 0.9), 4)
        
        clinical_severity = "none"
        if random_emotion in ['sad', 'fear', 'angry', 'disgust']:
            clinical_severity = "moderate" if random_confidence < 0.8 else "high"

        return {
            "emotion": random_emotion,
            "confidence": random_confidence,
            "micro_expressions": [],
            "clinical_severity": clinical_severity,
            "fallback": True
        }
        
    try:
        contents = await file.read()
        try:
            image = Image.open(io.BytesIO(contents)).convert("RGB")
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid image file or empty buffer.")

        # Run HF analysis
        results = face_emotion_classifier(image)
        
        if not results:
            return {
                "emotion": "neutral",
                "confidence": 0.0,
                "micro_expressions": [],
                "clinical_severity": "none"
            }
            
        label_map = {
            "sad": "sad",
            "sadness": "sad",
            "disgust": "disgust",
            "angry": "angry", 
            "anger": "angry",
            "neutral": "neutral", 
            "fear": "fear", 
            "surprise": "surprise", 
            "happy": "happy",
            "joy": "happy"
        }
        
        raw_dominant = results[0]["label"].lower()
        dominant_emotion = label_map.get(raw_dominant, "neutral")
        confidence = float(results[0]["score"])
        
        # Extract secondary emotions
        micro_expressions = []
        for i in range(1, len(results)):
            em = label_map.get(results[i]["label"].lower(), results[i]["label"].lower())
            prob = float(results[i]["score"])
            if prob > 0.05:
                micro_expressions.append(em)
                
        # Heuristic mapping for severity
        if dominant_emotion in ['sad', 'fear', 'angry', 'disgust']:
            clinical_severity = "moderate" if confidence < 0.8 else "high"
        elif dominant_emotion in ['happy', 'surprise', 'neutral']:
            clinical_severity = "none"
        else:
            clinical_severity = "low"

        return {
            "emotion": dominant_emotion,
            "confidence": round(confidence, 4),
            "micro_expressions": micro_expressions,
            "clinical_severity": clinical_severity
        }

    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Face detection error: {str(e)}")
