@echo off
echo =========================================
echo       Starting NeuroLens Services...
echo =========================================

echo Starting Backend (Port 5000)...
start "NeuroLens Backend" cmd /k "cd backend && npm run dev"

echo Starting AI Service (Port 8000)...
start "NeuroLens AI Service" cmd /k "cd ai-service && if exist venv\Scripts\activate (call venv\Scripts\activate) else (echo No venv found, starting without venv) && uvicorn app:app --host 0.0.0.0 --port 8000 --reload"

echo Starting Frontend (Port 5173)...
start "NeuroLens Frontend" cmd /k "cd frontend && npm run dev"

echo All services are starting up in separate terminal windows!
