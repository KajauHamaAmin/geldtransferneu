@echo off
chcp 65001 >nul
title Geldtransfer Tracker Pro - Stoppen

echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                🛑 GELDTRANSFER TRACKER PRO 🛑                ║
echo ║                                                              ║
echo ║                    Anwendung stoppen                          ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

echo 🔍 Stoppe alle Services...
echo.

REM Stoppe Node.js Prozesse auf Port 3002
echo 🚀 Stoppe Node.js Anwendung...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3002') do (
    echo 🔌 Beende Prozess PID: %%a
    taskkill /PID %%a /F >nul 2>&1
    if !errorlevel! equ 0 (
        echo ✅ Prozess erfolgreich beendet
    ) else (
        echo ❌ Prozess konnte nicht beendet werden
    )
)
echo.

REM Stoppe Docker Services
echo 🐳 Stoppe Docker Services...
docker-compose down 2>nul
if %errorlevel% equ 0 (
    echo ✅ Docker Services gestoppt
) else (
    echo ⚠️  Docker Services bereits gestoppt oder nicht verfügbar
)
echo.

REM Prüfe ob Ports frei sind
echo 🌐 Prüfe Port-Status...
echo Port 3002 (App): 
netstat -ano | findstr :3002 >nul 2>&1
if %errorlevel% equ 0 (
    echo ❌ Noch in Verwendung
) else (
    echo ✅ Frei
)

echo Port 3306 (MySQL): 
netstat -ano | findstr :3306 >nul 2>&1
if %errorlevel% equ 0 (
    echo ❌ Noch in Verwendung
) else (
    echo ✅ Frei
)

echo Port 8080 (phpMyAdmin): 
netstat -ano | findstr :8080 >nul 2>&1
if %errorlevel% equ 0 (
    echo ❌ Noch in Verwendung
) else (
    echo ✅ Frei
)
echo.

echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                        ✅ ABGESCHLOSSEN                      ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

echo 🎯 Alle Services wurden gestoppt!
echo.
echo 💡 Um die Anwendung neu zu starten:
echo    1. start.bat ausführen
echo    2. Oder manuell: npm start
echo.
echo 💡 Um den Status zu prüfen:
echo    status.bat ausführen
echo.

pause
