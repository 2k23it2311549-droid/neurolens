from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
import traceback
from routers import face, voice, text, report
import logging
import os
from dotenv import load_dotenv

# Load backend .env for GEMINI_API_KEY
backend_env_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "backend", ".env")
load_dotenv(dotenv_path=backend_env_path)

if os.getenv("GEMINI_API_KEY"):
    os.environ["GEMINI_API_KEY"] = os.getenv("GEMINI_API_KEY").strip()

# Configure standard logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    handlers=[logging.StreamHandler()]
)
logger = logging.getLogger("api.main")

app = FastAPI(title="NeuroLens AI Service")

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Global exception: {exc}")
    return JSONResponse(
        status_code=500,
        content={"detail": str(exc), "traceback": traceback.format_exc()}
    )

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register Routers
app.include_router(face.router, tags=["Face Detection"])
app.include_router(voice.router, tags=["Voice Detection"])
app.include_router(text.router, tags=["Text Detection"])
app.include_router(report.router, tags=["Mental Risk Report Output"])
@app.get("/")
def root():
    logger.info("Health check endpoint pinged.")
    return {"message": "NeuroLens AI Service Running 🧠"}

@app.on_event("startup")
async def startup_event():
    logger.info("NeuroLens AI Service has started and routers are loaded.")
