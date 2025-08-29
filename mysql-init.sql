-- Geldtransfer Tracker Pro - MySQL Initialisierung
-- Version 2.0.0
-- Entwickelt von Kajau Hama Amin

-- Datenbank erstellen
CREATE DATABASE IF NOT EXISTS geldtransfer_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

-- Datenbank verwenden
USE geldtransfer_db;

-- Users Tabelle (expanded fields)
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

-- Providers Tabelle (expanded fields)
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

-- Transactions Tabelle (expanded fields)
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

-- Dropouts Tabelle (expanded fields)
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

-- Audit Log Tabelle (new)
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

-- Schichten Tabelle (new)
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

-- Trigger for automatic updatedAt updates (updated DELIMITER usage)
DELIMITER //
CREATE TRIGGER IF NOT EXISTS users_update_trigger
BEFORE UPDATE ON users
FOR EACH ROW
BEGIN
    SET NEW.updatedAt = CURRENT_TIMESTAMP;
END//

CREATE TRIGGER IF NOT EXISTS providers_update_trigger
BEFORE UPDATE ON providers
FOR EACH ROW
BEGIN
    SET NEW.updatedAt = CURRENT_TIMESTAMP;
END//

CREATE TRIGGER IF NOT EXISTS transactions_update_trigger
BEFORE UPDATE ON transactions
FOR EACH ROW
BEGIN
    SET NEW.updatedAt = CURRENT_TIMESTAMP;
END//

CREATE TRIGGER IF NOT EXISTS dropouts_update_trigger
BEFORE UPDATE ON dropouts
FOR EACH ROW
BEGIN
    SET NEW.updatedAt = CURRENT_TIMESTAMP;
END//

CREATE TRIGGER IF NOT EXISTS shifts_update_trigger
BEFORE UPDATE ON shifts
FOR EACH ROW
BEGIN
    SET NEW.updatedAt = CURRENT_TIMESTAMP;
END//
DELIMITER ;

-- Default data insertion (updated password hash, added example data for new tables)
INSERT IGNORE INTO users (username, password, firstName, lastName, role, active)
VALUES ('admin', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Admin', 'User', 'ADMIN', true);

INSERT IGNORE INTO providers (name, description, active) VALUES
('Western Union', 'Internationale Geldtransfers - Schnell und zuverlässig', true),
('MoneyGram', 'Schnelle Geldtransfers weltweit', true),
('Ria Money Transfer', 'Günstige Überweisungen mit guten Wechselkursen', true),
('TransferWise', 'Moderne Online-Geldtransfers', true),
('PayPal', 'Digitale Zahlungen und Transfers', true);

INSERT IGNORE INTO transactions (referenceNumber, providerId, amount, fees, total, direction, status, employeeId, notes) VALUES
('REF20241201001', 1, 500.00, 15.00, 515.00, 'send', 'completed', 1, 'Beispiel-Transaktion für Demo-Zwecke'),
('REF20241201002', 2, 750.00, 20.00, 770.00, 'pickup', 'pending', 1, 'Weitere Beispiel-Transaktion');

INSERT IGNORE INTO dropouts (dropoutNumber, providerId, amount, fees, total, reason, employeeId) VALUES
('DROP20241201001', 1, 300.00, 10.00, 310.00, 'Kunde hat abgebrochen', 1);

INSERT IGNORE INTO shifts (userId, startTime, endTime, breakTime, notes, status) VALUES
(1, '2024-12-01 08:00:00', '2024-12-01 17:00:00', 60, 'Reguläre Arbeitszeit', 'completed');

-- Permissions for the app user
GRANT ALL PRIVILEGES ON geldtransfer_db.* TO 'appuser'@'%';
FLUSH PRIVILEGES;

-- Status anzeigen
SELECT 'Datenbank erfolgreich initialisiert!' AS status;
SELECT COUNT(*) AS user_count FROM users;
SELECT COUNT(*) AS provider_count FROM providers;
SELECT COUNT(*) AS transaction_count FROM transactions;
SELECT COUNT(*) AS dropout_count FROM dropouts;
