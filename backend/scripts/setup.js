const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const config = require('../../config/environment');

// Models importieren
const User = require('../models/User');
const Transfer = require('../models/Transfer');
const Dropout = require('../models/Dropout');
const Shift = require('../models/Shift');
const SecurityLog = require('../models/SecurityLog');

// MongoDB Installation prüfen und installieren
async function checkAndInstallMongoDB() {
    console.log('🔍 Prüfe MongoDB-Installation...');
    
    try {
        // Prüfe ob MongoDB läuft
        execSync('mongod --version', { stdio: 'pipe' });
        console.log('✅ MongoDB ist bereits installiert');
        return true;
    } catch (error) {
        console.log('❌ MongoDB ist nicht installiert');
        console.log('🚀 Starte automatische MongoDB-Installation...');
        
        try {
            // Windows: MongoDB über Chocolatey installieren
            if (process.platform === 'win32') {
                console.log('📦 Installiere MongoDB über Chocolatey...');
                
                // Prüfe ob Chocolatey installiert ist
                try {
                    execSync('choco --version', { stdio: 'pipe' });
                    console.log('✅ Chocolatey ist installiert');
                } catch (chocoError) {
                    console.log('📦 Installiere Chocolatey...');
                    execSync('Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString(\'https://community.chocolatey.org/install.ps1\'))', { shell: 'powershell.exe' });
                    console.log('✅ Chocolatey installiert');
                }
                
                // MongoDB installieren
                execSync('choco install mongodb -y', { stdio: 'inherit' });
                console.log('✅ MongoDB installiert');
                
                // MongoDB als Service starten
                console.log('🚀 Starte MongoDB-Service...');
                execSync('net start MongoDB', { stdio: 'inherit' });
                console.log('✅ MongoDB-Service gestartet');
                
            } else if (process.platform === 'darwin') {
                // macOS: MongoDB über Homebrew installieren
                console.log('🍺 Installiere MongoDB über Homebrew...');
                execSync('brew tap mongodb/brew', { stdio: 'inherit' });
                execSync('brew install mongodb-community', { stdio: 'inherit' });
                execSync('brew services start mongodb/brew/mongodb-community', { stdio: 'inherit' });
                console.log('✅ MongoDB installiert und gestartet');
                
            } else {
                // Linux: MongoDB über apt installieren
                console.log('🐧 Installiere MongoDB über apt...');
                execSync('wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -', { stdio: 'inherit' });
                execSync('echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list', { stdio: 'inherit' });
                execSync('sudo apt-get update', { stdio: 'inherit' });
                execSync('sudo apt-get install -y mongodb-org', { stdio: 'inherit' });
                execSync('sudo systemctl start mongod', { stdio: 'inherit' });
                execSync('sudo systemctl enable mongod', { stdio: 'inherit' });
                console.log('✅ MongoDB installiert und gestartet');
            }
            
            // Warte kurz bis MongoDB läuft
            console.log('⏳ Warte bis MongoDB läuft...');
            await new Promise(resolve => setTimeout(resolve, 5000));
            
            return true;
            
        } catch (installError) {
            console.error('❌ Fehler bei der MongoDB-Installation:', installError.message);
            console.log('');
            console.log('🔧 Manuelle Installation erforderlich:');
            console.log('   1. Lade MongoDB von https://www.mongodb.com/try/download/community herunter');
            console.log('   2. Installiere MongoDB');
            console.log('   3. Starte den MongoDB-Service');
            console.log('   4. Führe das Setup-Skript erneut aus');
            return false;
        }
    }
}

// MongoDB-Verbindung testen
async function testMongoDBConnection() {
    console.log('🔌 Teste MongoDB-Verbindung...');
    
    let retries = 0;
    const maxRetries = 10;
    
    while (retries < maxRetries) {
        try {
            await mongoose.connect(config.MONGODB_URI, {
                serverSelectionTimeoutMS: 5000,
                socketTimeoutMS: 45000,
            });
            console.log('✅ MongoDB-Verbindung erfolgreich');
            return true;
        } catch (error) {
            retries++;
            console.log(`⏳ Verbindungsversuch ${retries}/${maxRetries} fehlgeschlagen...`);
            
            if (retries >= maxRetries) {
                console.error('❌ MongoDB-Verbindung konnte nicht hergestellt werden');
                return false;
            }
            
            // Warte vor dem nächsten Versuch
            await new Promise(resolve => setTimeout(resolve, 2000));
        }
    }
    
    return false;
}

async function setupDatabase() {
    try {
        console.log('🚀 Starte Datenbank-Setup...');
        
        // MongoDB installieren und starten
        const mongoInstalled = await checkAndInstallMongoDB();
        if (!mongoInstalled) {
            console.log('❌ MongoDB konnte nicht installiert werden');
            process.exit(1);
        }
        
        // Verbindung zur Datenbank testen
        const connectionOk = await testMongoDBConnection();
        if (!connectionOk) {
            console.log('❌ MongoDB-Verbindung fehlgeschlagen');
            process.exit(1);
        }
        
        // Datenbank leeren (nur im Development)
        if (config.NODE_ENV === 'development') {
            console.log('🧹 Lösche alte Daten...');
            await mongoose.connection.db.dropDatabase();
            console.log('✅ Datenbank geleert');
        }
        
        // Admin-Account erstellen
        console.log('👤 Erstelle Admin-Account...');
        const adminPassword = await bcrypt.hash(config.ADMIN_PASSWORD, config.BCRYPT_ROUNDS);
        
        const adminUser = new User({
            username: config.ADMIN_USERNAME,
            password: adminPassword,
            firstName: 'Admin',
            lastName: 'Administrator',
            phoneNumber: '+49 123 456789',
            birthDate: new Date('1990-01-01'),
            email: 'admin@geldtransfer.de',
            address: 'Adminstraße 1, 12345 Berlin',
            department: 'IT',
            position: 'Systemadministrator',
            role: 'ADMIN',
            isActive: true
        });
        
        await adminUser.save();
        console.log('✅ Admin-Account erstellt:', config.ADMIN_USERNAME);
        
        // Beispieldaten erstellen (nur im Development)
        if (config.NODE_ENV === 'development') {
            console.log('📊 Erstelle Beispieldaten...');
            
            // Beispiele-Mitarbeiter
            const managerPassword = await bcrypt.hash('manager123', config.BCRYPT_ROUNDS);
            const manager = new User({
                username: 'manager',
                password: managerPassword,
                firstName: 'Max',
                lastName: 'Manager',
                phoneNumber: '+49 987 654321',
                birthDate: new Date('1985-05-15'),
                email: 'manager@geldtransfer.de',
                address: 'Managerweg 5, 54321 Hamburg',
                department: 'Management',
                position: 'Teamleiter',
                role: 'MANAGER',
                isActive: true
            });
            await manager.save();
            
            const employeePassword = await bcrypt.hash('mitarbeiter123', config.BCRYPT_ROUNDS);
            const employee = new User({
                username: 'mitarbeiter',
                password: employeePassword,
                firstName: 'Anna',
                lastName: 'Mitarbeiter',
                phoneNumber: '+49 555 123456',
                birthDate: new Date('1992-08-20'),
                email: 'anna@geldtransfer.de',
                address: 'Mitarbeiterstraße 10, 11111 München',
                department: 'Service',
                position: 'Kundenservice',
                role: 'MITARBEITER',
                isActive: true
            });
            await employee.save();
            
            console.log('✅ Beispiele-Mitarbeiter erstellt');
            
            // Beispiel-Transfers
            const transfer1 = new Transfer({
                transactionNumber: 'WU-2024-001',
                provider: 'Western Union',
                transactionDirection: 'send',
                amount: 500.00,
                fees: 12.00,
                total: 512.00,
                employee: employee._id,
                receiverName: 'Hans Müller',
                receiverPhone: '+49 111 222333',
                receiverAddress: 'Müllerstraße 1, 22222 Köln',
                senderName: 'Maria Schmidt',
                senderPhone: '+49 444 555666',
                notes: 'Familienunterstützung'
            });
            await transfer1.save();
            
            const transfer2 = new Transfer({
                transactionNumber: 'RIA-2024-001',
                provider: 'Ria',
                transactionDirection: 'send',
                amount: 300.00,
                fees: 8.00,
                total: 308.00,
                employee: employee._id,
                receiverName: 'Lisa Weber',
                receiverPhone: '+49 777 888999',
                receiverAddress: 'Weberweg 5, 33333 Frankfurt',
                senderName: 'Peter Klein',
                senderPhone: '+49 666 777888',
                notes: 'Studiengebühren'
            });
            await transfer2.save();
            
            console.log('✅ Beispiel-Transfers erstellt');
            
            // Beispiel-Dropouts
            const dropout1 = new Dropout({
                provider: 'Western Union',
                amount: 200.00,
                reason: 'Kassenabhebung',
                employee: employee._id,
                notes: 'Reguläre Kassenabhebung'
            });
            await dropout1.save();
            
            console.log('✅ Beispiel-Dropouts erstellt');
            
            // Beispiel-Schicht
            const shift1 = new Shift({
                employee: employee._id,
                startTime: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 Stunden ago
                endTime: new Date(Date.now() - 1 * 60 * 60 * 1000),   // 1 Stunde ago
                workTime: 180, // 3 Stunden
                breakTime: 30,  // 30 Minuten Pause
                overtime: 0,
                status: 'completed'
            });
            await shift1.save();
            
            console.log('✅ Beispiel-Schicht erstellt');
        }
        
        // Sicherheitslog für Setup
        await SecurityLog.create({
            userId: adminUser._id,
            action: 'ADMIN_ACTION',
            details: 'Datenbank-Setup abgeschlossen',
            ipAddress: '127.0.0.1',
            severity: 'LOW'
        });
        
        console.log('🎉 Datenbank-Setup erfolgreich abgeschlossen!');
        console.log('');
        console.log('📋 Login-Daten:');
        console.log(`   Admin: ${config.ADMIN_USERNAME} / ${config.ADMIN_PASSWORD}`);
        if (config.NODE_ENV === 'development') {
            console.log('   Manager: manager / manager123');
            console.log('   Mitarbeiter: mitarbeiter / mitarbeiter123');
        }
        console.log('');
        console.log('🔗 MongoDB URI:', config.MONGODB_URI);
        console.log('🚀 Server kann jetzt gestartet werden!');
        
    } catch (error) {
        console.error('❌ Fehler beim Datenbank-Setup:', error);
        process.exit(1);
    } finally {
        if (mongoose.connection.readyState === 1) {
            await mongoose.connection.close();
            console.log('🔌 Datenbankverbindung geschlossen');
        }
    }
}

// Setup ausführen wenn direkt aufgerufen
if (require.main === module) {
    setupDatabase();
}

module.exports = setupDatabase;
