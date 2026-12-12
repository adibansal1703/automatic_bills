@echo off
title Jewel Billing
echo ========================================================
echo        Starting Jewel Billing Application...
echo ========================================================
cd /d "%~dp0"

REM Open browser automatically after 1 second delay
timeout /t 1 /nobreak >nul
start "" "http://127.0.0.1:5173"

REM Start Vite preview server
npm run preview -- --port 5173 --host 127.0.0.1
