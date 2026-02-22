import requests
import json

print("--- Testing Text Endpoint ---")
try:
    res = requests.post("http://127.0.0.1:8000/detect-text", json={"text": "I feel stressed"})
    print(res.status_code, res.json())
except Exception as e:
    print("Text Failed:", e)

print("\n--- Testing Face Endpoint ---")
try:
    with open("app.py", "rb") as f:
        res = requests.post("http://127.0.0.1:8000/detect-face", files={"file": ("test.jpg", f, "image/jpeg")})
    print(res.status_code, res.json())
except Exception as e:
    print("Face Failed:", e)

print("\n--- Testing Voice Endpoint ---")
try:
    with open("app.py", "rb") as f:
        res = requests.post("http://127.0.0.1:8000/detect-voice", files={"file": ("test.wav", f, "audio/wav")})
    print(res.status_code, res.json())
except Exception as e:
    print("Voice Failed:", e)
