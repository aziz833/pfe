@echo off
echo ==========================================
echo    NETINFO - Starting All Services
echo ==========================================
echo.

set BASE_DIR=%~dp0
set BACKEND_DIR=%BASE_DIR%backend
set FRONTEND_DIR=%BASE_DIR%frontend

REM Kill existing processes
taskkill /F /IM python.exe 2>nul
taskkill /F /IM py.exe 2>nul
taskkill /F /IM node.exe 2>nul
timeout /t 2 /nobreak >nul

echo [1/6] Starting Backend Main on port 8000...
start "Backend :8000" cmd /k "cd /d "%BACKEND_DIR%" && set PYTHONPATH=%BACKEND_DIR% && py -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload"
timeout /t 3 /nobreak >nul

echo [2/6] Starting Agent Risque on port 8003...
start "Agent Risque :8003" cmd /k "cd /d "%BACKEND_DIR%" && set PYTHONPATH=%BACKEND_DIR% && py -m uvicorn agent_risque.main:app --host 0.0.0.0 --port 8003 --reload"
timeout /t 2 /nobreak >nul

echo [3/6] Starting Agent Innovation on port 8005...
start "Agent Innovation :8005" cmd /k "cd /d "%BACKEND_DIR%" && set PYTHONPATH=%BACKEND_DIR% && py -m uvicorn agents.agent_innovation.main:app --host 0.0.0.0 --port 8005 --reload"
timeout /t 2 /nobreak >nul

echo [4/6] Starting Agent Code Review on port 8006...
start "Agent Code Review :8006" cmd /k "cd /d "%BACKEND_DIR%" && set PYTHONPATH=%BACKEND_DIR% && py -m uvicorn agents.agent_code_review.main:app --host 0.0.0.0 --port 8006 --reload"
timeout /t 2 /nobreak >nul

echo [5/6] Starting Agent Planning on port 8007...
start "Agent Planning :8007" cmd /k "cd /d "%BACKEND_DIR%" && set PYTHONPATH=%BACKEND_DIR% && py -m uvicorn agents.agent_planning.main:app --host 0.0.0.0 --port 8007 --reload"
timeout /t 2 /nobreak >nul

echo [6/6] Starting Frontend on port 3001...
start "Frontend :3001" cmd /k "cd /d "%FRONTEND_DIR%" && npm run dev"
timeout /t 2 /nobreak >nul

echo.
echo ==========================================
echo    All services started successfully!
echo ==========================================
echo.
echo Access the dashboard at: http://127.0.0.1:3001
echo.
echo Press any key to close this window...
pause >nul
