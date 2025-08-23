const express = require('express');
const SecurityLog = require('../models/SecurityLog');
const router = express.Router();

// Alle Sicherheitsereignisse abrufen
router.get('/', async (req, res) => {
    try {
        const logs = await SecurityLog.find()
            .populate('userId', 'firstName lastName username')
            .sort({ timestamp: -1 })
            .limit(100); // Nur die letzten 100 Einträge

        res.json({
            success: true,
            data: logs
        });
    } catch (error) {
        console.error('Fehler beim Abrufen der Sicherheitslogs:', error);
        res.status(500).json({
            success: false,
            message: 'Serverfehler beim Abrufen der Sicherheitslogs'
        });
    }
});

// Sicherheitsereignis hinzufügen
router.post('/', async (req, res) => {
    try {
        const { userId, action, details, ipAddress } = req.body;

        const securityLog = new SecurityLog({
            userId,
            action,
            details,
            ipAddress: ipAddress || '127.0.0.1',
            timestamp: new Date()
        });

        await securityLog.save();
        await securityLog.populate('userId', 'firstName lastName username');

        res.status(201).json({
            success: true,
            message: 'Sicherheitsereignis geloggt',
            data: securityLog
        });

    } catch (error) {
        console.error('Fehler beim Loggen des Sicherheitsereignisses:', error);
        res.status(500).json({
            success: false,
            message: 'Serverfehler beim Loggen des Sicherheitsereignisses'
        });
    }
});

// Sicherheitslogs nach Benutzer filtern
router.get('/user/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        
        const logs = await SecurityLog.find({ userId })
            .populate('userId', 'firstName lastName username')
            .sort({ timestamp: -1 });

        res.json({
            success: true,
            data: logs
        });

    } catch (error) {
        console.error('Fehler beim Filtern der Sicherheitslogs:', error);
        res.status(500).json({
            success: false,
            message: 'Serverfehler beim Filtern der Sicherheitslogs'
        });
    }
});

module.exports = router;
