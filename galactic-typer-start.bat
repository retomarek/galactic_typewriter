@echo off
title Galactic Typer
echo.
echo   ========================================
echo     Galactic Typer wird gestartet...
echo   ========================================
echo.
echo   Der Browser oeffnet sich gleich.
echo   Dieses Fenster offen lassen!
echo   Zum Beenden: Fenster schliessen.
echo.
cd /d "%~dp0"
start "" "http://localhost:8080"
node server.js
