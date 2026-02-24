# NeuroLens AI Service - Developed by Mohit Yadav
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import face, voice, text, report

app = FastAPI(title="NeuroLens AI Service", version="2.0.0")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(face.router)
app.include_router(voice.router)
app.include_router(text.router)
app.include_router(report.router)

@app.get("/")
def read_root():
    return {"message": "NeuroLens Local AI Service is running."}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
