@echo off
echo ==========================================
echo    STARTING AGENT INNOVATION (Port 8005)
echo ==========================================
cd /d "%~dp0\backend"
set PYTHONPATH=%~dp0\backend
py -m uvicorn agents.agent_innovation.main:app --host 0.0.0.0 --port 8005 --reload
pause
