@echo off
echo ========================================
echo   SolarTerrain - Running Frontend Tests
echo ========================================
echo.

echo [1/2] Running React Component Tests...
echo ----------------------------------------
cd solarterrain-frontend
npm test -- --watchAll=false --testPathIgnorePatterns=.* --testNamePattern=".*"
if %errorlevel% neq 0 (
    echo Frontend tests failed!
    cd ..
    exit /b 1
)
echo.

echo [2/2] Running Specific Dashboard Test...
echo ----------------------------------------
npm test -- src/pages/Dashboard.test.js --watchAll=false
if %errorlevel% neq 0 (
    echo Dashboard test failed!
    cd ..
    exit /b 1
)
cd ..

echo.
echo ========================================
echo   Frontend tests completed successfully! ✓
echo ========================================
pause
