# 🤝 Beitragen zum Projekt

Vielen Dank für Ihr Interesse am Geldtransfer Tracker Pro! Wir freuen uns über alle Beiträge, die uns helfen, das Projekt zu verbessern.

## 📋 Inhaltsverzeichnis

- [Code of Conduct](#code-of-conduct)
- [Wie kann ich beitragen?](#wie-kann-ich-beitragen)
- [Entwicklungsumgebung einrichten](#entwicklungsumgebung-einrichten)
- [Coding Standards](#coding-standards)
- [Pull Request Prozess](#pull-request-prozess)
- [Issue Reporting](#issue-reporting)
- [Fragen stellen](#fragen-stellen)

## 📜 Code of Conduct

Dieses Projekt und alle Teilnehmer werden durch unseren [Code of Conduct](CODE_OF_CONDUCT.md) geregelt. Bitte lesen Sie ihn, bevor Sie beitragen.

## 🚀 Wie kann ich beitragen?

### 🐛 Bug Reports
- Verwenden Sie die [Bug Report Template](.github/ISSUE_TEMPLATE/bug_report.md)
- Beschreiben Sie den Bug so detailliert wie möglich
- Fügen Sie Schritte zum Reproduzieren hinzu
- Geben Sie System-Informationen an

### 💡 Feature Requests
- Verwenden Sie die [Feature Request Template](.github/ISSUE_TEMPLATE/feature_request.md)
- Beschreiben Sie das gewünschte Feature klar
- Erklären Sie, warum das Feature nützlich wäre
- Geben Sie die Priorität an

### 🔧 Code Contributions
- Fork das Repository
- Erstellen Sie einen Feature-Branch
- Implementieren Sie Ihre Änderungen
- Testen Sie gründlich
- Erstellen Sie einen Pull Request

### 📚 Dokumentation
- Verbessern Sie die README.md
- Aktualisieren Sie die API-Dokumentation
- Fügen Sie Code-Kommentare hinzu
- Übersetzen Sie in andere Sprachen

### 🧪 Testing
- Schreiben Sie Unit-Tests
- Testen Sie Edge Cases
- Führen Sie Integrationstests durch
- Berichten Sie über Test-Coverage

## 🛠️ Entwicklungsumgebung einrichten

### Voraussetzungen
- Node.js 16+ 
- MySQL 8.0+
- Git
- Docker (optional)

### Setup
```bash
# Repository klonen
git clone https://github.com/KajauHamaAmin/geldtransferneu.git
cd geldtransferneu

# Dependencies installieren
npm install

# Umgebungsvariablen konfigurieren
cp env.example .env
# Bearbeiten Sie .env mit Ihren Einstellungen

# Datenbank starten
docker-compose up -d mysql

# Datenbank-Setup ausführen
npm run setup

# Anwendung starten
npm start
```

### Entwicklung
```bash
# Entwicklungsserver starten
npm run dev

# Tests ausführen
npm test

# Linting
npm run lint

# Code formatieren
npm run format
```

## 📝 Coding Standards

### JavaScript/Node.js
- Verwenden Sie ES6+ Features
- Folgen Sie den ESLint-Regeln
- Verwenden Sie aussagekräftige Variablennamen
- Kommentieren Sie komplexe Logik
- Schreiben Sie JSDoc-Kommentare für Funktionen

### Datenbank
- Verwenden Sie beschreibende Tabellennamen
- Folgen Sie der Namenskonvention (snake_case)
- Fügen Sie Indizes für Performance hinzu
- Verwenden Sie Foreign Keys für Referenzielle Integrität
- Dokumentieren Sie Schema-Änderungen

### Git
- Verwenden Sie aussagekräftige Commit-Nachrichten
- Folgen Sie der Conventional Commits-Spezifikation
- Halten Sie Commits klein und fokussiert
- Verwenden Sie Feature-Branches

### Commit Message Format
```
type(scope): description

[optional body]

[optional footer]
```

Beispiele:
```
feat(auth): add JWT token validation
fix(db): resolve connection pool timeout
docs(readme): update installation instructions
```

## 🔄 Pull Request Prozess

### 1. Vorbereitung
- Stellen Sie sicher, dass alle Tests bestehen
- Aktualisieren Sie die Dokumentation
- Prüfen Sie den Code auf Stil-Verstöße

### 2. Pull Request erstellen
- Verwenden Sie die [PR Template](.github/pull_request_template.md)
- Beschreiben Sie Ihre Änderungen klar
- Verknüpfen Sie relevante Issues
- Fügen Sie Screenshots hinzu (falls zutreffend)

### 3. Review-Prozess
- Mindestens ein Maintainer muss den PR genehmigen
- Alle CI-Tests müssen bestehen
- Code-Review-Feedback muss berücksichtigt werden

### 4. Merge
- Squash und Merge in den main-Branch
- Löschen Sie den Feature-Branch
- Aktualisieren Sie die CHANGELOG.md

## 🐛 Issue Reporting

### Bug Reports
- Verwenden Sie die Bug Report Template
- Geben Sie detaillierte Schritte zum Reproduzieren an
- Fügen Sie Screenshots und Logs hinzu
- Beschreiben Sie das erwartete Verhalten

### Feature Requests
- Verwenden Sie die Feature Request Template
- Erklären Sie den Nutzen des Features
- Geben Sie die Priorität an
- Beschreiben Sie alternative Lösungen

## ❓ Fragen stellen

### GitHub Discussions
- Verwenden Sie GitHub Discussions für allgemeine Fragen
- Teilen Sie Ideen und Vorschläge
- Bitten Sie um Hilfe bei der Implementierung

### Issues
- Verwenden Sie Issues für spezifische Probleme
- Markieren Sie Issues als "question" für Fragen
- Antworten Sie auf bestehende Issues

## 🏷️ Labels

Wir verwenden folgende Labels für Issues und PRs:

- `bug` - Fehler oder Probleme
- `enhancement` - Neue Features oder Verbesserungen
- `documentation` - Dokumentationsänderungen
- `good first issue` - Gut für Anfänger
- `help wanted` - Benötigt Hilfe
- `priority: high` - Hohe Priorität
- `priority: low` - Niedrige Priorität
- `question` - Fragen oder Diskussionen

## 🎯 Roadmap

### Version 2.1.0 (Q1 2025)
- Mobile App für iOS und Android
- Erweiterte Berichte und Analytics
- Multi-Sprach-Support
- API-Dokumentation mit Swagger

### Version 2.2.0 (Q2 2025)
- Real-time Notifications
- Erweiterte Sicherheitsfeatures
- Backup und Wiederherstellung
- Performance-Optimierungen

## 📞 Kontakt

- **Entwickler:** Kajau Hama Amin
- **GitHub:** [@KajauHamaAmin](https://github.com/KajauHamaAmin)
- **Repository:** [geldtransferneu](https://github.com/KajauHamaAmin/geldtransferneu)

## 🙏 Danksagung

Vielen Dank an alle, die zu diesem Projekt beitragen! Jeder Beitrag, ob groß oder klein, hilft uns, den Geldtransfer Tracker Pro zu verbessern.

---

**Haben Sie Fragen?** Öffnen Sie ein Issue oder starten Sie eine Discussion!
