@echo off
echo =========================================
echo    Installing NeuroLens Dependencies...
echo =========================================

echo 1. Installing Backend (Node.js)...
cd backend
call npm install
cd ..

echo 2. Installing Frontend (React/Vite)...
cd frontend
call npm install
cd ..

echo 3. Installing AI Service (Python)...
cd ai-service
if not exist venv (
    echo Creating virtual environment...
    python -m venv venv
)
call venv\Scripts\activate
pip install -r requirements.txt
cd ..

echo =========================================
echo All dependencies installed successfully!
echo You can now run "start_all.bat"
echo =========================================
pause
