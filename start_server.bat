@echo off
title UNLOX - AI Gym & Fitness Assistant Local Server
cd /d "%~dp0"
echo Starting local server for AI Gym ^& Fitness Assistant...
echo Website URL: http://localhost:8000/#/overview
echo Press Ctrl+C in this window to stop the server.
echo.
start "" "http://localhost:8000/#/overview"
python -m http.server 8000
if errorlevel 1 (
  echo Python was not found. Opening index.html directly in your browser instead...
  start "" "%~dp0index.html"
)
pause
