import requests
import io
import wave
from PIL import Image

# 1. Create dummy image
img = Image.new('RGB', (100, 100), color='white')
img_byte_arr = io.BytesIO()
img.save(img_byte_arr, format='JPEG')
img_bytes = img_byte_arr.getvalue()

# 2. Create dummy wav
wav_byte_arr = io.BytesIO()
with wave.open(wav_byte_arr, 'wb') as wav_file:
    wav_file.setnchannels(1)
    wav_file.setsampwidth(2)
    wav_file.setframerate(16000)
    wav_file.writeframes(b'\x00\x00' * 16000) # 1 sec of silence
wav_bytes = wav_byte_arr.getvalue()

import json

def print_res(name, res):
    print(f"Testing {name}")
    try:
        data = res.json()
        with open("output.json", "w") as f:
            json.dump(data, f, indent=4)
        if "traceback" in data:
            print("ERROR DETAIL:", data.get("detail", "No detail"))
            with open("error_trace.txt", "a") as f:
                f.write(f"--- {name} ---\n")
                f.write(str(data.get("detail", "")) + "\n")
                f.write(str(data.get("traceback", "")) + "\n\n")
        else:
            print("SUCCESS")
    except Exception as e:
        print("RAW TEXT ERROR:", str(e))

# print_res("/detect-face", requests.post("http://localhost:8000/detect-face", files={"file": ("test.jpg", img_bytes, "image/jpeg")}))
print_res("/detect-voice", requests.post("http://localhost:8000/detect-voice", files={"file": ("test.wav", wav_bytes, "audio/wav")}))
# print_res("/detect-text", requests.post("http://localhost:8000/detect-text", json={
#     "text": "i am ver frustrated"
# }))
