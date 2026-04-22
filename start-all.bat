@echo off
echo Starting all services...

echo Starting Backend Main on port 8000...
start "Backend Main" cmd /k "cd /d %~dp0\backend && set PYTHONPATH=%~dp0\backend && py -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload"

timeout /t 3 /nobreak >nul

echo Starting Agent Risque on port 8003...
start "Agent Risque" cmd /k "cd /d %~dp0\backend && set PYTHONPATH=%~dp0\backend && py -m agents.risque_agent"

timeout /t 2 /nobreak >nul

echo Starting Agent Innovation on port 8005...
start "Agent Innovation" cmd /k "cd /d %~dp0\backend && set PYTHONPATH=%~dp0\backend && py -m agents.innovation_agent"

timeout /t 2 /nobreak >nul

echo Starting Agent Code Review on port 8006...
start "Agent Code Review" cmd /k "cd /d %~dp0\backend && set PYTHONPATH=%~dp0\backend && py -m agents.code_review_agent"

timeout /t 2 /nobreak >nul

echo Starting Agent Planning on port 8007...
start "Agent Planning" cmd /k "cd /d %~dp0\backend && set PYTHONPATH=%~dp0\backend && py -m agents.planning_agent"

timeout /t 2 /nobreak >nul

echo Starting Frontend on port 3001...
start "Frontend" cmd /k "cd /d %~dp0\frontend && npm run dev"

echo.
echo All services started! Press any key to exit this window...
pause >nul
