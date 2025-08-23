# 🚀 Geldtransfer Tracker - Ein-Klick-Installation

Ein modernes Web-Interface für die Verwaltung von Geldtransfers mit automatischer MongoDB-Installation.

## ✨ Features

- **Dashboard** mit Übersicht aller Transfers (Western Union, Ria, MoneyGram)
- **Transfer-Management** - Erstellen, Anzeigen, Stornieren
- **Dropout-Management** - Kassenabhebungen und Stornierungen
- **Mitarbeiter-Verwaltung** - Vollständiges CRUD-System
- **Schicht-Management** - Zeiterfassung und Überstunden
- **Sicherheits-Log** - Alle Aktionen werden protokolliert
- **Rollen-basierte Berechtigung** - Admin, Manager, Mitarbeiter

## 🛠️ Systemanforderungen

- **Windows 10/11** (auch macOS und Linux unterstützt)
- **Node.js** (Version 16 oder höher)
- **Git** (für Versionskontrolle)
- **Internetverbindung** (für automatische MongoDB-Installation)

## 🚀 Schnellstart (Ein-Klick-Installation)

### Option 1: Windows Batch-Datei (Empfohlen)
```bash
# Doppelklick auf install.bat
# Oder in der Kommandozeile:
install.bat
```

### Option 2: PowerShell-Skript
```powershell
# PowerShell als Administrator starten
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
.\install.ps1
```

### Option 3: Manuelle Installation
```bash
# 1. Dependencies installieren
cd backend
npm install

# 2. Datenbank-Setup ausführen
npm run setup

# 3. Server starten
npm run dev
```

## 📋 Was passiert bei der Installation?

1. **✅ System-Checks** - Prüft Node.js und Git
2. **📦 Dependencies** - Installiert alle benötigten Pakete
3. **🗄️ MongoDB** - Installiert und konfiguriert automatisch
4. **👤 Admin-Account** - Erstellt admin/1234
5. **📊 Beispieldaten** - Fügt Demo-Daten hinzu
6. **🔒 Sicherheit** - Konfiguriert JWT und Passwort-Hashing

## 🔐 Standard-Login

Nach der Installation kannst du dich mit folgenden Daten einloggen:

| Benutzer | Passwort | Rolle |
|----------|----------|-------|
| `admin` | `1234` | Administrator |
| `manager` | `manager123` | Manager |
| `mitarbeiter` | `mitarbeiter123` | Mitarbeiter |

## 🌐 Zugriff

Nach dem Start des Servers:

- **Frontend**: http://localhost:3000
- **API**: http://localhost:3000/api
- **MongoDB**: mongodb://localhost:27017/geldtransfer

## 📁 Projektstruktur

```
geldtransfer-tracker/
├── frontend/                 # Frontend-Dateien
│   └── index-simple.html    # Hauptanwendung
├── backend/                  # Backend-Server
│   ├── models/              # MongoDB-Schemas
│   ├── routes/              # API-Endpoints
│   ├── scripts/             # Setup-Skripte
│   ├── package.json         # Dependencies
│   └── server.js            # Express-Server
├── config/                   # Konfiguration
│   └── environment.js       # Umgebungsvariablen
├── install.bat              # Windows-Installation
├── install.ps1              # PowerShell-Installation
└── README.md                # Diese Datei
```

## 🔧 Konfiguration

Alle Einstellungen findest du in `config/environment.js`:

```javascript
module.exports = {
    PORT: 3000,                                    // Server-Port
    MONGODB_URI: 'mongodb://localhost:27017/geldtransfer',
    JWT_SECRET: 'geldtransfer_super_secret_key_2024',
    ADMIN_USERNAME: 'admin',                       // Admin-Benutzername
    ADMIN_PASSWORD: '1234',                        // Admin-Passwort
    BCRYPT_ROUNDS: 12                             // Passwort-Hashing
};
```

## 🚨 Fehlerbehebung

### MongoDB startet nicht
```bash
# Windows: Service neu starten
net stop MongoDB
net start MongoDB

# Oder manuell starten
"C:\Program Files\MongoDB\Server\6.0\bin\mongod.exe"
```

### Port bereits belegt
```bash
# Port in config/environment.js ändern
PORT: 3001  # oder einen anderen freien Port
```

### Dependencies-Installation fehlgeschlagen
```bash
# Node.js neu installieren
# npm Cache leeren
npm cache clean --force
npm install
```

## 📚 API-Dokumentation

### Authentifizierung
```bash
POST /api/auth/login
{
    "username": "admin",
    "password": "1234"
}
```

### Transfers
```bash
GET    /api/transfers          # Alle Transfers
POST   /api/transfers          # Neuen Transfer erstellen
DELETE /api/transfers/:id      # Transfer stornieren
GET    /api/transfers/stats    # Statistiken
```

### Mitarbeiter
```bash
GET    /api/users              # Alle Benutzer
POST   /api/users              # Neuen Benutzer erstellen
PUT    /api/users/:id          # Benutzer aktualisieren
DELETE /api/users/:id          # Benutzer löschen
```

## 🔒 Sicherheit

- **JWT-Token** für Authentifizierung
- **bcrypt** für Passwort-Hashing
- **Helmet** für HTTP-Sicherheit
- **Rate-Limiting** gegen DDoS-Angriffe
- **CORS** konfiguriert für lokale Entwicklung

## 🚀 Deployment

### Produktionsumgebung
```bash
# Umgebungsvariablen setzen
export NODE_ENV=production
export JWT_SECRET=dein_super_sicheres_secret
export MONGODB_URI=mongodb://dein-server:27017/geldtransfer

# Server starten
npm start
```

### Docker (optional)
```bash
# MongoDB Container starten
docker run -d -p 27017:27017 --name mongodb mongo:6.0

# Anwendung starten
npm run dev
```

## 🤝 Beitragen

1. Fork das Repository
2. Erstelle einen Feature-Branch
3. Committe deine Änderungen
4. Push zum Branch
5. Erstelle einen Pull Request

## 📄 Lizenz

MIT License - siehe [LICENSE](LICENSE) Datei für Details.

## 🆘 Support

Bei Problemen oder Fragen:

1. **Issues** auf GitHub erstellen
2. **README** durchlesen
3. **Logs** überprüfen
4. **Systemanforderungen** prüfen

## 🎯 Roadmap

- [ ] Dark Mode
- [ ] Mobile App
- [ ] Mehrsprachigkeit
- [ ] Erweiterte Berichte
- [ ] Backup-System
- [ ] Multi-Tenant-Support

---

**Viel Erfolg mit dem Geldtransfer Tracker! 🎉**
