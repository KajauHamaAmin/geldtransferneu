# Geldtransfer Tracker Pro - Docker Image
FROM node:18-alpine

# Arbeitsverzeichnis setzen
WORKDIR /app

# Metadaten
LABEL maintainer="Kajau Hama Amin"
LABEL version="2.0.0"
LABEL description="Geldtransfer Tracker Pro - Moderner Geldtransfer-Tracker mit MySQL"

# System-Pakete aktualisieren und curl installieren
RUN apk update && apk add --no-cache curl

# package.json und package-lock.json kopieren
COPY package*.json ./

# Dependencies installieren
RUN npm ci --only=production && npm cache clean --force

# Anwendungscode kopieren
COPY . .

# Nicht benötigte Dateien ausschließen
RUN rm -rf .git .github node_modules/.cache

# Port freigeben
EXPOSE 3002

# Health-Check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3002/health/db || exit 1

# Benutzer erstellen (Sicherheit)
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

# Dateiberechtigungen setzen
RUN chown -R nodejs:nodejs /app
USER nodejs

# Anwendung starten
CMD ["npm", "start"]
