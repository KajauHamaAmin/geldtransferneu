const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const config = require('./config/environment');

async function createAdminUser() {
    try {
        console.log('🚀 Verbinde mit MongoDB...');
        
        // Verbinde mit MongoDB
        await mongoose.connect(config.MONGO_URI);
        console.log('✅ MongoDB verbunden');
        
        // Prüfe ob Admin bereits existiert
        const existingAdmin = await User.findOne({ role: 'ADMIN' });
        if (existingAdmin) {
            console.log('✅ Admin-User existiert bereits:', existingAdmin.username);
            process.exit(0);
        }
        
        console.log('👤 Erstelle Admin-User...');
        
        // Hash Passwort
        const salt = await bcrypt.genSalt(12);
        const hashedPassword = await bcrypt.hash('1234', salt);
        
        // Admin-User erstellen
        const adminUser = new User({
            username: 'admin',
            password: hashedPassword,
            firstName: 'Admin',
            lastName: 'User',
            phoneNumber: '+49 123 456789',
            birthDate: new Date('1990-01-01'),
            email: 'admin@geldtransfer.de',
            address: 'Adminstraße 1, 12345 Stadt',
            department: 'IT',
            position: 'System Administrator',
            role: 'ADMIN',
            isActive: true
        });
        
        await adminUser.save();
        console.log('✅ Admin-User erfolgreich erstellt!');
        console.log('👤 Username: admin');
        console.log('🔑 Passwort: 1234');
        console.log('🎯 Rolle: ADMIN');
        
        process.exit(0);
        
    } catch (error) {
        console.error('❌ Fehler beim Erstellen des Admin-Users:', error.message);
        process.exit(1);
    }
}

createAdminUser();
