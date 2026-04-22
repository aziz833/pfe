@echo off
echo ==========================================
echo    STARTING BACKEND MAIN (Port 8000)
echo ==========================================
cd /d "%~dp0\backend"
set PYTHONPATH=%~dp0\backend
py -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
pause
