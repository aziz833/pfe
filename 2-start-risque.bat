@echo off
echo ==========================================
echo    STARTING AGENT RISQUE (Port 8003)
echo ==========================================
cd /d "%~dp0\backend"
set PYTHONPATH=%~dp0\backend
py -m uvicorn agent_risque.main:app --host 0.0.0.0 --port 8003 --reload
pause
