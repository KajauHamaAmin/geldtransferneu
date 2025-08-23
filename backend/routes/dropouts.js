const express = require('express');
const Dropout = require('../models/Dropout');
const router = express.Router();

// Alle Drop-Outs abrufen
router.get('/', async (req, res) => {
    try {
        const dropouts = await Dropout.find()
            .populate('employee', 'firstName lastName username')
            .sort({ timestamp: -1 });

        res.json({
            success: true,
            data: dropouts
        });
    } catch (error) {
        console.error('Fehler beim Abrufen der Drop-Outs:', error);
        res.status(500).json({
            success: false,
            message: 'Serverfehler beim Abrufen der Drop-Outs'
        });
    }
});

// Drop-Out erstellen
router.post('/', async (req, res) => {
    try {
        const {
            provider,
            amount,
            reason,
            employee,
            notes
        } = req.body;

        const dropout = new Dropout({
            provider,
            amount: parseFloat(amount),
            reason,
            employee,
            notes,
            timestamp: new Date()
        });

        await dropout.save();
        await dropout.populate('employee', 'firstName lastName username');

        res.status(201).json({
            success: true,
            message: 'Drop-Out erfolgreich erstellt',
            data: dropout
        });

    } catch (error) {
        console.error('Fehler beim Erstellen des Drop-Outs:', error);
        res.status(500).json({
            success: false,
            message: 'Serverfehler beim Erstellen des Drop-Outs'
        });
    }
});

// Drop-Out löschen
router.delete('/:id', async (req, res) => {
    try {
        const dropout = await Dropout.findByIdAndDelete(req.params.id);
        
        if (!dropout) {
            return res.status(404).json({
                success: false,
                message: 'Drop-Out nicht gefunden'
            });
        }

        res.json({
            success: true,
            message: 'Drop-Out erfolgreich gelöscht'
        });

    } catch (error) {
        console.error('Fehler beim Löschen des Drop-Outs:', error);
        res.status(500).json({
            success: false,
            message: 'Serverfehler beim Löschen des Drop-Outs'
        });
    }
});

// Drop-Out Statistiken für Dashboard
router.get('/stats', async (req, res) => {
    try {
        // Gesamtsummen pro Anbieter
        const stats = await Dropout.aggregate([
            {
                $group: {
                    _id: '$provider',
                    totalAmount: { $sum: '$amount' },
                    count: { $sum: 1 }
                }
            }
        ]);

        // In einfaches Objekt umwandeln
        const result = {};
        stats.forEach(stat => {
            result[stat._id] = {
                amount: stat.totalAmount,
                count: stat.count
            };
        });

        res.json({
            success: true,
            data: result
        });

    } catch (error) {
        console.error('Fehler beim Abrufen der Drop-Out-Statistiken:', error);
        res.status(500).json({
            success: false,
            message: 'Serverfehler beim Abrufen der Statistiken'
        });
    }
});

module.exports = router;
