@echo off
title Galactic Typer
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo   Node.js fehlt auf diesem Computer.
  echo   Bitte von https://nodejs.org installieren und nochmal starten.
  echo.
  pause
  exit /b 1
)
echo.
echo   ========================================
echo     Galactic Typer wird gestartet...
echo   ========================================
echo.
echo   Der Browser oeffnet sich gleich.
echo   Dieses Fenster offen lassen!
echo   Zum Beenden: Fenster schliessen.
echo.
start "" "http://localhost:8080"
node server.js
if errorlevel 1 pause
