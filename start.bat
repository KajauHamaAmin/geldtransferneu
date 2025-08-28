@echo off
chcp 65001 >nul
title Geldtransfer Tracker Pro - Starter

echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                🚀 GELDTRANSFER TRACKER PRO 🚀                ║
echo ║                                                              ║
echo ║              Version 2.0.0 - MySQL Edition                   ║
echo ║                                                              ║
echo ║              Entwickelt von Kajau Hama Amin                  ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

echo 📋 Überprüfe Voraussetzungen...
echo.

REM Prüfe ob Node.js installiert ist
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js ist nicht installiert!
    echo 📥 Bitte installieren Sie Node.js von: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

REM Prüfe ob MySQL läuft
echo 🔍 Prüfe MySQL-Verbindung...
curl -s http://localhost:3002/health/db >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ MySQL läuft bereits
    goto :start_app
)

echo ⚠️  MySQL läuft nicht - starte Docker-Services...
echo.

REM Prüfe ob Docker läuft
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker ist nicht installiert oder läuft nicht!
    echo 📥 Bitte starten Sie Docker Desktop
    echo.
    pause
    exit /b 1
)

echo 🐳 Starte MySQL über Docker...
docker-compose up -d mysql

echo ⏳ Warte auf MySQL-Start...
timeout /t 10 /nobreak >nul

echo 🔍 Prüfe MySQL-Status...
docker-compose ps mysql

echo.
echo 📊 Starte Datenbank-Setup...
npm run setup

:start_app
echo.
echo 🚀 Starte Geldtransfer Tracker Pro...
echo.

REM Dependencies installieren falls node_modules nicht existiert
if not exist "node_modules" (
    echo 📦 Installiere Dependencies...
    npm install
)

echo 🌐 Starte Server auf Port 3002...
echo 📱 Öffne http://localhost:3002 in deinem Browser
echo 👤 Login: admin / 1234
echo.

npm start

echo.
echo 🔌 Server gestoppt
pause
