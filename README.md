# 🚀 Geldtransfer Tracker Pro

Ein moderner, vollständig funktionaler Geldtransfer-Tracker mit MySQL-Datenbank, REST-API und responsivem Frontend.

## ✨ Features

- **📊 Dashboard** - Übersicht über alle Transaktionen, Dropouts und Statistiken
- **💳 Transfers verwalten** - Geldtransfers erstellen, bearbeiten und verfolgen
- **❌ Drop-Outs** - Fehlgeschlagene Transaktionen dokumentieren
- **👥 Mitarbeiter-Management** - Benutzer und Rollen verwalten
- **🏢 Provider-Management** - Geldtransfer-Anbieter verwalten
- **🔍 Audit-Log** - Vollständige Protokollierung aller Aktivitäten
- **⏰ Schichten & Zeiterfassung** - Arbeitszeiten und Schichten verwalten
- **🔒 Sicherheit** - JWT-Authentifizierung und Rollenverwaltung
- **⚙️ Einstellungen** - Konfiguration und Personalisierung

## 🛠️ Technologie-Stack

### Backend
- **Node.js** - Server-Runtime
- **Express.js** - Web-Framework
- **MySQL** - Datenbank mit Connection Pool
- **JWT** - Authentifizierung
- **bcryptjs** - Passwort-Hashing

### Frontend
- **HTML5** - Semantisches Markup
- **Tailwind CSS** - Utility-First CSS Framework
- **Vanilla JavaScript** - Moderne ES6+ Features
- **Lucide Icons** - Schöne, konsistente Icons

### Datenbank
- **MySQL 8.0** - Robuste, skalierbare Datenbank
- **Connection Pool** - Optimierte Verbindungsverwaltung
- **Automatische Tabellenerstellung** - Setup-Skripte
- **Referentielle Integrität** - Foreign Keys und Constraints

## 🚀 Installation & Setup

### Voraussetzungen
- Node.js 16+ 
- MySQL 8.0+
- Git

### 1. Repository klonen
```bash
git clone https://github.com/KajauHamaAmin/geldtransferneu.git
cd geldtransferneu
```

### 2. Dependencies installieren
```bash
npm install
```

### 3. MySQL-Datenbank einrichten
```bash
# MySQL starten (Docker)
docker-compose up -d mysql

# Oder manuell MySQL installieren und Datenbank erstellen
mysql -u root -p -e "CREATE DATABASE geldtransfer_db;"
```

### 4. Umgebungsvariablen konfigurieren
```bash
# .env Datei erstellen
DB_HOST=127.0.0.1
DB_USER=root
DB_PASSWORD=password
DB_NAME=geldtransfer_db
JWT_SECRET=your-secret-key
PORT=3002
```

### 5. Anwendung starten
```bash
npm start
```

Die Anwendung läuft dann unter: **http://localhost:3002**

## 📱 Verwendung

### Standard-Login
- **Benutzername:** `admin`
- **Passwort:** `1234`

### Neue Transaktion erstellen
1. Dashboard öffnen
2. "Neuer Transfer" Button klicken
3. Betrag, Provider und Notizen eingeben
4. "Erstellen" klicken

### Mitarbeiter hinzufügen
1. "Mitarbeiter" Menü öffnen
2. "Neuer Mitarbeiter" Button klicken
3. Persönliche Daten eingeben
4. Rolle auswählen (MITARBEITER/MANAGER/ADMIN)

## 🗄️ Datenbank-Schema

### Tabellen
- **users** - Benutzer und Mitarbeiter
- **providers** - Geldtransfer-Anbieter
- **transactions** - Alle Transaktionen
- **dropouts** - Fehlgeschlagene Transaktionen

### Beziehungen
- Transaktionen → Provider (Foreign Key)
- Transaktionen → Benutzer (Foreign Key)
- Dropouts → Provider (Foreign Key)
- Dropouts → Benutzer (Foreign Key)

## 🔌 API-Endpunkte

### Authentifizierung
- `POST /api/auth/login` - Benutzer anmelden
- `GET /api/currentUser` - Aktueller Benutzer

### Transaktionen
- `GET /api/transactions` - Alle Transaktionen abrufen
- `POST /api/transactions` - Neue Transaktion erstellen
- `PUT /api/transactions/:id` - Transaktion bearbeiten
- `DELETE /api/transactions/:id` - Transaktion löschen

### Dropouts
- `GET /api/dropouts` - Alle Dropouts abrufen
- `POST /api/dropouts` - Neuen Dropout erstellen

### Benutzer
- `GET /api/users` - Alle Benutzer abrufen
- `POST /api/users` - Neuen Benutzer erstellen

### Provider
- `GET /api/providers` - Alle Provider abrufen
- `POST /api/providers` - Neuen Provider erstellen

### Status & Health
- `GET /api/status` - System-Status und Statistiken
- `GET /health/db` - Datenbank-Gesundheitscheck

## 🐳 Docker Support

```bash
# Alle Services starten
docker-compose up -d

# Nur MySQL starten
docker-compose up -d mysql

# Services stoppen
docker-compose down
```

## 🔧 Konfiguration

### Ports
- **Frontend:** 3002
- **MySQL:** 3306
- **phpMyAdmin:** 8080

### Datenbank
- **Host:** 127.0.0.1
- **Port:** 3306
- **Datenbank:** geldtransfer_db
- **Benutzer:** root
- **Passwort:** password

## 📊 Monitoring

### Health Checks
- Automatische Datenbank-Verbindungsprüfung
- Heartbeat alle 5 Minuten
- Connection Pool Monitoring

### Logging
- Strukturierte Logs mit Fehlercodes
- Datenbank-Verbindungsstatus
- API-Anfragen und Antworten

## 🚨 Troubleshooting

### Häufige Probleme

**Datenbank-Verbindung schlägt fehl:**
```bash
# MySQL-Status prüfen
docker ps | grep mysql

# Port 3306 prüfen
netstat -ano | findstr :3306

# Health-Check
curl http://localhost:3002/health/db
```

**Port bereits belegt:**
```bash
# Prozess finden
netstat -ano | findstr :3002

# Prozess beenden
taskkill /PID <PID> /F
```

**Frontend lädt nicht:**
```bash
# Server-Status prüfen
curl http://localhost:3002/api/status

# Logs prüfen
npm start
```

## 🤝 Beitragen

1. Fork des Repositories
2. Feature-Branch erstellen (`git checkout -b feature/AmazingFeature`)
3. Änderungen committen (`git commit -m 'Add some AmazingFeature'`)
4. Branch pushen (`git push origin feature/AmazingFeature`)
5. Pull Request erstellen

## 📄 Lizenz

Dieses Projekt ist unter der MIT-Lizenz lizenziert.

## 👨‍💻 Entwickler

**Kajau Hama Amin** - [GitHub](https://github.com/KajauHamaAmin)

## 🙏 Danksagungen

- **Tailwind CSS** für das wunderschöne Design-System
- **Lucide** für die konsistenten Icons
- **MySQL** für die robuste Datenbank
- **Node.js Community** für die großartigen Tools

---

⭐ **Wenn Ihnen das Projekt gefällt, geben Sie ihm einen Stern!** ⭐
