@echo off
chcp 65001 >nul
echo.
echo ========================================
echo    🚀 GELDTRANSFER TRACKER STARTEN
echo ========================================
echo.

REM Prüfe ob Docker läuft
echo 🔍 Prüfe Docker Status...
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker läuft nicht!
    echo.
    echo Bitte starten Sie Docker Desktop und versuchen Sie es erneut.
    echo.
    pause
    exit /b 1
)
echo ✅ Docker läuft!

REM Prüfe ob Container bereits laufen
echo 🔍 Prüfe laufende Container...
docker-compose ps | findstr "Up" >nul 2>&1
if %errorlevel% equ 0 (
    echo ⚠️  Es laufen bereits Container!
    echo.
    echo Möchten Sie diese stoppen und neu starten? (j/n)
    set /p choice=
    if /i "%choice%"=="j" (
        echo 🛑 Stoppe laufende Container...
        docker-compose down
        timeout /t 3 >nul
    ) else (
        echo ❌ Start abgebrochen!
        pause
        exit /b 1
    )
)

REM Prüfe ob alle Dateien vorhanden sind
echo 🔍 Prüfe Projektdateien...
if not exist "server.js" (
    echo ❌ server.js fehlt!
    pause
    exit /b 1
)
if not exist "frontend\index.html" (
    echo ❌ frontend\index.html fehlt!
    pause
    exit /b 1
)
if not exist "docker-compose.yml" (
    echo ❌ docker-compose.yml fehlt!
    pause
    exit /b 1
)
if not exist "Dockerfile" (
    echo ❌ Dockerfile fehlt!
    pause
    exit /b 1
)
echo ✅ Alle Dateien vorhanden!

REM Baue und starte die Anwendung
echo 🏗️  Baue Docker Images...
docker-compose build
if %errorlevel% neq 0 (
    echo ❌ Build fehlgeschlagen!
    pause
    exit /b 1
)
echo ✅ Build erfolgreich!

echo 🚀 Starte Services...
docker-compose up -d
if %errorlevel% neq 0 (
    echo ❌ Services starten fehlgeschlagen!
    pause
    exit /b 1
)
echo ✅ Services gestartet!

REM Warte auf MySQL
echo ⏳ Warte auf MySQL...
:wait_mysql
docker-compose exec -T mysql mysqladmin ping -h localhost >nul 2>&1
if %errorlevel% neq 0 (
    echo ⏳ MySQL startet noch...
    timeout /t 5 >nul
    goto wait_mysql
)
echo ✅ MySQL ist bereit!

REM Warte auf Node.js App
echo ⏳ Warte auf Node.js App...
:wait_app
curl -f http://localhost:3000/api/status >nul 2>&1
if %errorlevel% neq 0 (
    echo ⏳ Node.js App startet noch...
    timeout /t 5 >nul
    goto wait_app
)
echo ✅ Node.js App ist bereit!

REM Öffne Browser
echo 🌐 Öffne Browser...
start http://localhost:3000

echo.
echo ========================================
echo    🎉 ANWENDUNG ERFOLGREICH GESTARTET!
echo ========================================
echo.
echo 📱 Anwendung: http://localhost:3000
echo 🗄️  phpMyAdmin: http://localhost:8080
echo.
echo 👤 Login: admin
echo 🔑 Passwort: admin123
echo.
echo 💡 Tipp: Verwenden Sie "Status.bat" um den Status zu prüfen
echo 💡 Tipp: Verwenden Sie "Stoppe-Alles.bat" um alles zu stoppen
echo.

REM Zeige Status
echo 📊 Aktueller Status:
docker-compose ps

echo.
pause
