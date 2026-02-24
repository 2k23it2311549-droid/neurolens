#!/usr/bin/env bash
set -euo pipefail

# Lightweight dev environment bootstrap for the AI service
VENV_DIR="venv"
if [ -d "$VENV_DIR" ]; then
  echo "Virtualenv '$VENV_DIR' already exists. Activating..."
else
  echo "Creating virtual environment..."
  python3 -m venv "$VENV_DIR"
fi

source "$VENV_DIR/bin/activate"
echo "Installing dependencies..."
pip install -r requirements.txt
echo "Dev environment ready. Run: uvicorn app:app --reload --port 8000 --host 0.0.0.0"
