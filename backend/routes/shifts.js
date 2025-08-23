const express = require('express');
const Shift = require('../models/Shift');
const router = express.Router();

// Alle Schichten abrufen
router.get('/', async (req, res) => {
    try {
        const shifts = await Shift.find()
            .populate('employee', 'firstName lastName username')
            .sort({ startTime: -1 });

        res.json({
            success: true,
            data: shifts
        });
    } catch (error) {
        console.error('Fehler beim Abrufen der Schichten:', error);
        res.status(500).json({
            success: false,
            message: 'Serverfehler beim Abrufen der Schichten'
        });
    }
});

// Schicht starten
router.post('/start', async (req, res) => {
    try {
        const { employeeId } = req.body;

        // Prüfen ob bereits eine aktive Schicht läuft
        const activeShift = await Shift.findOne({ 
            employee: employeeId, 
            endTime: null 
        });

        if (activeShift) {
            return res.status(400).json({
                success: false,
                message: 'Es läuft bereits eine aktive Schicht'
            });
        }

        const shift = new Shift({
            employee: employeeId,
            startTime: new Date(),
            workTime: 0,
            breakTime: 0,
            overtime: 0
        });

        await shift.save();
        await shift.populate('employee', 'firstName lastName username');

        res.status(201).json({
            success: true,
            message: 'Schicht gestartet',
            data: shift
        });

    } catch (error) {
        console.error('Fehler beim Starten der Schicht:', error);
        res.status(500).json({
            success: false,
            message: 'Serverfehler beim Starten der Schicht'
        });
    }
});

// Schicht beenden
router.post('/end/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const shift = await Shift.findById(id);

        if (!shift) {
            return res.status(404).json({
                success: false,
                message: 'Schicht nicht gefunden'
            });
        }

        if (shift.endTime) {
            return res.status(400).json({
                success: false,
                message: 'Schicht bereits beendet'
            });
        }

        const endTime = new Date();
        const totalMinutes = Math.floor((endTime - shift.startTime) / 1000 / 60);
        const workTime = Math.max(0, totalMinutes - shift.breakTime);
        
        // Überstunden berechnen (über 8 Stunden = 480 Minuten)
        const overtime = Math.max(0, workTime - 480);

        shift.endTime = endTime;
        shift.workTime = workTime;
        shift.overtime = overtime;

        await shift.save();
        await shift.populate('employee', 'firstName lastName username');

        res.json({
            success: true,
            message: 'Schicht beendet',
            data: shift
        });

    } catch (error) {
        console.error('Fehler beim Beenden der Schicht:', error);
        res.status(500).json({
            success: false,
            message: 'Serverfehler beim Beenden der Schicht'
        });
    }
});

// Aktive Schicht abrufen
router.get('/active/:employeeId', async (req, res) => {
    try {
        const { employeeId } = req.params;
        
        const activeShift = await Shift.findOne({ 
            employee: employeeId, 
            endTime: null 
        }).populate('employee', 'firstName lastName username');

        res.json({
            success: true,
            data: activeShift
        });

    } catch (error) {
        console.error('Fehler beim Abrufen der aktiven Schicht:', error);
        res.status(500).json({
            success: false,
            message: 'Serverfehler beim Abrufen der aktiven Schicht'
        });
    }
});

module.exports = router;
