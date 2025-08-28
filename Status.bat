@echo off
chcp 65001 >nul
title Geldtransfer Tracker Pro - Status

echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                📊 GELDTRANSFER TRACKER PRO 📊                ║
echo ║                                                              ║
echo ║                    Status-Übersicht                          ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

echo 🔍 Überprüfe System-Status...
echo.

REM Prüfe Node.js
echo 📋 Node.js Status:
node --version >nul 2>&1
if %errorlevel% equ 0 (
    for /f "tokens=*" %%i in ('node --version') do echo ✅ %%i
) else (
    echo ❌ Nicht installiert
)
echo.

REM Prüfe Docker
echo 🐳 Docker Status:
docker --version >nul 2>&1
if %errorlevel% equ 0 (
    for /f "tokens=*" %%i in ('docker --version') do echo ✅ %%i
) else (
    echo ❌ Nicht installiert oder läuft nicht
)
echo.

REM Prüfe Docker Services
echo 🔍 Docker Services Status:
docker-compose ps 2>nul
if %errorlevel% neq 0 (
    echo ❌ Docker Compose nicht verfügbar
) else (
    echo.
    echo 📊 Container Details:
    docker-compose ps --format "table {{.Name}}\t{{.Status}}\t{{.Ports}}"
)
echo.

REM Prüfe Ports
echo 🌐 Port-Status:
echo Port 3002 (App): 
netstat -ano | findstr :3002 >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ In Verwendung
) else (
    echo ❌ Frei
)

echo Port 3306 (MySQL): 
netstat -ano | findstr :3306 >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ In Verwendung
) else (
    echo ❌ Frei
)

echo Port 8080 (phpMyAdmin): 
netstat -ano | findstr :8080 >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ In Verwendung
) else (
    echo ❌ Frei
)
echo.

REM Prüfe App-Status
echo 🚀 Anwendungs-Status:
curl -s http://localhost:3002/api/status >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Anwendung läuft
    echo 📊 API-Status:
    curl -s http://localhost:3002/api/status
) else (
    echo ❌ Anwendung nicht erreichbar
)
echo.

REM Prüfe Datenbank-Status
echo 🗄️  Datenbank-Status:
curl -s http://localhost:3002/health/db >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Datenbank verbunden
) else (
    echo ❌ Datenbank nicht erreichbar
)
echo.

echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                        📋 ZUSAMMENFASSUNG                    ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

echo 🎯 Nächste Schritte:
echo.
echo 1️⃣  Falls MySQL nicht läuft: start.bat ausführen
echo 2️⃣  Falls App nicht läuft: npm start
echo 3️⃣  Falls Probleme: Logs prüfen
echo 4️⃣  Browser öffnen: http://localhost:3002
echo.

echo 📞 Bei Problemen:
echo - Docker Desktop starten
echo - Ports prüfen (3002, 3306, 8080)
echo - Logs: docker-compose logs
echo - Status: docker-compose ps
echo.

pause
