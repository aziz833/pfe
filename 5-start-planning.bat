@echo off
echo ==========================================
echo    STARTING AGENT PLANNING (Port 8007)
echo ==========================================
cd /d "%~dp0\backend"
set PYTHONPATH=%~dp0\backend
py -m uvicorn agents.agent_planning.main:app --host 0.0.0.0 --port 8007 --reload
pause
