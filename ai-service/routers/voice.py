from fastapi import APIRouter, File, UploadFile, HTTPException
import traceback
import sys
import tempfile
import os

router = APIRouter()

try:
    import librosa
    import torch
    import numpy as np
    from transformers import pipeline, WhisperProcessor, WhisperForConditionalGeneration
    
    print("Loading Voice pipeline...", file=sys.stderr)
    # 1. Pipeline for Emotion
    audio_emotion_classifier = pipeline(
        "audio-classification", 
        model="ehcalabres/wav2vec2-lg-xlsr-en-speech-emotion-recognition"
    )
    
    # 2. Whisper for Transcription
    whisper_processor = WhisperProcessor.from_pretrained("openai/whisper-tiny")
    whisper_model = WhisperForConditionalGeneration.from_pretrained("openai/whisper-tiny")
    print("Loaded Voice pipelines successfully", file=sys.stderr)
    VOICE_AVAILABLE = True
except Exception as e:
    print(f"Warning: Voice models could not load. {e}", file=sys.stderr)
    VOICE_AVAILABLE = False

@router.post("/detect-voice")
async def detect_voice(file: UploadFile = File(...)):
    if not VOICE_AVAILABLE:
        import random
        emotions = ["happy", "sad", "angry", "neutral"]
        random_emotion = random.choice(emotions)
        random_confidence = round(random.uniform(0.5, 0.9), 4)

        return {
            "emotion": random_emotion,
            "confidence": random_confidence,
            "transcript": "Audio analysis disabled (fallback).",
            "crisis": False,
            "fallback": True
        }
        
    temp_path = ""
    try:
        # Save uploaded file temporarily
        suffix = os.path.splitext(file.filename)[1] or ".webm"
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            tmp.write(await file.read())
            temp_path = tmp.name

        # Load audio using librosa at 16kHz
        speech, sr = librosa.load(temp_path, sr=16000)
        
        # 1. Get Transcript via Whisper (do this first to check for crisis keywords)
        input_features = whisper_processor(speech, sampling_rate=16000, return_tensors="pt").input_features
        predicted_ids = whisper_model.generate(input_features)
        transcript = whisper_processor.batch_decode(predicted_ids, skip_special_tokens=True)[0].strip()

        # 2. Get Emotion via wav2vec2
        emotion_results = audio_emotion_classifier(speech)
        top_emotion_dict = emotion_results[0]
        
        raw_emotion = top_emotion_dict["label"]
        confidence = float(top_emotion_dict["score"])

        # Map to common emotions supported by the backend
        label_map = {
            "happy": "happy",
            "sad": "sad",
            "angry": "angry",
            "fearful": "fear",
            "disgust": "disgust",
            "surprise": "surprise",
            "neutral": "neutral"
        }
        emotion = label_map.get(raw_emotion, "neutral")

        # 3. Crisis Heuristics
        crisis = False
        if emotion in ["sad", "fear", "angry"] and confidence > 0.8:
            keywords = ["suicide", "kill", "die", "harm", "end it"]
            if any(k in transcript.lower() for k in keywords):
                crisis = True

        return {
            "emotion": emotion,
            "confidence": round(confidence, 4),
            "transcript": transcript,
            "crisis": crisis
        }

    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Voice analysis error: {str(e)}")
    finally:
        if temp_path and os.path.exists(temp_path):
            try:
                os.remove(temp_path)
            except:
                pass
