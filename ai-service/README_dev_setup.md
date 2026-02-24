# AI Service Development Setup

This document describes a lightweight, repeatable dev setup for the NeuroLens AI Service to avoid shipping a committed virtual environment and to keep dependencies isolated per developer.

Prerequisites
- Python 3.9+ (recommended 3.11)
- Node.js (for frontend) if you also edit the frontend
- Git

Backend setup (AI service)
- Optional: Do not commit venvs; use a clean environment per dev session.
- Create a virtual environment and install dependencies:
  - Using Python venv (Linux/macOS):
    - cd neurolens-main/ai-service
    - python3 -m venv venv
    - source venv/bin/activate
    - pip install -r requirements.txt
  - Using Windows PowerShell:
    - cd neurolens-main\ai-service
    - python -m venv venv
    - .\venv\Scripts\Activate.ps1
    - pip install -r requirements.txt
- Run the API:
  - uvicorn app:app --reload --port 8000 --host 0.0.0.0
- Tests:
  - pytest ai-service/tests

Frontend setup (optional)
- Ensure frontend API URL points to http://localhost:8000 for local testing
- Install dependencies and build as usual (frontend/README or package.json scripts apply)

Notes
- A committed virtual environment exists currently in ai-service/venv310, which is discouraged. This repo now includes helper scripts and a README to guide you through a clean setup.
- If you want, I can remove the committed venv from the repo in a follow-up patch and add an automated cleanup script.
