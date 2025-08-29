# 🚀 Geldtransfer Tracker Pro

**Ein moderner, vollständig funktionaler Geldtransfer-Tracker mit MySQL-Datenbank, REST-API und responsivem Frontend**

[![Version](https://img.shields.io/badge/version-2.0.0-blue.svg)](https://github.com/KajauHamaAmin/geldtransferneu)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0+-orange.svg)](https://www.mysql.com/)
[![License](https://img.shields.io/badge/license-MIT-yellow.svg)](LICENSE)

## ✨ Features

- **💰 Transaktionsverwaltung** - Vollständige Verwaltung von Geldtransfers
- **❌ Dropout-Tracking** - Dokumentation abgebrochener Transaktionen
- **👥 Benutzerverwaltung** - Rollenbasierte Zugriffskontrolle (MITARBEITER/MANAGER/ADMIN)
- **🏢 Provider-Management** - Verwaltung von Geldtransfer-Anbietern
- **⏰ Schichten-Management** - Arbeitszeiten und Zeiterfassung
- **🗄️ MySQL-Datenbank** - Robuste Datenbank mit Connection Pool
- **🔒 JWT-Authentifizierung** - Sichere Benutzeranmeldung
- **🌐 REST-API** - Vollständige API für alle Funktionen
- **📱 Responsives Frontend** - Moderne UI mit Tailwind CSS
- **🐳 Docker-Support** - Einfache Bereitstellung
- **💚 Health-Checks** - Datenbanküberwachung und Heartbeat
- **📊 Audit-Log** - Vollständige Aktivitätsprotokollierung

## 🛠️ Technologie-Stack

- **Backend:** Node.js, Express.js
- **Datenbank:** MySQL 8.0 mit mysql2/promise
- **Authentifizierung:** JWT, bcryptjs
- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Styling:** Tailwind CSS
- **Containerisierung:** Docker & Docker Compose
- **Entwicklung:** Nodemon, npm Scripts

## 🚀 Schnellstart

### Voraussetzungen

- Node.js 16+ 
- MySQL 8.0+ oder Docker
- Git

### Installation

1. **Repository klonen**
   ```bash
   git clone https://github.com/KajauHamaAmin/geldtransferneu.git
   cd geldtransferneu
   ```

2. **Dependencies installieren**
   ```bash
   npm install
   ```

3. **Datenbank starten (Docker)**
   ```bash
   docker-compose up -d mysql
   ```

4. **Datenbank-Setup ausführen**
   ```bash
   npm run setup
   ```

5. **Anwendung starten**
   ```bash
   npm start
   ```

### Windows-Benutzer

Verwenden Sie die bereitgestellten Batch-Dateien:

- **`start.bat`** - Startet alles automatisch
- **`status.bat`** - Zeigt den aktuellen Status
- **`stop.bat`** - Stoppt alle Services

## 🌐 Zugriff

- **Anwendung:** http://localhost:3002
- **phpMyAdmin:** http://localhost:8080
- **API-Status:** http://localhost:3002/api/status
- **Health-Check:** http://localhost:3002/health/db

## 📚 API-Endpunkte

### Authentifizierung
- `POST /api/login` - Benutzeranmeldung

### Transaktionen
- `GET /api/transactions` - Alle Transaktionen abrufen
- `POST /api/transactions` - Neue Transaktion erstellen

### Dropouts
- `GET /api/dropouts` - Alle Dropouts abrufen
- `POST /api/dropouts` - Neuen Dropout erstellen

### Benutzer
- `GET /api/users` - Alle Benutzer abrufen
- `POST /api/users` - Neuen Benutzer erstellen

### Provider
- `GET /api/providers` - Alle Provider abrufen
- `POST /api/providers` - Neuen Provider erstellen

### Schichten
- `GET /api/shifts` - Alle Schichten abrufen
- `POST /api/shifts` - Neue Schicht erstellen

### System
- `GET /health/db` - Datenbank-Health-Check
- `GET /api/status` - API-Status

## 🐳 Docker

### Alle Services starten
```bash
docker-compose up -d
```

### Nur Datenbank starten
```bash
docker-compose up -d mysql
```

### Logs anzeigen
```bash
docker-compose logs -f
```

### Services stoppen
```bash
docker-compose down
```

## ⚙️ Konfiguration

### Umgebungsvariablen

Erstellen Sie eine `.env` Datei basierend auf `env.example`:

```env
# Server
PORT=3002
NODE_ENV=development

# Datenbank
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=password
DB_NAME=geldtransfer_db

# JWT
JWT_SECRET=geldtransfer-secret-key-2024-pro
JWT_EXPIRES_IN=24h

# Pool-Konfiguration
DB_CONNECTION_LIMIT=10
DB_QUEUE_LIMIT=0
DB_CONNECT_TIMEOUT=60000
DB_ENABLE_KEEPALIVE=true
```

## 📊 Datenbank-Schema

Das System verwendet folgende Haupttabellen:

- **`users`** - Benutzer und Mitarbeiter
- **`providers`** - Geldtransfer-Anbieter
- **`transactions`** - Geldtransfers
- **`dropouts`** - Abgebrochene Transaktionen
- **`shifts`** - Arbeitszeiten
- **`audit_log`** - Aktivitätsprotokoll

## 🔧 Entwicklung

### Entwicklungsserver starten
```bash
npm run dev
```

### Datenbank-Setup
```bash
npm run setup
```

### Tests ausführen
```bash
npm test
```

## 📱 Frontend

Das Frontend bietet:

- **Responsive Design** mit Tailwind CSS
- **Tab-basierte Navigation** für alle Bereiche
- **Formulare** für Dateneingabe
- **Tabellen** für Datenanzeige
- **Real-time Status** der Datenbankverbindung
- **Benutzerfreundliche Benachrichtigungen**

## 🚨 Fehlerbehebung

### Häufige Probleme

1. **Port 3002 bereits belegt**
   ```bash
   # Windows
   netstat -ano | findstr :3002
   taskkill /PID <PID> /F
   
   # Linux/Mac
   lsof -ti:3002 | xargs kill -9
   ```

2. **Datenbank-Verbindungsfehler**
   - Prüfen Sie, ob MySQL läuft
   - Überprüfen Sie die Verbindungsdaten in `.env`
   - Führen Sie `npm run setup` aus

3. **"DB disconnected" Anzeige**
   - Der Health-Check läuft alle 30 Sekunden
   - Prüfen Sie die Server-Logs
   - Datenbank neu starten: `docker-compose restart mysql`

### Logs überprüfen

```bash
# Server-Logs
npm start

# Docker-Logs
docker-compose logs -f

# Datenbank-Logs
docker-compose logs mysql
```

## 🤝 Beitragen

Wir freuen uns über Beiträge! Bitte lesen Sie unsere [Beitragsrichtlinien](CONTRIBUTING.md) und den [Code of Conduct](CODE_OF_CONDUCT.md).

### Entwicklungsumgebung einrichten

1. Repository forken
2. Feature-Branch erstellen
3. Änderungen implementieren
4. Tests schreiben
5. Pull Request erstellen

## 📄 Lizenz

Dieses Projekt steht unter der [MIT-Lizenz](LICENSE).

## 👨‍💻 Entwickler

**Kajau Hama Amin**

- GitHub: [@KajauHamaAmin](https://github.com/KajauHamaAmin)
- Repository: [geldtransferneu](https://github.com/KajauHamaAmin/geldtransferneu)

## 🙏 Danksagung

Vielen Dank an alle, die zu diesem Projekt beigetragen haben!

---

**⭐ Wenn Ihnen dieses Projekt gefällt, geben Sie ihm einen Stern auf GitHub!**
