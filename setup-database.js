#!/usr/bin/env node

/**
 * Geldtransfer Tracker Pro - Datenbank-Setup
 * 
 * Diese Datei initialisiert die MySQL-Datenbank mit allen notwendigen Tabellen
 * und Standarddaten. Kann unabhängig vom Hauptserver ausgeführt werden.
 */

const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

// Datenbank-Konfiguration
const dbConfig = {
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'password',
    port: process.env.DB_PORT || 3306,
    multipleStatements: true
};

// SQL-Skripte für die Tabellenerstellung
const createDatabaseSQL = `
    CREATE DATABASE IF NOT EXISTS geldtransfer_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;
`;

const useDatabaseSQL = `USE geldtransfer_db;`;

const createTablesSQL = `
    -- Users Tabelle
    CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        firstName VARCHAR(100) NOT NULL,
        lastName VARCHAR(100) NOT NULL,
        email VARCHAR(100),
        phoneNumber VARCHAR(20),
        birthDate DATE,
        address TEXT,
        department VARCHAR(50),
        position VARCHAR(100),
        role ENUM('MITARBEITER', 'MANAGER', 'ADMIN') DEFAULT 'MITARBEITER',
        managerId INT,
        employmentType VARCHAR(50),
        startDate DATE,
        profileImage VARCHAR(255),
        active BOOLEAN DEFAULT TRUE,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_username (username),
        INDEX idx_role (role),
        INDEX idx_active (active)
    );

    -- Providers Tabelle
    CREATE TABLE IF NOT EXISTS providers (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) UNIQUE NOT NULL,
        description TEXT,
        active BOOLEAN DEFAULT TRUE,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_name (name),
        INDEX idx_active (active)
    );

    -- Transactions Tabelle
    CREATE TABLE IF NOT EXISTS transactions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        referenceNumber VARCHAR(50) UNIQUE NOT NULL,
        providerId INT NOT NULL,
        amount DECIMAL(10,2) NOT NULL,
        fees DECIMAL(10,2) NOT NULL,
        total DECIMAL(10,2) NOT NULL,
        direction ENUM('send', 'pickup') NOT NULL,
        status ENUM('pending', 'completed', 'cancelled') DEFAULT 'pending',
        employeeId INT NOT NULL,
        notes TEXT,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (providerId) REFERENCES providers(id) ON DELETE RESTRICT,
        FOREIGN KEY (employeeId) REFERENCES users(id) ON DELETE RESTRICT,
        INDEX idx_reference (referenceNumber),
        INDEX idx_provider (providerId),
        INDEX idx_employee (employeeId),
        INDEX idx_status (status),
        INDEX idx_created (createdAt)
    );

    -- Dropouts Tabelle
    CREATE TABLE IF NOT EXISTS dropouts (
        id INT AUTO_INCREMENT PRIMARY KEY,
        dropoutNumber VARCHAR(50) UNIQUE NOT NULL,
        providerId INT NOT NULL,
        amount DECIMAL(10,2) NOT NULL,
        fees DECIMAL(10,2) NOT NULL,
        total DECIMAL(10,2) NOT NULL,
        reason TEXT NOT NULL,
        employeeId INT NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (providerId) REFERENCES providers(id) ON DELETE RESTRICT,
        FOREIGN KEY (employeeId) REFERENCES users(id) ON DELETE RESTRICT,
        INDEX idx_dropout_number (dropoutNumber),
        INDEX idx_provider (providerId),
        INDEX idx_employee (employeeId),
        INDEX idx_created (createdAt)
    );

    -- Audit Log Tabelle
    CREATE TABLE IF NOT EXISTS audit_log (
        id INT AUTO_INCREMENT PRIMARY KEY,
        userId INT,
        action VARCHAR(100) NOT NULL,
        tableName VARCHAR(50),
        recordId INT,
        oldValues JSON,
        newValues JSON,
        ipAddress VARCHAR(45),
        userAgent TEXT,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE SET NULL,
        INDEX idx_user (userId),
        INDEX idx_action (action),
        INDEX idx_table (tableName),
        INDEX idx_created (createdAt)
    );

    -- Schichten Tabelle
    CREATE TABLE IF NOT EXISTS shifts (
        id INT AUTO_INCREMENT PRIMARY KEY,
        userId INT NOT NULL,
        startTime DATETIME NOT NULL,
        endTime DATETIME,
        breakTime INT DEFAULT 0,
        notes TEXT,
        status ENUM('active', 'completed', 'cancelled') DEFAULT 'active',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_user (userId),
        INDEX idx_start (startTime),
        INDEX idx_status (status)
    );
`;

// Standarddaten einfügen
const insertDefaultDataSQL = `
    -- Admin User erstellen (Passwort: 1234)
    INSERT IGNORE INTO users (username, password, firstName, lastName, role, active) 
    VALUES ('admin', '${bcrypt.hashSync('1234', 10)}', 'Admin', 'User', 'ADMIN', true);

    -- Standard Provider einfügen
    INSERT IGNORE INTO providers (name, description, active) VALUES
    ('Western Union', 'Internationale Geldtransfers - Schnell und zuverlässig', true),
    ('MoneyGram', 'Schnelle Geldtransfers weltweit', true),
    ('Ria Money Transfer', 'Günstige Überweisungen mit guten Wechselkursen', true),
    ('TransferWise', 'Moderne Online-Geldtransfers', true),
    ('PayPal', 'Digitale Zahlungen und Transfers', true);

    -- Beispieldaten für Transaktionen (optional)
    INSERT IGNORE INTO transactions (referenceNumber, providerId, amount, fees, total, direction, status, employeeId, notes) VALUES
    ('REF${Date.now()}001', 1, 500.00, 15.00, 515.00, 'send', 'completed', 1, 'Beispiel-Transaktion für Demo-Zwecke'),
    ('REF${Date.now()}002', 2, 750.00, 20.00, 770.00, 'pickup', 'pending', 1, 'Weitere Beispiel-Transaktion');
`;

// Trigger für automatische updatedAt Aktualisierung
const createTriggersSQL = `
    -- Trigger für users Tabelle
    CREATE TRIGGER IF NOT EXISTS users_update_trigger
    BEFORE UPDATE ON users
    FOR EACH ROW
    SET NEW.updatedAt = CURRENT_TIMESTAMP;

    -- Trigger für providers Tabelle
    CREATE TRIGGER IF NOT EXISTS providers_update_trigger
    BEFORE UPDATE ON providers
    FOR EACH ROW
    SET NEW.updatedAt = CURRENT_TIMESTAMP;

    -- Trigger für transactions Tabelle
    CREATE TRIGGER IF NOT EXISTS transactions_update_trigger
    BEFORE UPDATE ON transactions
    FOR EACH ROW
    SET NEW.updatedAt = CURRENT_TIMESTAMP;

    -- Trigger für dropouts Tabelle
    CREATE TRIGGER IF NOT EXISTS dropouts_update_trigger
    BEFORE UPDATE ON dropouts
    FOR EACH ROW
    SET NEW.updatedAt = CURRENT_TIMESTAMP;

    -- Trigger für shifts Tabelle
    CREATE TRIGGER IF NOT EXISTS shifts_update_trigger
    BEFORE UPDATE ON shifts
    FOR EACH ROW
    SET NEW.updatedAt = CURRENT_TIMESTAMP;
`;

async function setupDatabase() {
    let connection;
    
    try {
        console.log('🚀 Starte Datenbank-Setup...');
        
        // Verbindung zur MySQL-Instanz herstellen (ohne spezifische Datenbank)
        connection = await mysql.createConnection(dbConfig);
        console.log('✅ Verbindung zu MySQL hergestellt');
        
        // Datenbank erstellen
        await connection.execute(createDatabaseSQL);
        console.log('✅ Datenbank "geldtransfer_db" erstellt/überprüft');
        
        // Datenbank verwenden
        await connection.execute(useDatabaseSQL);
        console.log('✅ Datenbank "geldtransfer_db" ausgewählt');
        
        // Tabellen erstellen
        await connection.execute(createTablesSQL);
        console.log('✅ Alle Tabellen erstellt/überprüft');
        
        // Trigger erstellen
        await connection.execute(createTriggersSQL);
        console.log('✅ Alle Trigger erstellt/überprüft');
        
        // Standarddaten einfügen
        await connection.execute(insertDefaultDataSQL);
        console.log('✅ Standarddaten eingefügt/überprüft');
        
        // Datenbank-Status anzeigen
        const [tables] = await connection.execute(`
            SELECT TABLE_NAME, TABLE_ROWS 
            FROM information_schema.TABLES 
            WHERE TABLE_SCHEMA = 'geldtransfer_db'
        `);
        
        console.log('\n📊 Datenbank-Status:');
        console.log('┌─────────────────┬─────────────┐');
        console.log('│ Tabelle         │ Zeilen      │');
        console.log('├─────────────────┼─────────────┤');
        
        tables.forEach(table => {
            const name = table.TABLE_NAME.padEnd(15);
            const rows = (table.TABLE_ROWS || 0).toString().padStart(10);
            console.log(`│ ${name} │ ${rows} │`);
        });
        
        console.log('└─────────────────┴─────────────┘');
        
        console.log('\n🎉 Datenbank-Setup erfolgreich abgeschlossen!');
        console.log('📝 Sie können sich jetzt mit admin/1234 anmelden');
        console.log('🌐 Öffnen Sie: http://localhost:3002');
        
    } catch (error) {
        console.error('❌ Fehler beim Datenbank-Setup:', error.message);
        console.error('🔍 Stellen Sie sicher, dass MySQL läuft und die Zugangsdaten korrekt sind');
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
            console.log('🔌 Datenbank-Verbindung geschlossen');
        }
    }
}

// Hauptfunktion ausführen
if (require.main === module) {
    setupDatabase();
}

module.exports = { setupDatabase };
