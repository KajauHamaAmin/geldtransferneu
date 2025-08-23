@echo off
chcp 65001 >nul
title 🚀 Geldtransfer Tracker - Einfache Version
color 0A

echo.
echo ========================================
echo   🚀 GELDTRANSFER TRACKER EINFACH
echo ========================================
echo.
echo 🎯 Starte die einfache Version...
echo 📊 Alle Daten werden lokal gespeichert
echo 🔒 Admin-Login: admin / 1234
echo ✅ Keine Datenbank nötig
echo.
echo ⏳ Die Anwendung wird geöffnet...
echo.

start "Geldtransfer Tracker Einfach" cmd /k "cd /d %~dp0 && electron main.js"

echo.
echo ========================================
echo   🎉 EINFACHE VERSION WIRD GESTARTET!
echo ========================================
echo.
echo ✅ Anwendung wird geöffnet
echo ✅ Alle ursprünglichen Funktionen verfügbar
echo ✅ Keine MongoDB-Services nötig
echo.
echo 🚀 Viel Erfolg mit deinem Geldtransfer Tracker!
echo.
pause
