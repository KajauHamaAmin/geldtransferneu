const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3002;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('frontend'));

// MySQL Connection Pool - Singleton Pattern
const pool = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_NAME || 'geldtransfer_db',
    waitForConnections: true,
    connectionLimit: process.env.DB_CONNECTION_LIMIT || 10,
    queueLimit: process.env.DB_QUEUE_LIMIT || 0,
    connectTimeout: process.env.DB_CONNECT_TIMEOUT || 60000,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0
});

// Health Check Endpoint
app.get('/health/db', async (req, res) => {
    try {
        await pool.query('SELECT 1');
        res.status(200).json({ status: 'ok', message: 'Database connection healthy' });
    } catch (error) {
        console.error('Health check failed:', error);
        res.status(503).json({ 
            status: 'error', 
            message: 'Database connection failed',
            error: error.code,
            fatal: error.fatal
        });
    }
});

// Heartbeat to prevent idle disconnects
setInterval(async () => {
    try {
        await pool.query('SELECT 1');
    } catch (error) {
        console.error('Heartbeat failed:', error);
    }
}, 5 * 60 * 1000); // Every 5 minutes

// Database connection test at startup
pool.query('SELECT 1')
    .then(() => console.log('✅ Database connection established successfully'))
    .catch(err => console.error('❌ Database connection failed:', err));

// Event handlers for pool errors
pool.on('error', (err) => {
    console.error('Database pool error:', {
        code: err.code,
        fatal: err.fatal,
        message: err.message
    });
});

pool.on('connection', (connection) => {
    console.log('New database connection established');
    
    connection.on('error', (err) => {
        console.error('Connection error:', {
            code: err.code,
            fatal: err.fatal,
            message: err.message
        });
    });
});

// API Routes
app.get('/api/status', (req, res) => {
    res.json({ 
        status: 'running', 
        port: PORT, 
        timestamp: new Date().toISOString() 
    });
});

// Users API
app.get('/api/users', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT id, username, firstName, lastName, role, active FROM users');
        res.json(rows);
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ error: 'Failed to fetch users' });
    }
});

app.post('/api/users', async (req, res) => {
    try {
        const { username, password, firstName, lastName, role } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const [result] = await pool.query(
            'INSERT INTO users (username, password, firstName, lastName, role) VALUES (?, ?, ?, ?, ?)',
            [username, hashedPassword, firstName, lastName, role || 'MITARBEITER']
        );
        
        res.status(201).json({ 
            id: result.insertId, 
            message: 'User created successfully' 
        });
    } catch (error) {
        console.error('Error creating user:', error);
        res.status(500).json({ error: 'Failed to create user' });
    }
});

app.put('/api/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { username, firstName, lastName, role } = req.body;
        
        await pool.query(
            'UPDATE users SET username = ?, firstName = ?, lastName = ?, role = ? WHERE id = ?',
            [username, firstName, lastName, role, id]
        );
        
        res.json({ message: 'User updated successfully' });
    } catch (error) {
        console.error('Error updating user:', error);
        res.status(500).json({ error: 'Failed to update user' });
    }
});

app.delete('/api/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        await pool.query('DELETE FROM users WHERE id = ?', [id]);
        
        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).json({ error: 'Failed to delete user' });
    }
});

// Providers API
app.get('/api/providers', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM providers WHERE active = true');
        res.json(rows);
    } catch (error) {
        console.error('Error fetching providers:', error);
        res.status(500).json({ error: 'Failed to fetch providers' });
    }
});

app.post('/api/providers', async (req, res) => {
    try {
        const { name, description } = req.body;
        
        const [result] = await pool.query(
            'INSERT INTO providers (name, description) VALUES (?, ?)',
            [name, description]
        );
        
        res.status(201).json({ 
            id: result.insertId, 
            message: 'Provider created successfully' 
        });
    } catch (error) {
        console.error('Error creating provider:', error);
        res.status(500).json({ error: 'Failed to create provider' });
    }
});

// Transactions API
app.get('/api/transactions', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT t.*, p.name as providerName, u.firstName, u.lastName 
            FROM transactions t 
            JOIN providers p ON t.providerId = p.id 
            JOIN users u ON t.employeeId = u.id 
            ORDER BY t.createdAt DESC
        `);
        res.json(rows);
    } catch (error) {
        console.error('Error fetching transactions:', error);
        res.status(500).json({ error: 'Failed to fetch transactions' });
    }
});

app.post('/api/transactions', async (req, res) => {
    try {
        const { 
            amount, fees, total, provider_name, type, employee_name, status 
        } = req.body;
        
        // Provider ID aus dem Namen finden
        const [providerRows] = await pool.query('SELECT id FROM providers WHERE name = ?', [provider_name]);
        if (providerRows.length === 0) {
            return res.status(400).json({ error: 'Provider not found' });
        }
        const providerId = providerRows[0].id;
        
        // Employee ID aus dem Namen finden oder erstellen
        let employeeId;
        const [employeeRows] = await pool.query('SELECT id FROM users WHERE username = ?', [employee_name]);
        if (employeeRows.length === 0) {
            // Fallback: Admin-User verwenden
            const [adminRows] = await pool.query('SELECT id FROM users WHERE username = ?', ['admin']);
            employeeId = adminRows.length > 0 ? adminRows[0].id : 1;
        } else {
            employeeId = employeeRows[0].id;
        }
        
        // Referenznummer generieren
        const referenceNumber = `REF${Date.now()}`;
        
        // Direction mappen
        const direction = type === 'sent' ? 'send' : 'pickup';
        
        const [result] = await pool.query(`
            INSERT INTO transactions 
            (referenceNumber, providerId, amount, fees, total, direction, status, employeeId, notes) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [referenceNumber, providerId, amount, fees, total, direction, status || 'pending', employeeId, '']);
        
        res.status(201).json({ 
            id: result.insertId, 
            message: 'Transaction created successfully' 
        });
    } catch (error) {
        console.error('Error creating transaction:', error);
        res.status(500).json({ error: 'Failed to create transaction' });
    }
});

app.put('/api/transactions/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const {
            amount, fees, total, provider_name, type, employee_name
        } = req.body;
        
        // Provider ID aus dem Namen finden
        const [providerRows] = await pool.query('SELECT id FROM providers WHERE name = ?', [provider_name]);
        if (providerRows.length === 0) {
            return res.status(400).json({ error: 'Provider not found' });
        }
        const providerId = providerRows[0].id;
        
        // Employee ID aus dem Namen finden
        let employeeId;
        const [employeeRows] = await pool.query('SELECT id FROM users WHERE username = ?', [employee_name]);
        if (employeeRows.length === 0) {
            // Fallback: Admin-User verwenden
            const [adminRows] = await pool.query('SELECT id FROM users WHERE username = ?', ['admin']);
            employeeId = adminRows.length > 0 ? adminRows[0].id : 1;
        } else {
            employeeId = employeeRows[0].id;
        }
        
        const direction = type === 'sent' ? 'send' : 'pickup';
        
        await pool.query(`
            UPDATE transactions 
            SET providerId = ?, amount = ?, fees = ?, total = ?, direction = ?, employeeId = ? 
            WHERE id = ?
        `, [providerId, amount, fees, total, direction, employeeId, id]);
        
        res.json({ message: 'Transaction updated successfully' });
    } catch (error) {
        console.error('Error updating transaction:', error);
        res.status(500).json({ error: 'Failed to update transaction' });
    }
});

app.delete('/api/transactions/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        await pool.query('DELETE FROM transactions WHERE id = ?', [id]);
        
        res.json({ message: 'Transaction deleted successfully' });
    } catch (error) {
        console.error('Error deleting transaction:', error);
        res.status(500).json({ error: 'Failed to delete transaction' });
    }
});

// Dropouts API
app.get('/api/dropouts', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT d.*, p.name as providerName, u.firstName, u.lastName 
            FROM dropouts d 
            JOIN providers p ON d.providerId = p.id 
            JOIN users u ON d.employeeId = u.id 
            ORDER BY d.createdAt DESC
        `);
        res.json(rows);
    } catch (error) {
        console.error('Error fetching dropouts:', error);
        res.status(500).json({ error: 'Failed to fetch dropouts' });
    }
});

app.post('/api/dropouts', async (req, res) => {
    try {
        const { 
            amount, provider_name, reason, employee_name 
        } = req.body;
        
        // Provider ID aus dem Namen finden
        const [providerRows] = await pool.query('SELECT id FROM providers WHERE name = ?', [provider_name]);
        if (providerRows.length === 0) {
            return res.status(400).json({ error: 'Provider not found' });
        }
        const providerId = providerRows[0].id;
        
        // Employee ID aus dem Namen finden oder erstellen
        let employeeId;
        const [employeeRows] = await pool.query('SELECT id FROM users WHERE username = ?', [employee_name]);
        if (employeeRows.length === 0) {
            // Fallback: Admin-User verwenden
            const [adminRows] = await pool.query('SELECT id FROM users WHERE username = ?', ['admin']);
            employeeId = adminRows.length > 0 ? adminRows[0].id : 1;
        } else {
            employeeId = employeeRows[0].id;
        }
        
        // Dropout-Nummer generieren
        const dropoutNumber = `DROP${Date.now()}`;
        
        const [result] = await pool.query(`
            INSERT INTO dropouts 
            (dropoutNumber, providerId, amount, fees, total, reason, employeeId) 
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [dropoutNumber, providerId, amount, 0, amount, reason, employeeId]);
        
        res.status(201).json({ 
            id: result.insertId, 
            message: 'Dropout created successfully' 
        });
    } catch (error) {
        console.error('Error creating dropout:', error);
        res.status(500).json({ error: 'Failed to create dropout' });
    }
});

app.put('/api/dropouts/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const {
            amount, provider_name, reason, employee_name
        } = req.body;
        
        // Provider ID aus dem Namen finden
        const [providerRows] = await pool.query('SELECT id FROM providers WHERE name = ?', [provider_name]);
        if (providerRows.length === 0) {
            return res.status(400).json({ error: 'Provider not found' });
        }
        const providerId = providerRows[0].id;
        
        // Employee ID aus dem Namen finden
        let employeeId;
        const [employeeRows] = await pool.query('SELECT id FROM users WHERE username = ?', [employee_name]);
        if (employeeRows.length === 0) {
            // Fallback: Admin-User verwenden
            const [adminRows] = await pool.query('SELECT id FROM users WHERE username = ?', ['admin']);
            employeeId = adminRows.length > 0 ? adminRows[0].id : 1;
        } else {
            employeeId = employeeRows[0].id;
        }
        
        await pool.query(`
            UPDATE dropouts 
            SET providerId = ?, amount = ?, total = ?, reason = ?, employeeId = ? 
            WHERE id = ?
        `, [providerId, amount, amount, reason, employeeId, id]);
        
        res.json({ message: 'Dropout updated successfully' });
    } catch (error) {
        console.error('Error updating dropout:', error);
        res.status(500).json({ error: 'Failed to update dropout' });
    }
});

app.delete('/api/dropouts/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        await pool.query('DELETE FROM dropouts WHERE id = ?', [id]);
        
        res.json({ message: 'Dropout deleted successfully' });
    } catch (error) {
        console.error('Error deleting dropout:', error);
        res.status(500).json({ error: 'Failed to delete dropout' });
    }
});

// Shifts API
app.get('/api/shifts', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT s.*, u.firstName, u.lastName 
            FROM shifts s 
            JOIN users u ON s.userId = u.id 
            ORDER BY s.startTime DESC
        `);
        res.json(rows);
    } catch (error) {
        console.error('Error fetching shifts:', error);
        res.status(500).json({ error: 'Failed to fetch shifts' });
    }
});

app.post('/api/shifts', async (req, res) => {
    try {
        const { userId, startTime, endTime, breakTime, notes, status } = req.body;
        
        const [result] = await pool.query(`
            INSERT INTO shifts (userId, startTime, endTime, breakTime, notes, status) 
            VALUES (?, ?, ?, ?, ?, ?)
        `, [userId, startTime, endTime, breakTime || 0, notes, status || 'active']);
        
        res.status(201).json({ 
            id: result.insertId, 
            message: 'Shift created successfully' 
        });
    } catch (error) {
        console.error('Error creating shift:', error);
        res.status(500).json({ error: 'Failed to create shift' });
    }
});

// Authentication
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        const [users] = await pool.query(
            'SELECT * FROM users WHERE username = ? AND active = true',
            [username]
        );
        
        if (users.length === 0) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        const user = users[0];
        const isValidPassword = await bcrypt.compare(password, user.password);
        
        if (!isValidPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        const token = jwt.sign(
            { userId: user.id, username: user.username, role: user.role },
            process.env.JWT_SECRET || 'geldtransfer-secret-key-2024-pro',
            { expiresIn: '24h' }
        );
        
        res.json({
            token,
            user: {
                id: user.id,
                username: user.username,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
});

// Kasse API
app.get('/api/kasse', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT k.*, p.name as providerName, u.firstName, u.lastName 
            FROM kasse k 
            JOIN providers p ON k.providerId = p.id 
            JOIN users u ON k.employeeId = u.id 
            ORDER BY k.createdAt DESC
        `);
        res.json(rows);
    } catch (error) {
        console.error('Error fetching kasse:', error);
        res.status(500).json({ error: 'Failed to fetch kasse' });
    }
});

app.post('/api/kasse', async (req, res) => {
    try {
        const { 
            amount, provider_name, type, reason, employee_name 
        } = req.body;
        
        // Provider ID aus dem Namen finden
        const [providerRows] = await pool.query('SELECT id FROM providers WHERE name = ?', [provider_name]);
        if (providerRows.length === 0) {
            return res.status(400).json({ error: 'Provider not found' });
        }
        const providerId = providerRows[0].id;
        
        // Employee ID aus dem Namen finden oder erstellen
        let employeeId;
        const [employeeRows] = await pool.query('SELECT id FROM users WHERE username = ?', [employee_name]);
        if (employeeRows.length === 0) {
            // Fallback: Admin-User verwenden
            const [adminRows] = await pool.query('SELECT id FROM users WHERE username = ?', ['admin']);
            employeeId = adminRows.length > 0 ? adminRows[0].id : 1;
        } else {
            employeeId = employeeRows[0].id;
        }
        
        const [result] = await pool.query(`
            INSERT INTO kasse 
            (amount, providerId, type, reason, employeeId) 
            VALUES (?, ?, ?, ?, ?)
        `, [amount, providerId, type, reason, employeeId]);
        
        res.status(201).json({ 
            id: result.insertId, 
            message: 'Kasse entry created successfully' 
        });
    } catch (error) {
        console.error('Error creating kasse entry:', error);
        res.status(500).json({ error: 'Failed to create kasse entry' });
    }
});

app.put('/api/kasse/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const {
            amount, provider_name, type, reason, employee_name
        } = req.body;
        
        // Provider ID aus dem Namen finden
        const [providerRows] = await pool.query('SELECT id FROM providers WHERE name = ?', [provider_name]);
        if (providerRows.length === 0) {
            return res.status(400).json({ error: 'Provider not found' });
        }
        const providerId = providerRows[0].id;
        
        // Employee ID aus dem Namen finden
        let employeeId;
        const [employeeRows] = await pool.query('SELECT id FROM users WHERE username = ?', [employee_name]);
        if (employeeRows.length === 0) {
            // Fallback: Admin-User verwenden
            const [adminRows] = await pool.query('SELECT id FROM users WHERE username = ?', ['admin']);
            employeeId = adminRows.length > 0 ? adminRows[0].id : 1;
        } else {
            employeeId = employeeRows[0].id;
        }
        
        await pool.query(`
            UPDATE kasse 
            SET providerId = ?, amount = ?, type = ?, reason = ?, employeeId = ? 
            WHERE id = ?
        `, [providerId, amount, type, reason, employeeId, id]);
        
        res.json({ message: 'Kasse entry updated successfully' });
    } catch (error) {
        console.error('Error updating kasse entry:', error);
        res.status(500).json({ error: 'Failed to update kasse entry' });
    }
});

app.delete('/api/kasse/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        await pool.query('DELETE FROM kasse WHERE id = ?', [id]);
        
        res.json({ message: 'Kasse entry deleted successfully' });
    } catch (error) {
        console.error('Error deleting kasse entry:', error);
        res.status(500).json({ error: 'Failed to delete kasse entry' });
    }
});

// Serve frontend
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ error: 'Internal server error' });
});

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('\n🔄 Shutting down gracefully...');
    try {
        await pool.end();
        console.log('✅ Database connections closed');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error during shutdown:', error);
        process.exit(1);
    }
});

process.on('SIGTERM', async () => {
    console.log('\n🔄 Shutting down gracefully...');
    try {
        await pool.end();
        console.log('✅ Database connections closed');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error during shutdown:', error);
        process.exit(1);
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`🌐 Health check: http://localhost:${PORT}/health/db`);
    console.log(`📊 API status: http://localhost:${PORT}/api/status`);
});