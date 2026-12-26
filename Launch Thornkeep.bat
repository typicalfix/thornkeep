@echo off
title Thornkeep - Age of Embers
set "EXE=%~dp0release\Thornkeep - Age of Embers-win32-x64\Thornkeep - Age of Embers.exe"
if exist "%EXE%" (
    start "" "%EXE%"
) else (
    cd /d "%~dp0"
    npm start
)
