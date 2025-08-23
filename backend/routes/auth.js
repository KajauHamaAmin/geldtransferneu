const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const config = require('../../config/environment');
const router = express.Router();

// Login Route
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        // Benutzer suchen
        const user = await User.findOne({ username });
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Ungültige Anmeldedaten'
            });
        }

        // Passwort prüfen
        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            return res.status(401).json({
                success: false,
                message: 'Ungültige Anmeldedaten'
            });
        }

        // JWT Token erstellen
        const token = jwt.sign(
            { 
                userId: user._id,
                username: user.username,
                role: user.role 
            },
            config.JWT_SECRET,
            { expiresIn: config.JWT_EXPIRES_IN }
        );

        // Sicherheitsereignis loggen
        await logSecurityEvent(user._id, 'LOGIN', 'Erfolgreiche Anmeldung');

        res.json({
            success: true,
            message: 'Anmeldung erfolgreich',
            token,
            user: {
                id: user._id,
                username: user.username,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
                email: user.email,
                position: user.position
            }
        });

    } catch (error) {
        console.error('Login-Fehler:', error);
        res.status(500).json({
            success: false,
            message: 'Serverfehler beim Login'
        });
    }
});

// Passwort ändern
router.post('/change-password', async (req, res) => {
    try {
        const { userId, currentPassword, newPassword } = req.body;

        // Benutzer suchen
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Benutzer nicht gefunden'
            });
        }

        // Aktuelles Passwort prüfen
        const isValidPassword = await bcrypt.compare(currentPassword, user.password);
        if (!isValidPassword) {
            return res.status(401).json({
                success: false,
                message: 'Aktuelles Passwort ist falsch'
            });
        }

        // Neues Passwort hashen
        const hashedPassword = await bcrypt.hash(newPassword, config.BCRYPT_ROUNDS);
        
        // Passwort aktualisieren
        await User.findByIdAndUpdate(userId, { password: hashedPassword });

        // Sicherheitsereignis loggen
        await logSecurityEvent(userId, 'PASSWORD_CHANGE', 'Passwort geändert');

        res.json({
            success: true,
            message: 'Passwort erfolgreich geändert'
        });

    } catch (error) {
        console.error('Passwort-Änderung-Fehler:', error);
        res.status(500).json({
            success: false,
            message: 'Serverfehler beim Passwort ändern'
        });
    }
});

// Token validieren
router.post('/validate', async (req, res) => {
    try {
        const { token } = req.body;

        const decoded = jwt.verify(token, config.JWT_SECRET);
        const user = await User.findById(decoded.userId);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Token ungültig'
            });
        }

        res.json({
            success: true,
            user: {
                id: user._id,
                username: user.username,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
                email: user.email,
                position: user.position
            }
        });

    } catch (error) {
        res.status(401).json({
            success: false,
            message: 'Token ungültig'
        });
    }
});

// Hilfsfunktion für Sicherheitslog
async function logSecurityEvent(userId, action, details) {
    try {
        const SecurityLog = require('../models/SecurityLog');
        await SecurityLog.create({
            userId,
            action,
            details,
            timestamp: new Date(),
            ipAddress: '127.0.0.1' // TODO: Echte IP implementieren
        });
    } catch (error) {
        console.error('Fehler beim Loggen des Sicherheitsereignisses:', error);
    }
}

module.exports = router;
