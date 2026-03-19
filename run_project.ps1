# ATSBoost AI Setup & Start Script

Write-Host "--- Starting ATSBoost AI Production Environment ---" -ForegroundColor Cyan

# 1. Start Backend
Write-Host "Launching Backend (FastAPI)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit -Command cd backend; python -m pip install -r requirements.txt; uvicorn main:app --reload --port 8000"

# 2. Start Frontend
Write-Host "Launching Frontend (Vite)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit -Command cd frontend; npm install; npm run dev"

Write-Host "----------------------------------------------------" -ForegroundColor Green
Write-Host "Backend running at: http://127.0.0.1:8000"
Write-Host "Frontend running at: http://localhost:5173"
Write-Host "Make sure MongoDB is running on localhost:27017"
Write-Host "----------------------------------------------------" -ForegroundColor Green
