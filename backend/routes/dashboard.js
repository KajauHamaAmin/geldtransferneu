const express = require('express');
const Transfer = require('../models/Transfer');
const Dropout = require('../models/Dropout');
const User = require('../models/User');
const router = express.Router();

// Dashboard-Daten abrufen
router.get('/', async (req, res) => {
    try {
        // Transfer-Statistiken pro Anbieter
        const transferStats = await Transfer.aggregate([
            {
                $group: {
                    _id: '$provider',
                    totalAmount: { $sum: '$amount' },
                    totalFees: { $sum: '$fees' },
                    count: { $sum: 1 }
                }
            }
        ]);

        // Drop-Out-Statistiken pro Anbieter
        const dropoutStats = await Dropout.aggregate([
            {
                $group: {
                    _id: '$provider',
                    totalAmount: { $sum: '$amount' },
                    count: { $sum: 1 }
                }
            }
        ]);

        // Statistiken kombinieren
        const providers = ['Western Union', 'Ria', 'MoneyGram'];
        const dashboardData = {};

        providers.forEach(provider => {
            const transferData = transferStats.find(t => t._id === provider) || { totalAmount: 0, totalFees: 0, count: 0 };
            const dropoutData = dropoutStats.find(d => d._id === provider) || { totalAmount: 0, count: 0 };

            dashboardData[provider] = {
                transfers: {
                    amount: transferData.totalAmount,
                    fees: transferData.totalFees,
                    count: transferData.count
                },
                dropouts: {
                    amount: dropoutData.totalAmount,
                    count: dropoutData.count
                },
                netAmount: transferData.totalAmount - dropoutData.totalAmount
            };
        });

        // Gesamtstatistiken
        const totalTransfers = transferStats.reduce((sum, t) => sum + t.totalAmount, 0);
        const totalFees = transferStats.reduce((sum, t) => sum + t.totalFees, 0);
        const totalDropouts = dropoutStats.reduce((sum, d) => sum + d.totalAmount, 0);

        dashboardData.totals = {
            transfers: totalTransfers,
            fees: totalFees,
            dropouts: totalDropouts,
            net: totalTransfers - totalDropouts
        };

        res.json({
            success: true,
            data: dashboardData
        });

    } catch (error) {
        console.error('Fehler beim Abrufen der Dashboard-Daten:', error);
        res.status(500).json({
            success: false,
            message: 'Serverfehler beim Abrufen der Dashboard-Daten'
        });
    }
});

// Systeminfo
router.get('/system', async (req, res) => {
    try {
        const userCount = await User.countDocuments();
        const transferCount = await Transfer.countDocuments();
        const dropoutCount = await Dropout.countDocuments();

        const systemInfo = {
            users: userCount,
            transfers: transferCount,
            dropouts: dropoutCount,
            uptime: process.uptime(),
            timestamp: new Date()
        };

        res.json({
            success: true,
            data: systemInfo
        });

    } catch (error) {
        console.error('Fehler beim Abrufen der Systeminfo:', error);
        res.status(500).json({
            success: false,
            message: 'Serverfehler beim Abrufen der Systeminfo'
        });
    }
});

module.exports = router;
