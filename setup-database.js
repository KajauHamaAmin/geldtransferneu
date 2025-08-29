#!/usr/bin/env node

const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

const config = {
    host: process.env.DB_HOST || '127.0.0.1',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_NAME || 'geldtransfer_db'
};

async function setupDatabase() {
    let connection;
    
    try {
        console.log('🚀 Starte Datenbank-Setup...');
        
        // Verbinde ohne Datenbank (um sie zu erstellen)
        const { host, port, user, password } = config;
        connection = await mysql.createConnection({ host, port, user, password });
        
        console.log('✅ Verbindung zur MySQL-Instanz hergestellt');
        
        // Erstelle Datenbank falls sie nicht existiert
        await connection.execute(`CREATE DATABASE IF NOT EXISTS ${config.database} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
        console.log(`✅ Datenbank '${config.database}' bereit`);
        
        // Verwende die Datenbank
        await connection.execute(`USE ${config.database}`);
        
        // Erstelle Tabellen
        await createTables(connection);
        
        // Füge Standarddaten hinzu
        await insertDefaultData(connection);
        
        console.log('🎉 Datenbank-Setup erfolgreich abgeschlossen!');
        
    } catch (error) {
        console.error('❌ Fehler beim Datenbank-Setup:', error);
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

async function createTables(connection) {
    console.log('📋 Erstelle Tabellen...');
    
    const tables = [
        // Users Tabelle
        `CREATE TABLE IF NOT EXISTS users (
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
        )`,
        
        // Providers Tabelle
        `CREATE TABLE IF NOT EXISTS providers (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) UNIQUE NOT NULL,
            description TEXT,
            active BOOLEAN DEFAULT TRUE,
            createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_name (name),
            INDEX idx_active (active)
        )`,
        
        // Transactions Tabelle
        `CREATE TABLE IF NOT EXISTS transactions (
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
        )`,
        
        // Dropouts Tabelle
        `CREATE TABLE IF NOT EXISTS dropouts (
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
        )`,
        
        // Audit Log Tabelle
        `CREATE TABLE IF NOT EXISTS audit_log (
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
        )`,
        
        // Schichten Tabelle
        `CREATE TABLE IF NOT EXISTS shifts (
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
        )`
    ];
    
    for (const table of tables) {
        await connection.execute(table);
    }
    
    console.log('✅ Alle Tabellen erstellt');
}

async function insertDefaultData(connection) {
    console.log('📝 Füge Standarddaten hinzu...');
    
    try {
        // Admin-Benutzer
        const hashedPassword = await bcrypt.hash('password', 10);
        await connection.execute(`
            INSERT IGNORE INTO users (username, password, firstName, lastName, role, active) 
            VALUES (?, ?, ?, ?, ?, ?)
        `, ['admin', hashedPassword, 'Admin', 'User', 'ADMIN', true]);
        
        // Provider
        const providers = [
            ['Western Union', 'Internationale Geldtransfers - Schnell und zuverlässig'],
            ['MoneyGram', 'Schnelle Geldtransfers weltweit'],
            ['Ria Money Transfer', 'Günstige Überweisungen mit guten Wechselkursen'],
            ['TransferWise', 'Moderne Online-Geldtransfers'],
            ['PayPal', 'Digitale Zahlungen und Transfers']
        ];
        
        for (const [name, description] of providers) {
            await connection.execute(`
                INSERT IGNORE INTO providers (name, description, active) 
                VALUES (?, ?, ?)
            `, [name, description, true]);
        }
        
        // Beispiel-Transaktionen
        await connection.execute(`
            INSERT IGNORE INTO transactions 
            (referenceNumber, providerId, amount, fees, total, direction, status, employeeId, notes) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, ['REF20241201001', 1, 500.00, 15.00, 515.00, 'send', 'completed', 1, 'Beispiel-Transaktion für Demo-Zwecke']);
        
        // Beispiel-Dropouts
        await connection.execute(`
            INSERT IGNORE INTO dropouts 
            (dropoutNumber, providerId, amount, fees, total, reason, employeeId) 
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `, ['DROP20241201001', 1, 300.00, 10.00, 310.00, 'Kunde hat abgebrochen', 1]);
        
        // Beispiel-Schichten
        await connection.execute(`
            INSERT IGNORE INTO shifts 
            (userId, startTime, endTime, breakTime, notes, status) 
            VALUES (?, ?, ?, ?, ?, ?)
        `, [1, '2024-12-01 08:00:00', '2024-12-01 17:00:00', 60, 'Reguläre Arbeitszeit', 'completed']);
        
        console.log('✅ Standarddaten hinzugefügt');
        
    } catch (error) {
        console.error('⚠️  Fehler beim Hinzufügen der Standarddaten:', error);
    }
}

// Führe Setup aus
setupDatabase().catch(console.error);
