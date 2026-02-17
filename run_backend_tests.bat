@echo off
echo ========================================
echo   SolarTerrain - Running Backend Tests
echo ========================================
echo.

echo [1/6] Testing Backend Complete Functionality...
echo ----------------------------------------
python test_backend_complete.py
if %errorlevel% neq 0 (
    echo Backend complete test failed!
    exit /b 1
)
echo.

echo [2/6] Testing Backend Responses...
echo ----------------------------------------
python test_backend_response.py
if %errorlevel% neq 0 (
    echo Backend response test failed!
    exit /b 1
)
echo.

echo [3/6] Testing Backend with Authentication...
echo ----------------------------------------
python test_backend_with_auth.py
if %errorlevel% neq 0 (
    echo Backend auth test failed!
    exit /b 1
)
echo.

echo [4/6] Testing Model Loading...
echo ----------------------------------------
python test_model_loading.py
if %errorlevel% neq 0 (
    echo Model loading test failed!
    exit /b 1
)
echo.

echo [5/6] Testing Predictions...
echo ----------------------------------------
python test_predict.py
if %errorlevel% neq 0 (
    echo Prediction test failed!
    exit /b 1
)
echo.

echo [6/6] Testing Prediction Endpoints...
echo ----------------------------------------
python test_predictions_endpoint.py
if %errorlevel% neq 0 (
    echo Prediction endpoint test failed!
    exit /b 1
)
echo.

echo ========================================
echo   Backend tests completed successfully! ✓
echo ========================================
pause
