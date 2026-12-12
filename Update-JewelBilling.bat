@echo off
title Update Jewel Billing
echo ========================================================
echo        Updating Jewel Billing Application...
echo ========================================================
cd /d "%~dp0"

REM Check if git is installed
where git >nul 2>nul
if %errorlevel% equ 0 (
    echo Fetching latest updates from Git...
    git pull
) else (
    echo Git not detected. Rebuilding local production bundle...
)

echo Building production assets...
npm run build

echo.
echo ========================================================
echo        Update completed successfully!
echo ========================================================
echo Please restart the app or refresh your browser.
pause
