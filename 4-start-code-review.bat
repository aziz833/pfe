@echo off
echo ==========================================
echo    STARTING AGENT CODE REVIEW (Port 8006)
echo ==========================================
cd /d "%~dp0\backend"
set PYTHONPATH=%~dp0\backend
py -m uvicorn agents.agent_code_review.main:app --host 0.0.0.0 --port 8006 --reload
pause
