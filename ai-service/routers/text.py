import logging
sia = None
from pydantic import BaseModel
from fastapi import APIRouter

router = APIRouter()
logger = logging.getLogger("api.text")
try:
    import nltk
    from nltk.sentiment.vader import SentimentIntensityAnalyzer
    try:
        nltk.data.find('sentiment/vader_lexicon.zip')
    except LookupError:
        logger.info("Downloading VADER lexicon...")
        nltk.download('vader_lexicon', quiet=True)
    sia = SentimentIntensityAnalyzer()
except ImportError:
    logger.warning("NLTK not found. Text emotion detection will fallback to neutral.")

# Load HuggingFace Text Pipeline
text_classifier = None
try:
    from transformers import pipeline
    text_classifier = pipeline("text-classification", model="j-hartmann/emotion-english-distilroberta-base")
    logger.info("Text Classification Pipeline loaded successfully.")
except Exception as e:
    logger.error(f"Failed to load Text Pipeline: {e}")

class TextRequest(BaseModel):
    text: str

@router.post("/detect-text")
async def detect_text(request: TextRequest):
    try:
        text = request.text.strip()
        if not text:
            return {"emotion": "neutral", "confidence": 1.0}

        logger.info(f"Received Text for Analysis: '{text}'")
        
        global sia
        if sia is None:
            logger.warning("VADER sia not loaded — returning neutral fallback.")
            return {"emotion": "neutral", "confidence": 0.5}

        # Primary AI (Local HuggingFace NLP Pipeline)
        if text_classifier is not None:
            try:
                # The model returns labels: anger, disgust, fear, joy, neutral, sadness, surprise
                predictions = text_classifier(text)
                logger.info(f"Local Text Model Predictions: {predictions}")
                if predictions and len(predictions) > 0:
                    top_pred = predictions[0]
                    label_map = {
                        "neutral": "neutral", 
                        "joy": "happy", 
                        "sadness": "sad", 
                        "anger": "angry", 
                        "surprise": "surprise", 
                        "fear": "fear",
                        "disgust": "disgust"
                    }
                    emotion = label_map.get(top_pred['label'], "neutral")
                    confidence = round(float(top_pred['score']), 2)
                    
                    return {
                        "emotion": emotion,
                        "confidence": confidence,
                        "cognitive_distortions": [],
                        "risk_flag": False # Rule-based risk flag check will happen below if we want, but for now just return the emotion
                    }
            except Exception as ml_err:
                logger.error(f"Transformers Inference Error: {ml_err}")

        # --- FALLBACK: VADER Lexicon ---
        if sia:
            logger.info("Falling back to local VADER analysis...")
            scores = sia.polarity_scores(text)
            compound = scores['compound']
            emotion = "neutral"
            
            lower_text = text.lower()
            
            # 1. Force explicit keyword detection first (bypasses weak vague compound scores)
            if any(w in lower_text for w in ["angry", "mad", "furious", "hate", "rage", "frustrated", "annoyed", "pissed", "upset"]):
                emotion = "angry"
            elif any(w in lower_text for w in ["scared", "afraid", "terrified", "panic", "anxious", "fear", "worried", "nervous"]):
                emotion = "fear"
            elif any(w in lower_text for w in ["sad", "depressed", "miserable", "crying", "tears", "hopeless", "lonely", "down"]):
                emotion = "sad"
            
            # 2. If no strong keywords, rely on VADER compound sentiment
            if emotion == "neutral":
                if compound >= 0.25:
                    emotion = "happy"
                elif compound <= -0.15:
                    emotion = "sad" # Default negative if no specific keyword matched
            confidence = abs(compound)
            if emotion == "neutral":
                confidence = 1.0 - abs(compound)
                
            confidence = round(confidence, 2)
            if confidence < 0.5:
                confidence = 0.5 + (confidence / 2)
                
            logger.info(f"Fallback Text Result: {emotion} (conf: {confidence}, comp: {compound})")
            return {"emotion": emotion, "confidence": confidence, "cognitive_distortions": [], "risk_flag": False}
        else:
            return {"emotion": "neutral", "confidence": 0.5, "cognitive_distortions": [], "risk_flag": False}

    except Exception as e:
        logger.error(f"Text Processing Error: {e}")
        return {"emotion": "neutral", "confidence": 0.5}
