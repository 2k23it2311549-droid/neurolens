import os
import shutil
import numpy as np
import speech_recognition as sr
import logging
from fastapi import APIRouter, File, UploadFile
router = APIRouter()
logger = logging.getLogger("api.voice")

try:
    from transformers import pipeline
    classifier = pipeline("audio-classification", model="superb/wav2vec2-base-superb-er")
    logger.info("Audio Pipeline loaded successfully.")
except Exception as e:
    logger.error(f"Failed to load Audio Pipeline: {e}")
    classifier = None

UPLOAD_FOLDER = "temp_files"
# Ensure the upload directory exists at runtime
import subprocess
import os as _os
_os.makedirs(UPLOAD_FOLDER, exist_ok=True)

@router.post("/detect-voice")
async def detect_voice(file: UploadFile = File(...)):
    original_path = os.path.join(UPLOAD_FOLDER, file.filename or "recording.webm")
    # Track files to delete after processing
    paths_to_delete = [original_path]
    old_path = original_path

    try:
        with open(original_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        size = os.path.getsize(original_path)
        logger.info(f"Received audio: {file.filename} ({size} bytes)")

        # If input isn't WAV, try to convert to WAV for better STT compatibility
        if not original_path.lower().endswith('.wav'):
            converted_path = os.path.splitext(original_path)[0] + ".wav"
            if shutil.which('ffmpeg'):
                logger.info(f"Converting audio to WAV: {original_path} -> {converted_path}")
                result = subprocess.run(
                    ['ffmpeg', '-y', '-i', original_path, '-ar', '16000', '-ac', '1', converted_path],
                    stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True
                )
                if result.returncode == 0 and _os.path.exists(converted_path):
                    logger.info("Audio conversion successful.")
                    if old_path:
                        paths_to_delete.append(old_path)
                    original_path = converted_path
                    old_path = converted_path
                    paths_to_delete.append(original_path)
                else:
                    logger.warning(f"Audio conversion failed: {result.stderr}")
            else:
                logger.warning("FFmpeg not found; skipping audio conversion to WAV.")

        # Defaults
        emotion = "neutral"
        confidence = 0.70
        transcript = ""
        crisis_detected = False

        # Primary AI: Local HuggingFace Pipeline
        if classifier is not None:
            try:
                predictions = classifier(original_path)
                logger.info(f"Local Audio Model Predictions: {predictions}")
                if predictions and len(predictions) > 0:
                    top_pred = predictions[0]
                    label_map = {"neu": "neutral", "hap": "happy", "sad": "sad", "ang": "angry", "sur": "surprise", "fea": "fear"}
                    emotion = label_map.get(top_pred['label'], "neutral")
                    confidence = round(float(top_pred['score']), 2)
            except Exception as ml_err:
                logger.error(f"Transformers Inference Error: {ml_err}")
                
        # Optional Transcript & Crisis Keywords via system STT
        if not transcript:
            try:
                recognizer = sr.Recognizer()
                with sr.AudioFile(original_path) as source:
                    recognizer.adjust_for_ambient_noise(source, duration=0.3)
                    audio_data = recognizer.record(source)
                    transcript = recognizer.recognize_google(audio_data)
                    logger.info(f"STT Transcript: {transcript}")
            except Exception as stt_err:
                logger.warning(f"SpeechRecognition failed (likely due to format): {stt_err}")

        # Keyword Crisis Extraction
        if transcript and not crisis_detected:
            CRISIS_KEYWORDS = ["suicide", "kill myself", "want to die", "hopeless", "give up"]
            if any(k in transcript.lower() for k in CRISIS_KEYWORDS):
                crisis_detected = True

        logger.info(f"Final Voice Result: {emotion} ({confidence})")
        return {
            "emotion": emotion,
            "confidence": confidence,
            "transcript": transcript,
            "crisis": crisis_detected
        }

    except Exception as e:
        logger.error(f"Voice Processing Error: {e}")
        return {"emotion": "neutral", "confidence": 0.5, "transcript": "", "crisis": False}

    finally:
        # Clean up all temp files we touched
        for p in paths_to_delete:
            if os.path.exists(p):
                try:
                    os.remove(p)
                except:
                    pass
