@echo off
chcp 65001 >nul
title Geldtransfer Tracker Pro - Starter

echo.
echo ========================================
echo   Geldtransfer Tracker Pro v2.0.0
echo ========================================
echo.

REM Prüfe ob Node.js installiert ist
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js ist nicht installiert!
    echo Bitte installieren Sie Node.js von https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js gefunden: 
node --version

REM Prüfe ob MySQL läuft
echo.
echo 🔍 Prüfe MySQL-Status...
docker ps | findstr "geldtransfer_mysql" >nul 2>&1
if %errorlevel% neq 0 (
    echo ⚠️  MySQL läuft nicht. Starte MySQL...
    docker-compose up -d mysql
    timeout /t 10 /nobreak >nul
    echo ✅ MySQL gestartet
) else (
    echo ✅ MySQL läuft bereits
)

REM Führe Datenbank-Setup aus
echo.
echo 🗄️  Führe Datenbank-Setup aus...
npm run setup
if %errorlevel% neq 0 (
    echo ❌ Datenbank-Setup fehlgeschlagen!
    pause
    exit /b 1
)

REM Prüfe ob node_modules existiert
if not exist "node_modules" (
    echo.
    echo 📦 Installiere npm-Dependencies...
    npm install
    if %errorlevel% neq 0 (
        echo ❌ Installation fehlgeschlagen!
        pause
        exit /b 1
    )
)

echo.
echo 🚀 Starte Server...
echo.
echo 📍 Server läuft auf: http://localhost:3002
echo 🗄️  phpMyAdmin: http://localhost:8080
echo.
echo Drücken Sie Strg+C zum Beenden
echo.

npm start

pause
