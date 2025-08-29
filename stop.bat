@echo off
chcp 65001 >nul
title Geldtransfer Tracker Pro - Stoppen

echo.
echo ========================================
echo   Geldtransfer Tracker Pro v2.0.0
echo   Services stoppen
echo ========================================
echo.

REM Stoppe Node.js-Prozesse auf Port 3002
echo 🔍 Stoppe Anwendung auf Port 3002...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3002"') do (
    echo Stoppe Prozess PID: %%a
    taskkill /PID %%a /F >nul 2>&1
)

echo ✅ Anwendung gestoppt

echo.

REM Stoppe Docker Compose Services
echo 🐳 Stoppe Docker Services...
docker-compose down 2>nul
if %errorlevel% equ 0 (
    echo ✅ Docker Services gestoppt
) else (
    echo ⚠️  Docker Compose nicht verfügbar oder bereits gestoppt
)

echo.

REM Prüfe ob Ports frei sind
echo 🔍 Prüfe Ports...

timeout /t 3 /nobreak >nul

REM Port 3002
netstat -an | findstr ":3002" >nul 2>&1
if %errorlevel% equ 0 (
    echo ❌ Port 3002: Noch belegt
) else (
    echo ✅ Port 3002: Frei
)

REM Port 3306
netstat -an | findstr ":3306" >nul 2>&1
if %errorlevel% equ 0 (
    echo ❌ Port 3306: Noch belegt
) else (
    echo ✅ Port 3306: Frei
)

REM Port 8080
netstat -an | findstr ":8080" >nul 2>&1
if %errorlevel% equ 0 (
    echo ❌ Port 8080: Noch belegt
) else (
    echo ✅ Port 8080: Frei
)

echo.
echo ========================================
echo   Alle Services gestoppt
echo ========================================
echo.

pause
