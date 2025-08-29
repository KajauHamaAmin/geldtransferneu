@echo off
chcp 65001 >nul
title Geldtransfer Tracker Pro - Status

echo.
echo ========================================
echo   Geldtransfer Tracker Pro v2.0.0
echo   Status-Übersicht
echo ========================================
echo.

REM Prüfe Node.js
echo 🔍 Prüfe Node.js...
node --version >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Node.js installiert:
    node --version
) else (
    echo ❌ Node.js nicht installiert
)

echo.

REM Prüfe Docker
echo 🔍 Prüfe Docker...
docker --version >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Docker installiert:
    docker --version
) else (
    echo ❌ Docker nicht installiert
)

echo.

REM Prüfe Docker Compose Services
echo 🔍 Prüfe Docker Services...
docker-compose ps 2>nul
if %errorlevel% neq 0 (
    echo ❌ Docker Compose nicht verfügbar
) else (
    echo ✅ Docker Compose verfügbar
)

echo.

REM Prüfe Ports
echo 🔍 Prüfe Ports...

REM Port 3002 (App)
netstat -an | findstr ":3002" >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Port 3002: Anwendung läuft
) else (
    echo ❌ Port 3002: Frei
)

REM Port 3306 (MySQL)
netstat -an | findstr ":3306" >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Port 3306: MySQL läuft
) else (
    echo ❌ Port 3306: Frei
)

REM Port 8080 (phpMyAdmin)
netstat -an | findstr ":8080" >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Port 8080: phpMyAdmin läuft
) else (
    echo ❌ Port 8080: Frei
)

echo.

REM Prüfe Anwendung
echo 🔍 Prüfe Anwendung...
curl -s http://localhost:3002/api/status >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Anwendung erreichbar: http://localhost:3002
) else (
    echo ❌ Anwendung nicht erreichbar
)

REM Prüfe Datenbank
echo 🔍 Prüfe Datenbank...
curl -s http://localhost:3002/health/db >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Datenbank-Health-Check erfolgreich
) else (
    echo ❌ Datenbank-Health-Check fehlgeschlagen
)

echo.
echo ========================================
echo   Status-Prüfung abgeschlossen
echo ========================================
echo.

pause
