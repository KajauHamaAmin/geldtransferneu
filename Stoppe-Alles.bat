@echo off
chcp 65001 >nul
echo.
echo ========================================
echo    🛑 GELDTRANSFER TRACKER STOPPEN
echo ========================================
echo.

REM Prüfe ob Docker läuft
echo 🔍 Prüfe Docker Status...
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker läuft nicht!
    echo.
    pause
    exit /b 1
)
echo ✅ Docker läuft!

REM Stoppe alle Services
echo 🛑 Stoppe alle Services...
docker-compose down
if %errorlevel% neq 0 (
    echo ❌ Services stoppen fehlgeschlagen!
    pause
    exit /b 1
)
echo ✅ Alle Services gestoppt!

REM Lösche ungenutzte Docker-Ressourcen
echo 🧹 Lösche ungenutzte Docker-Ressourcen...
docker system prune -f
if %errorlevel% neq 0 (
    echo ⚠️  Bereinigung fehlgeschlagen, aber Services sind gestoppt!
) else (
    echo ✅ Docker-System bereinigt!
)

echo.
echo ========================================
echo    ✅ ALLE SERVICES GESTOPPT!
echo ========================================
echo.
echo 💡 Tipp: Verwenden Sie "Starte-Alles.bat" um die Anwendung neu zu starten
echo.
pause
