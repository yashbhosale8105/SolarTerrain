@echo off
echo ========================================
echo   SolarTerrain - Running All Tests
echo ========================================
echo.

echo [1/3] Running Backend Tests...
echo ----------------------------------------
python -m pytest test_*.py -v
if %errorlevel% neq 0 (
    echo Backend tests failed!
    exit /b 1
)
echo.

echo [2/3] Running Backend Complete Test...
echo ----------------------------------------
python test_backend_complete.py
if %errorlevel% neq 0 (
    echo Backend complete test failed!
    exit /b 1
)
echo.

echo [3/3] Running Frontend Tests...
echo ----------------------------------------
cd solarterrain-frontend
npm test -- --watchAll=false
if %errorlevel% neq 0 (
    echo Frontend tests failed!
    exit /b 1
)
cd ..

echo.
echo ========================================
echo   All tests completed successfully! ✓
echo ========================================
pause
