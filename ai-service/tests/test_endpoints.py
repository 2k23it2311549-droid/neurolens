import requests
import json
import base64
import os

BASE_URL = "http://localhost:8000"

def test_text_endpoint():
    print("Testing Text Endpoint...")
    url = f"{BASE_URL}/detect-text"
    payload = {"text": "I feel so anxious and terrible today. Nothing is going right."}
    try:
        response = requests.post(url, json=payload)
        print(f"Status: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
    except Exception as e:
        print(f"Failed to test text endpoint: {e}")

def test_face_endpoint():
    print("\nTesting Face Endpoint...")
    url = f"{BASE_URL}/detect-face"
    
    # Check if dummy image exists
    img_path = "dummy_face.jpg"
    if not os.path.exists(img_path):
        # Create a small blank image for testing if none exists
        from PIL import Image
        img = Image.new('RGB', (100, 100), color = 'red')
        img.save(img_path)
        
    try:
        with open(img_path, "rb") as f:
            files = {"file": ("dummy_face.jpg", f, "image/jpeg")}
            response = requests.post(url, files=files)
            print(f"Status: {response.status_code}")
            print(f"Response: {json.dumps(response.json(), indent=2)}")
    except Exception as e:
        print(f"Failed to test face endpoint: {e}")

def test_voice_endpoint():
    print("\nTesting Voice Endpoint...")
    url = f"{BASE_URL}/detect-voice"
    
    audio_path = "dummy_audio.wav"
    if not os.path.exists(audio_path):
        # Create a simple dummy wav file
        import wave
        with wave.open(audio_path, 'wb') as wav:
            wav.setnchannels(1)
            wav.setsampwidth(2)
            wav.setframerate(16000)
            wav.writeframes(b'\x00\x00' * 16000) # 1 second of silence
            
    try:
        with open(audio_path, "rb") as f:
            files = {"file": ("dummy_audio.wav", f, "audio/wav")}
            response = requests.post(url, files=files)
            print(f"Status: {response.status_code}")
            print(f"Response: {json.dumps(response.json(), indent=2)}")
    except Exception as e:
        print(f"Failed to test voice endpoint: {e}")

if __name__ == "__main__":
    import time
    print("Wait a few seconds for server to be fully ready...")
    time.sleep(2)
    test_text_endpoint()
    
    # Try testing face, will install PIL if needed to create dummy img
    try:
        from PIL import Image
        test_face_endpoint()
    except ImportError:
        print("\nSkipping face endpoint test due to missing Pillow. Install with: pip install Pillow")
        
    test_voice_endpoint()
