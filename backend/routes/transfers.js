const express = require('express');
const Transfer = require('../models/Transfer');
const router = express.Router();

// Alle Transfers abrufen
router.get('/', async (req, res) => {
    try {
        const transfers = await Transfer.find()
            .populate('employee', 'firstName lastName username')
            .sort({ timestamp: -1 });

        res.json({
            success: true,
            data: transfers
        });
    } catch (error) {
        console.error('Fehler beim Abrufen der Transfers:', error);
        res.status(500).json({
            success: false,
            message: 'Serverfehler beim Abrufen der Transfers'
        });
    }
});

// Transfer erstellen
router.post('/', async (req, res) => {
    try {
        const {
            transactionNumber,
            provider,
            transactionDirection,
            amount,
            fees,
            employee,
            receiverName,
            receiverPhone,
            receiverAddress,
            senderName,
            senderPhone,
            notes
        } = req.body;

        const total = parseFloat(amount) + parseFloat(fees);

        const transfer = new Transfer({
            transactionNumber,
            provider,
            transactionDirection,
            amount: parseFloat(amount),
            fees: parseFloat(fees),
            total,
            employee,
            receiverName,
            receiverPhone,
            receiverAddress,
            senderName,
            senderPhone,
            notes,
            timestamp: new Date()
        });

        await transfer.save();
        await transfer.populate('employee', 'firstName lastName username');

        res.status(201).json({
            success: true,
            message: 'Transfer erfolgreich erstellt',
            data: transfer
        });

    } catch (error) {
        console.error('Fehler beim Erstellen des Transfers:', error);
        res.status(500).json({
            success: false,
            message: 'Serverfehler beim Erstellen des Transfers'
        });
    }
});

// Transfer löschen (stornieren)
router.delete('/:id', async (req, res) => {
    try {
        const transfer = await Transfer.findByIdAndDelete(req.params.id);
        
        if (!transfer) {
            return res.status(404).json({
                success: false,
                message: 'Transfer nicht gefunden'
            });
        }

        res.json({
            success: true,
            message: 'Transfer erfolgreich storniert'
        });

    } catch (error) {
        console.error('Fehler beim Stornieren des Transfers:', error);
        res.status(500).json({
            success: false,
            message: 'Serverfehler beim Stornieren des Transfers'
        });
    }
});

// Transfers nach Anbieter filtern
router.get('/provider/:provider', async (req, res) => {
    try {
        const { provider } = req.params;
        const transfers = await Transfer.find({ provider })
            .populate('employee', 'firstName lastName username')
            .sort({ timestamp: -1 });

        res.json({
            success: true,
            data: transfers
        });
    } catch (error) {
        console.error('Fehler beim Filtern der Transfers:', error);
        res.status(500).json({
            success: false,
            message: 'Serverfehler beim Filtern der Transfers'
        });
    }
});

// Dashboard-Statistiken für Transfers
router.get('/stats', async (req, res) => {
    try {
        // Gesamtsummen pro Anbieter
        const stats = await Transfer.aggregate([
            {
                $group: {
                    _id: '$provider',
                    totalAmount: { $sum: '$amount' },
                    totalFees: { $sum: '$fees' },
                    count: { $sum: 1 }
                }
            }
        ]);

        // In einfaches Objekt umwandeln
        const result = {};
        stats.forEach(stat => {
            result[stat._id] = {
                amount: stat.totalAmount,
                fees: stat.totalFees,
                count: stat.count
            };
        });

        res.json({
            success: true,
            data: result
        });

    } catch (error) {
        console.error('Fehler beim Abrufen der Transfer-Statistiken:', error);
        res.status(500).json({
            success: false,
            message: 'Serverfehler beim Abrufen der Statistiken'
        });
    }
});

module.exports = router;
