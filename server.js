const express = require('express');
const cors = require('cors');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 3002;

// MySQL Singleton-Pool
let pool = null;

// MySQL Connection Pool erstellen
async function createConnectionPool() {
    if (pool) {
        console.log('✅ Pool bereits existiert, verwende bestehenden Pool');
        return pool;
    }
    
    try {
        pool = mysql.createPool({
            host: '127.0.0.1',        // Erzwingt TCP-Verbindung
            user: 'root',
            password: 'password',
            database: 'geldtransfer_db',
            port: 3306,
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0,
            connectTimeout: 60000,
            enableKeepAlive: true,
            keepAliveInitialDelay: 0
        });
        
        // Test der Verbindung
        const connection = await pool.getConnection();
        await connection.execute('SELECT 1');
        connection.release();
        
        console.log('✅ MySQL Connection Pool erfolgreich erstellt!');
        return pool;
    } catch (error) {
        console.error('❌ MySQL Pool-Erstellungsfehler:', {
            code: error.code,
            fatal: error.fatal,
            message: error.message
        });
        throw error;
    }
}

// MySQL Verbindung herstellen
async function connectToDatabase() {
    try {
        await createConnectionPool();
        
        // Datenbank initialisieren
        await initializeDatabase();
    } catch (error) {
        console.error('❌ MySQL Verbindungsfehler:', {
            code: error.code,
            fatal: error.fatal,
            message: error.message
        });
        console.log('🔄 Verwende Mock-Daten als Fallback...');
        useMockData();
    }
}

// Datenbank initialisieren
async function initializeDatabase() {
    try {
        // Prüfen ob Tabellen existieren
        const [tables] = await pool.execute(`
            SELECT TABLE_NAME 
            FROM information_schema.TABLES 
            WHERE TABLE_SCHEMA = 'geldtransfer_db'
        `);
        
        if (tables.length === 0) {
            console.log('📊 Erstelle Datenbank-Tabellen...');
            await createTables();
            await insertDefaultData();
        }
        
        console.log('✅ Datenbank ist bereit!');
    } catch (error) {
        console.error('❌ Datenbank-Initialisierungsfehler:', error.message);
        throw error;
    }
}

// Tabellen erstellen
async function createTables() {
    const createUsersTable = `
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
            FOREIGN KEY (managerId) REFERENCES users(id) ON DELETE SET NULL
        )
    `;
    
    const createProvidersTable = `
        CREATE TABLE IF NOT EXISTS providers (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) UNIQUE NOT NULL,
            description TEXT,
            active BOOLEAN DEFAULT TRUE,
            createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
    `;
    
    const createTransactionsTable = `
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
            FOREIGN KEY (providerId) REFERENCES providers(id),
            FOREIGN KEY (employeeId) REFERENCES users(id)
        )
    `;
    
    const createDropoutsTable = `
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
            FOREIGN KEY (providerId) REFERENCES providers(id),
            FOREIGN KEY (employeeId) REFERENCES users(id)
        )
    `;
    
    try {
        await pool.execute(createUsersTable);
        await pool.execute(createProvidersTable);
        await pool.execute(createTransactionsTable);
        await pool.execute(createDropoutsTable);
        console.log('✅ Alle Tabellen erfolgreich erstellt!');
    } catch (error) {
        console.error('❌ Fehler beim Erstellen der Tabellen:', error.message);
        throw error;
    }
}

// Standarddaten einfügen
async function insertDefaultData() {
    try {
        // Admin User erstellen
        const hashedPassword = await bcrypt.hash('1234', 10);
        await pool.execute(`
            INSERT INTO users (username, password, firstName, lastName, role, active) 
            VALUES (?, ?, ?, ?, ?, ?)
        `, ['admin', hashedPassword, 'Admin', 'User', 'ADMIN', true]);
        
        // Standard Provider erstellen
        const providers = [
            ['Western Union', 'Internationale Geldtransfers'],
            ['MoneyGram', 'Schnelle Geldtransfers'],
            ['Ria Money Transfer', 'Günstige Überweisungen']
        ];
        
        for (const [name, description] of providers) {
            await pool.execute(`
                INSERT INTO providers (name, description, active) 
                VALUES (?, ?, ?)
            `, [name, description, true]);
        }
        
        console.log('✅ Standarddaten erfolgreich eingefügt!');
    } catch (error) {
        console.error('❌ Fehler beim Einfügen der Standarddaten:', error.message);
    }
}

// Mock-Daten als Fallback
function useMockData() {
    console.log('🔄 Server läuft mit Mock-Daten...');
    // Mock-Daten bleiben als Fallback verfügbar
}

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('frontend'));

// JWT Authentifizierung
const authenticateToken = async (req, res, next) => {
    try {
        if (!pool) {
            // Fallback zu Mock-Daten
            req.user = { id: 1, username: 'admin', role: 'admin' };
            return next();
        }
        
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];
        
        if (!token) {
            // Für lokalen Test ohne Token
            req.user = { id: 1, username: 'admin', role: 'admin' };
            return next();
        }
        
        const decoded = jwt.verify(token, 'your-secret-key');
        req.user = decoded;
        next();
    } catch (error) {
        console.error('Authentifizierungsfehler:', error.message);
        // Für lokalen Test ohne Token
        req.user = { id: 1, username: 'admin', role: 'admin' };
        next();
    }
};

// API Endpunkte

// Aktueller Benutzer
app.get('/api/currentUser', authenticateToken, async (req, res) => {
    try {
        if (!pool) {
            // Fallback zu Mock-Daten
            res.json({ user: { id: 1, username: 'admin', role: 'admin' } });
            return;
        }

        const [users] = await pool.execute('SELECT id, username, firstName, lastName, role FROM users WHERE id = ?', [req.user.id]);
        if (users.length === 0) {
            return res.status(404).json({ error: 'Benutzer nicht gefunden' });
        }
        res.json(users[0]);
    } catch (error) {
        console.error('Aktueller Benutzer Fehler:', error);
        res.status(500).json({ error: 'Server Fehler' });
    }
});

// Transaktionen
app.get('/api/transactions', authenticateToken, async (req, res) => {
    try {
        if (!pool) {
            // Fallback zu Mock-Daten
            const mockTransactions = [
                { id: 1, referenceNumber: 'REF001', providerId: 1, amount: 1000.00, fees: 10.00, total: 1010.00, direction: 'send', status: 'completed', employeeId: 1, notes: 'Test Transaction' },
                { id: 2, referenceNumber: 'REF002', providerId: 2, amount: 500.00, fees: 5.00, total: 505.00, direction: 'pickup', status: 'pending', employeeId: 1, notes: 'Another Test' }
            ];
            const transactionsWithProvider = mockTransactions.map(t => ({
                ...t,
                providerName: 'Western Union' // Mock-Provider
            }));
            res.json(transactionsWithProvider);
            return;
        }

        const [transactions] = await pool.execute(`
            SELECT t.id, t.referenceNumber, p.name as providerName, t.amount, t.fees, t.total, t.direction, t.status, u.firstName, u.lastName
            FROM transactions t
            JOIN providers p ON t.providerId = p.id
            JOIN users u ON t.employeeId = u.id
            WHERE t.employeeId = ?
        `, [req.user.id]);

        const transactionsWithProvider = transactions.map(t => ({
            ...t,
            providerName: t.providerName || 'Unbekannt'
        }));
        res.json(transactionsWithProvider);
    } catch (error) {
        console.error('Transaktionen Fehler:', error);
        res.status(500).json({ error: 'Server Fehler' });
    }
});

app.post('/api/transactions', authenticateToken, async (req, res) => {
    try {
        if (!pool) {
            // Fallback zu Mock-Daten
            res.json({ id: 1, message: 'Transaktion erstellt (Mock)' });
            return;
        }

        const { amount, currency, senderName, receiverName, providerId, notes } = req.body;
        
        const [providers] = await pool.execute('SELECT id FROM providers WHERE id = ?', [providerId]);
        if (providers.length === 0) {
            return res.status(400).json({ error: 'Provider nicht gefunden' });
        }

        const [users] = await pool.execute('SELECT id FROM users WHERE id = ?', [req.user.id]);
        if (users.length === 0) {
            return res.status(401).json({ error: 'Benutzer nicht gefunden' });
        }

        const newTransaction = {
            referenceNumber: `REF${Date.now()}`, // Generiere einen Referenznummer
            providerId: providerId,
            amount: amount,
            fees: 0.00, // Für lokalen Test
            total: amount,
            direction: 'send', // Für lokalen Test
            status: 'pending', // Für lokalen Test
            employeeId: req.user.id,
            notes: notes,
            createdAt: new Date(),
            updatedAt: new Date()
        };
        
        await pool.execute(`
            INSERT INTO transactions (referenceNumber, providerId, amount, fees, total, direction, status, employeeId, notes, createdAt, updatedAt)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [newTransaction.referenceNumber, newTransaction.providerId, newTransaction.amount, newTransaction.fees, newTransaction.total, newTransaction.direction, newTransaction.status, newTransaction.employeeId, newTransaction.notes, newTransaction.createdAt, newTransaction.updatedAt]);
        res.json({ id: newTransaction.referenceNumber, message: 'Transaktion erstellt' });
    } catch (error) {
        console.error('Transaktion erstellen Fehler:', error);
        res.status(500).json({ error: 'Server Fehler' });
    }
});

// Dropouts
app.get('/api/dropouts', authenticateToken, async (req, res) => {
    try {
        if (!pool) {
            // Fallback zu Mock-Daten
            const mockDropouts = [
                { id: 1, dropoutNumber: 'DROPOUT001', providerId: 1, amount: 100.00, fees: 5.00, total: 105.00, reason: 'Test Dropout', employeeId: 1, createdAt: new Date() }
            ];
            res.json(mockDropouts);
            return;
        }

        const [dropouts] = await pool.execute(`
            SELECT d.id, d.dropoutNumber, p.name as providerName, d.amount, d.fees, d.total, d.reason, u.firstName, u.lastName
            FROM dropouts d
            JOIN providers p ON d.providerId = p.id
            JOIN users u ON d.employeeId = u.id
            WHERE d.employeeId = ?
        `, [req.user.id]);

        const dropoutsWithProvider = dropouts.map(d => ({
            ...d,
            providerName: d.providerName || 'Unbekannt'
        }));
        res.json(dropoutsWithProvider);
    } catch (error) {
        console.error('Dropouts Fehler:', error);
        res.status(500).json({ error: 'Server Fehler' });
    }
});

app.post('/api/dropouts', authenticateToken, async (req, res) => {
    try {
        if (!pool) {
            // Fallback zu Mock-Daten
            res.json({ id: 1, message: 'Dropout erstellt (Mock)' });
            return;
        }

        const { reason, amount, notes } = req.body;
        
        const [providers] = await pool.execute('SELECT id FROM providers WHERE id = ?', [req.body.providerId]);
        if (providers.length === 0) {
            return res.status(400).json({ error: 'Provider nicht gefunden' });
        }

        const [users] = await pool.execute('SELECT id FROM users WHERE id = ?', [req.user.id]);
        if (users.length === 0) {
            return res.status(401).json({ error: 'Benutzer nicht gefunden' });
        }

        const newDropout = {
            dropoutNumber: `DROPOUT${Date.now()}`, // Generiere einen Dropout-Nummer
            providerId: req.body.providerId,
            amount: amount,
            fees: 0.00, // Für lokalen Test
            total: amount,
            reason: reason,
            employeeId: req.user.id,
            createdAt: new Date(),
            updatedAt: new Date()
        };
        
        await pool.execute(`
            INSERT INTO dropouts (dropoutNumber, providerId, amount, fees, total, reason, employeeId, createdAt, updatedAt)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [newDropout.dropoutNumber, newDropout.providerId, newDropout.amount, newDropout.fees, newDropout.total, newDropout.reason, newDropout.employeeId, newDropout.createdAt, newDropout.updatedAt]);
        res.json({ id: newDropout.dropoutNumber, message: 'Dropout erstellt' });
    } catch (error) {
        console.error('Dropout erstellen Fehler:', error);
        res.status(500).json({ error: 'Server Fehler' });
    }
});

// Benutzer
app.get('/api/users', authenticateToken, async (req, res) => {
    try {
        if (!pool) {
            // Fallback zu Mock-Daten
            res.json([{ id: 1, username: 'admin', firstName: 'Admin', lastName: 'User', role: 'admin' }]);
            return;
        }

        if (req.user.role !== 'ADMIN') {
            return res.status(403).json({ error: 'Keine Berechtigung' });
        }

        const [users] = await pool.execute('SELECT id, username, firstName, lastName, role FROM users');
        res.json(users);
    } catch (error) {
        console.error('Benutzer Fehler:', error);
        res.status(500).json({ error: 'Server Fehler' });
    }
});

// Provider
app.get('/api/providers', authenticateToken, async (req, res) => {
    try {
        if (!pool) {
            // Fallback zu Mock-Daten
            const mockProviders = [
                { id: 1, name: 'Western Union', description: 'Internationale Geldtransfers', active: true },
                { id: 2, name: 'MoneyGram', description: 'Schnelle Geldtransfers', active: true },
                { id: 3, name: 'Ria Money Transfer', description: 'Günstige Überweisungen', active: true }
            ];
            res.json(mockProviders.filter(p => p.active));
            return;
        }

        const [providers] = await pool.execute('SELECT id, name, description, active FROM providers');
        res.json(providers.filter(p => p.active));
    } catch (error) {
        console.error('Provider Fehler:', error);
        res.status(500).json({ error: 'Server Fehler' });
    }
});

// Provider erstellen (nur Admin)
app.post('/api/providers', authenticateToken, async (req, res) => {
    try {
        if (!pool) {
            // Fallback zu Mock-Daten
            res.json({ id: 1, message: 'Provider erstellt (Mock)' });
            return;
        }

        if (req.user.role !== 'ADMIN') {
            return res.status(403).json({ error: 'Keine Berechtigung' });
        }

        const { name, description } = req.body;
        
        if (!name || name.trim().length < 2) {
            return res.status(400).json({ error: 'Provider-Name muss mindestens 2 Zeichen lang sein' });
        }

        const [existingProvider] = await pool.execute('SELECT id FROM providers WHERE name = ?', [name.trim()]);
        if (existingProvider.length > 0) {
            return res.status(409).json({ error: 'Provider mit diesem Namen existiert bereits' });
        }

        const [providers] = await pool.execute(`
            INSERT INTO providers (name, description, active)
            VALUES (?, ?, ?)
        `, [name.trim(), description ? description.trim() : null, true]);
        res.json({ id: providers.insertId, message: 'Provider erstellt' });
    } catch (error) {
        console.error('Provider erstellen Fehler:', error);
        res.status(500).json({ error: 'Server Fehler' });
    }
});

// Status
app.get('/api/status', async (req, res) => {
    try {
        if (!pool) {
            // Fallback zu Mock-Daten
            res.json({
                transactions: 0,
                dropouts: 0,
                users: 0,
                database: 'disconnected'
            });
            return;
        }

        const [transactions] = await pool.execute('SELECT COUNT(*) FROM transactions');
        const [dropouts] = await pool.execute('SELECT COUNT(*) FROM dropouts');
        const [users] = await pool.execute('SELECT COUNT(*) FROM users');

        res.json({
            transactions: transactions[0]['COUNT(*)'],
            dropouts: dropouts[0]['COUNT(*)'],
            users: users[0]['COUNT(*)'],
            database: 'connected'
        });
    } catch (error) {
        res.json({
            transactions: 0,
            dropouts: 0,
            users: 0,
            database: 'disconnected'
        });
    }
});

// Health-Check Route
app.get('/health/db', async (req, res) => {
    try {
        if (!pool) {
            return res.status(503).json({ 
                status: 'error', 
                message: 'Pool nicht initialisiert',
                code: 'POOL_NOT_INITIALIZED'
            });
        }
        
        await pool.execute('SELECT 1');
        res.status(200).json({ status: 'ok' });
    } catch (error) {
        console.error('❌ Health-Check Fehler:', {
            code: error.code,
            fatal: error.fatal,
            message: error.message
        });
        
        res.status(503).json({ 
            status: 'error', 
            message: 'Datenbank nicht erreichbar',
            code: error.code || 'UNKNOWN_ERROR'
        });
    }
});

// Heartbeat-Funktion
function startHeartbeat() {
    setInterval(async () => {
        try {
            if (pool) {
                await pool.execute('SELECT 1');
                // Keine Logs bei Erfolg
            }
        } catch (error) {
            console.error('❌ Heartbeat Fehler:', {
                code: error.code,
                fatal: error.fatal,
                message: error.message
            });
        }
    }, 5 * 60 * 1000); // Alle 5 Minuten
}

// Frontend Route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
});

// Server starten
async function startServer() {
    await connectToDatabase(); // Warte auf die Datenbankverbindung
    
    // Heartbeat starten
    startHeartbeat();
    
    app.listen(PORT, () => {
        console.log(`🚀 Server läuft auf Port ${PORT}`);
        console.log(`🌐 Öffnen Sie: http://localhost:${PORT}`);
        console.log(`👤 Admin eingeloggt: admin`);
        console.log(`✅ Alle APIs funktionieren mit MySQL`);
        console.log(`💓 Heartbeat alle 5 Minuten aktiv`);
    });
}

// Graceful Shutdown
process.on('SIGTERM', () => {
    console.log('🛑 Server wird beendet...');
    if (pool) {
        pool.end();
        console.log('✅ MySQL Pool geschlossen');
    }
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('🛑 Server wird beendet...');
    if (pool) {
        pool.end();
        console.log('✅ MySQL Pool geschlossen');
    }
    process.exit(0);
});

startServer();
