@echo off
title Thornkeep - Age of Embers (Dev)
cd /d "%~dp0"
npm run dev
if errorlevel 1 (
    echo.
    echo [ERROR] Dev server exited with an error.
    pause
)
