const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const config = require('../../config/environment');
const router = express.Router();

// Alle Benutzer abrufen
router.get('/', async (req, res) => {
    try {
        const users = await User.find()
            .select('-password') // Passwort nicht senden
            .sort({ created: -1 });

        res.json({
            success: true,
            data: users
        });
    } catch (error) {
        console.error('Fehler beim Abrufen der Benutzer:', error);
        res.status(500).json({
            success: false,
            message: 'Serverfehler beim Abrufen der Benutzer'
        });
    }
});

// Benutzer erstellen
router.post('/', async (req, res) => {
    try {
        const {
            username,
            password,
            firstName,
            lastName,
            phoneNumber,
            birthDate,
            email,
            address,
            department,
            position,
            role
        } = req.body;

        // Prüfen ob Benutzername bereits existiert
        const existingUser = await User.findOne({ username });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Benutzername bereits vergeben'
            });
        }

        // Passwort hashen
        const hashedPassword = await bcrypt.hash(password, config.BCRYPT_ROUNDS);

        const user = new User({
            username,
            password: hashedPassword,
            firstName,
            lastName,
            phoneNumber,
            birthDate: new Date(birthDate),
            email,
            address,
            department,
            position,
            role: role || 'MITARBEITER',
            created: new Date()
        });

        await user.save();

        // Passwort aus Antwort entfernen
        const userResponse = user.toObject();
        delete userResponse.password;

        res.status(201).json({
            success: true,
            message: 'Benutzer erfolgreich erstellt',
            data: userResponse
        });

    } catch (error) {
        console.error('Fehler beim Erstellen des Benutzers:', error);
        res.status(500).json({
            success: false,
            message: 'Serverfehler beim Erstellen des Benutzers'
        });
    }
});

// Benutzer aktualisieren
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = { ...req.body };

        // Passwort aus Update-Daten entfernen (separat behandeln)
        delete updateData.password;

        const user = await User.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Benutzer nicht gefunden'
            });
        }

        res.json({
            success: true,
            message: 'Benutzer erfolgreich aktualisiert',
            data: user
        });

    } catch (error) {
        console.error('Fehler beim Aktualisieren des Benutzers:', error);
        res.status(500).json({
            success: false,
            message: 'Serverfehler beim Aktualisieren des Benutzers'
        });
    }
});

// Benutzer löschen
router.delete('/:id', async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Benutzer nicht gefunden'
            });
        }

        res.json({
            success: true,
            message: 'Benutzer erfolgreich gelöscht'
        });

    } catch (error) {
        console.error('Fehler beim Löschen des Benutzers:', error);
        res.status(500).json({
            success: false,
            message: 'Serverfehler beim Löschen des Benutzers'
        });
    }
});

// Manager-Liste für Dropdowns
router.get('/managers', async (req, res) => {
    try {
        const managers = await User.find({ role: 'MANAGER' })
            .select('_id firstName lastName username')
            .sort({ firstName: 1 });

        res.json({
            success: true,
            data: managers
        });
    } catch (error) {
        console.error('Fehler beim Abrufen der Manager:', error);
        res.status(500).json({
            success: false,
            message: 'Serverfehler beim Abrufen der Manager'
        });
    }
});

module.exports = router;
