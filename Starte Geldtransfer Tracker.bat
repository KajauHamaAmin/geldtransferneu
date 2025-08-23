@echo off
chcp 65001 >nul
title 🚀 Geldtransfer Tracker
color 0A

echo.
echo ========================================
echo   🚀 GELDTRANSFER TRACKER STARTEN
echo ========================================
echo.
echo 🎯 Starte die Desktop-Anwendung...
echo 📊 Alle Funktionen wie in der ursprünglichen index-Datei
echo 🔒 Admin-Login: admin / 1234
echo.

:: Prüfe ob Node.js installiert ist
echo 🔍 Prüfe Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js ist nicht installiert!
    echo 📥 Lade Node.js herunter...
    start https://nodejs.org/en/download/
    echo.
    echo ⏳ Installiere Node.js und starte das Skript erneut.
    pause
    exit /b 1
)
echo ✅ Node.js ist installiert

:: Prüfe ob Electron installiert ist
echo 🔍 Prüfe Electron...
if not exist "node_modules\electron" (
    echo 📦 Installiere Electron...
    npm install electron --save-dev
    if %errorlevel% neq 0 (
        echo ❌ Fehler beim Installieren von Electron
        pause
        exit /b 1
    )
)
echo ✅ Electron ist installiert

:: Starte die App
echo 🚀 Starte Geldtransfer Tracker...
echo.
echo ⏳ Die Anwendung wird geöffnet...
echo 📱 Alle Funktionen sind verfügbar:
echo    - Dashboard mit Western Union, Ria, MoneyGram
echo    - Transfers verwalten
echo    - Dropouts verwalten
echo    - Benutzer verwalten
echo    - PDF-Export
echo    - Schichtende-Protokoll Export
echo    - Alle ursprünglichen Features
echo.

:: Kurze Pause
timeout /t 3 /nobreak >nul

:: Starte die App
start "Geldtransfer Tracker" cmd /k "cd /d %~dp0 && npm start"

echo.
echo ========================================
echo   🎉 APP WIRD GESTARTET!
echo ========================================
echo.
echo ✅ Desktop-Anwendung wird geöffnet
echo ✅ Alle ursprünglichen Funktionen verfügbar
echo ✅ Keine MongoDB-Services nötig
echo.
echo 🚀 Viel Erfolg mit deinem Geldtransfer Tracker!
echo.
echo Drücke eine beliebige Taste zum Beenden...
pause >nul
