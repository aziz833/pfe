@echo off
echo ==========================================
echo    STARTING FRONTEND (Port 3001)
echo ==========================================
cd /d "%~dp0\frontend"
npm run dev
pause
