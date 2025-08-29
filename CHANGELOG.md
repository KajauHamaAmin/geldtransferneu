# Changelog

Alle wichtigen Änderungen an diesem Projekt werden in dieser Datei dokumentiert.

Das Format basiert auf [Keep a Changelog](https://keepachangelog.com/de/1.0.0/),
und dieses Projekt folgt [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] - 2024-12-01

### Hinzugefügt
- **Neue Datenbankstruktur** mit erweiterten Tabellen
- **Audit-Log-System** für vollständige Aktivitätsprotokollierung
- **Schichten-Management** für Arbeitszeiten und Zeiterfassung
- **Erweiterte Benutzerverwaltung** mit Rollen (MITARBEITER/MANAGER/ADMIN)
- **Health-Check-Endpunkt** `/health/db` für Datenbanküberwachung
- **Automatischer Heartbeat** alle 5 Minuten zur Verbindungsstabilisierung
- **TCP Keepalive** für robuste Datenbankverbindungen
- **Connection Pool** mit optimierten Einstellungen
- **Erweiterte Provider-Verwaltung** mit Beschreibungen und Status
- **Verbesserte Transaktionsverwaltung** mit Referenznummern
- **Dropout-Tracking** mit detaillierten Gründen
- **Automatische Timestamps** mit Triggers
- **Docker-Support** mit Healthchecks und optimierten Images
- **Umfassende Dokumentation** mit README und Setup-Anleitungen
- **Windows-Batch-Skripte** für einfache Verwaltung
- **Setup-Skript** für automatische Datenbankinitialisierung

### Geändert
- **Port von 3000 auf 3002** geändert
- **Datenbankname** von `geldtransfer` zu `geldtransfer_db`
- **MySQL-Konfiguration** mit gültigen Pool-Optionen
- **Frontend-Design** modernisiert und responsiv gemacht
- **API-Struktur** verbessert und erweitert
- **Authentifizierung** mit JWT und bcrypt
- **Fehlerbehandlung** und Logging verbessert
- **CORS-Konfiguration** optimiert
- **Sicherheitsfeatures** erweitert

### Entfernt
- **Ungültige MySQL-Optionen** (acquireTimeout, timeout, reconnect)
- **Veraltete Datenbankverbindungen** ohne Pool
- **Einfache createConnection** durch robusten Connection Pool ersetzt

### Behoben
- **EADDRINUSE-Fehler** auf Port 3002
- **Datenbank-Verbindungsabbrüche** durch stabilen Pool
- **"DB disconnected" Anzeige** durch Health-Checks und Heartbeat
- **MySQL2-Warnungen** durch gültige Konfigurationsoptionen
- **Transaktionsspeicherung** durch robuste Datenbankverbindung
- **Port-Konflikte** durch automatische Prozessverwaltung

### Sicherheit
- **JWT-Token-Validierung** verbessert
- **Passwort-Hashing** mit bcrypt
- **CORS-Policy** konfiguriert
- **Rate Limiting** implementiert
- **Input-Validierung** erweitert

## [1.0.0] - 2024-11-01

### Hinzugefügt
- **Grundlegende Geldtransfer-Funktionalität**
- **MySQL-Datenbank-Integration**
- **Einfache Benutzerverwaltung**
- **Provider-Management**
- **Transaktionsverfolgung**
- **Dropout-Dokumentation**

---

## Versionsrichtlinien

- **MAJOR** Version für inkompatible API-Änderungen
- **MINOR** Version für neue Funktionalität in rückwärtskompatibler Weise
- **PATCH** Version für rückwärtskompatible Fehlerbehebungen

## Unterstützte Versionen

| Version | Unterstützt          |
| ------- | -------------------- |
| 2.0.x   | ✅ Ja               |
| 1.0.x   | ❌ Nein (veraltet)  |

## Upgrade-Anleitung

### Von Version 1.0.x zu 2.0.0

1. **Backup erstellen** der aktuellen Datenbank
2. **Neue Version herunterladen**
3. **Datenbank-Setup ausführen**: `npm run setup`
4. **Anwendung neu starten**: `npm start`
5. **Daten migrieren** falls erforderlich

### Wichtige Änderungen

- **Port-Änderung**: 3000 → 3002
- **Datenbankname**: geldtransfer → geldtransfer_db
- **Neue Tabellenstruktur** mit erweiterten Feldern
- **Erweiterte Benutzerrollen** und Berechtigungen

## Bekannte Probleme

- Keine bekannten Probleme in Version 2.0.0

## Geplante Features

### Version 2.1.0 (Q1 2025)
- **Mobile App** für iOS und Android
- **Erweiterte Berichte** und Analytics
- **Multi-Sprach-Support**
- **API-Dokumentation** mit Swagger

### Version 2.2.0 (Q2 2025)
- **Real-time Notifications**
- **Erweiterte Sicherheitsfeatures**
- **Backup und Wiederherstellung**
- **Performance-Optimierungen**

---

**Entwickelt von:** Kajau Hama Amin  
**GitHub:** [https://github.com/KajauHamaAmin/geldtransferneu](https://github.com/KajauHamaAmin/geldtransferneu)
