@echo off
echo ========================================
echo   SolarTerrain - Starting All Services
echo ========================================
echo.

echo [1/2] Starting Backend Server (Port 8000)...
echo ----------------------------------------
start "SolarTerrain Backend" cmd /k "cd backend && python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000"
echo Backend server starting... (waiting 5 seconds)
timeout /t 5 /nobreak >nul

echo [2/2] Starting Frontend Server (Port 3000)...
echo ----------------------------------------
start "SolarTerrain Frontend" cmd /k "cd solarterrain-frontend && npm start"
echo Frontend server starting...

echo.
echo ========================================
echo   Services started successfully! ✓
echo ========================================
echo Backend: http://localhost:8000
echo Frontend: http://localhost:3000
echo.
echo Press any key to close this window...
pause >nul
