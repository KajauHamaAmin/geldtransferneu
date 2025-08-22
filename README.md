# Geldtransfer-Tracker

Eine Mitarbeiter-Kontrollanwendung für Geldtransfer-Shops (Western Union, Ria, MoneyGram) mit umfassenden Verwaltungsfunktionen.

## 🚀 Features

### Kernfunktionen
- **Geldtransfer-Verfolgung**: Überwachung von Transaktionen bei Western Union, Ria und MoneyGram
- **Mitarbeiter-Management**: Rollenbasierte Zugriffskontrolle (Admin/Mitarbeiter)
- **Schichtwechsel-System**: Protokollierung von Schichtwechseln mit Unterschriften
- **Kassenkontrolle**: Überwachung von Kassenabhebungen und Geldabholungen
- **Audit-Log**: Vollständige Protokollierung aller kritischen Operationen

### Transaktionsverwaltung
- Automatische Transaktionsnummern
- Mitarbeiter- und Zeitstempel-Tracking
- Verschiedene Transaktionstypen (Transfer, Stornierung, Drop-Out, Kassenabhebung)
- Gebührenberechnung und Gesamtsummen
- Bearbeitung und Stornierung von Transaktionen

### Dashboard
- Übersichtliche Darstellung aller Anbieter
- Schnellaktionen für häufige Aufgaben
- Grafische Auswertungen (Balkendiagramme)
- Echtzeit-Updates der Kassenstände

## 👥 Benutzerrollen

### Admin
- Vollzugriff auf alle Funktionen
- Mitarbeiter-Management
- Transaktionsbearbeitung
- Systemverwaltung

### Mitarbeiter
- Transaktionserfassung
- Schichtwechsel-Protokollierung
- Kassenabhebungen
- Geldabholungen

## 🔐 Anmeldung

**Admin-Account:**
- Benutzername: `admin`
- Passwort: `1234`

## 📁 Projektstruktur

```
Ordner/
├── index-simple.html      # Hauptanwendung (HTML + JavaScript)
├── README.md             # Projektdokumentation
├── .gitignore           # Git-Ausschlussdateien
└── src/                 # Quellcode-Verzeichnis
    ├── components/      # UI-Komponenten
    ├── lib/            # Hilfsfunktionen
    └── types/          # TypeScript-Definitionen
```

## 🛠️ Technologie-Stack

- **Frontend**: HTML5, JavaScript (ES6+)
- **Styling**: Tailwind CSS
- **Datenpersistierung**: localStorage
- **Icons**: Lucide Icons
- **Charts**: Custom HTML/CSS Balkendiagramme

## 🚀 Installation & Verwendung

1. Repository klonen:
   ```bash
   git clone https://github.com/KajauHamaAmin/geldtransferneu.git
   cd geldtransferneu
   ```

2. Anwendung starten:
   - Öffnen Sie `index-simple.html` in einem modernen Webbrowser
   - Oder starten Sie einen lokalen Server:
     ```bash
     # Mit Python
     python -m http.server 8000
     
     # Mit Node.js
     npx serve .
     ```

3. Als Admin anmelden:
   - Benutzername: `admin`
   - Passwort: `1234`

## 📊 Hauptfunktionen

### Dashboard
- Übersicht aller Geldtransfer-Anbieter
- Schnellaktionen (Neue Transaktion, Kassenabhebung, etc.)
- Grafische Darstellung der Kassenstände

### Transaktionen
- Neue Transaktionen erstellen
- Transaktionen bearbeiten und stornieren
- Drop-Outs verwalten
- Kassenabhebungen protokollieren

### Mitarbeiter
- Mitarbeiter hinzufügen, bearbeiten und löschen
- Rollen und Berechtigungen verwalten
- Schichtwechsel protokollieren

### Berichte
- Export von Transaktionsdaten
- Schichtwechsel-Protokolle
- Audit-Logs

## 🔧 Entwicklung

### Lokale Entwicklung
1. Repository klonen
2. Änderungen vornehmen
3. Tests durchführen
4. Commits erstellen
5. Push zu GitHub

### Code-Struktur
- Modulare JavaScript-Funktionen
- Event-basierte Architektur
- Responsive UI mit Tailwind CSS
- Datenpersistierung über localStorage

## 📝 Lizenz

Dieses Projekt ist für den internen Gebrauch in Geldtransfer-Shops entwickelt.

## 🤝 Support

Bei Fragen oder Problemen wenden Sie sich an das Entwicklungsteam.

---

**Entwickelt für professionelle Geldtransfer-Shop-Verwaltung**
