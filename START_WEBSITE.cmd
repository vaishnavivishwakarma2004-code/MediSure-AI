@echo off
cd /d "%~dp0"
echo Starting MediSure AI from "%CD%"
echo.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0run.ps1"
echo.
echo The server has stopped. Review any error above before c
