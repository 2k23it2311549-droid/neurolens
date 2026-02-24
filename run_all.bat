@echo off
echo Starting NeuroLens Services...

echo Starting AI Service...
start cmd /k "cd ai-service && .\venv310\Scripts\activate.bat && pip install -r requirements.txt && python app.py"

echo Starting Backend...
start cmd /k "cd backend && npm start"

echo Starting Frontend...
start cmd /k "cd frontend && npm run dev"

echo All services are booting up in separate windows!
echo Once they are ready, you can access the frontend at http://localhost:5173
pause
