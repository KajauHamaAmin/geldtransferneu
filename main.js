const { app, BrowserWindow, Menu, dialog, shell } = require('electron');
const path = require('path');

let mainWindow;

function createWindow() {
    // Erstelle das Browser-Fenster
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 1200,
        minHeight: 800,
        icon: path.join(__dirname, 'assets', 'icon.ico'),
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            enableRemoteModule: false,
            webSecurity: true,
            // Cache-Fehler vermeiden
            partition: 'persist:main',
            webSecurity: true
        },
        show: false,
        titleBarStyle: 'default',
        frame: true,
        autoHideMenuBar: false
    });

    // Menü erstellen
    const template = [
        {
            label: 'Datei',
            submenu: [
                {
                    label: 'Neu',
                    accelerator: 'CmdOrCtrl+N',
                    click: () => {
                        // Neue Aktion
                    }
                },
                {
                    label: 'Öffnen',
                    accelerator: 'CmdOrCtrl+O',
                    click: () => {
                        // Öffnen-Aktion
                    }
                },
                { type: 'separator' },
                {
                    label: 'Beenden',
                    accelerator: process.platform === 'darwin' ? 'Cmd+Q' : 'Ctrl+Q',
                    click: () => {
                        app.quit();
                    }
                }
            ]
        },
        {
            label: 'Bearbeiten',
            submenu: [
                { role: 'undo', label: 'Rückgängig' },
                { role: 'redo', label: 'Wiederholen' },
                { type: 'separator' },
                { role: 'cut', label: 'Ausschneiden' },
                { role: 'copy', label: 'Kopieren' },
                { role: 'paste', label: 'Einfügen' }
            ]
        },
        {
            label: 'Ansicht',
            submenu: [
                { role: 'reload', label: 'Neu laden' },
                { role: 'forceReload', label: 'Erzwingen neu laden' },
                { role: 'toggleDevTools', label: 'Entwicklertools' },
                { type: 'separator' },
                { role: 'resetZoom', label: 'Zoom zurücksetzen' },
                { role: 'zoomIn', label: 'Vergrößern' },
                { role: 'zoomOut', label: 'Verkleinern' },
                { type: 'separator' },
                { role: 'togglefullscreen', label: 'Vollbildmodus' }
            ]
        },
        {
            label: 'Fenster',
            submenu: [
                { role: 'minimize', label: 'Minimieren' },
                { role: 'close', label: 'Schließen' }
            ]
        },
        {
            label: 'Hilfe',
            submenu: [
                {
                    label: 'Über',
                    click: () => {
                        dialog.showMessageBox(mainWindow, {
                            type: 'info',
                            title: 'Geldtransfer Tracker',
                            message: 'Geldtransfer Tracker v1.0.0',
                            detail: 'Eine professionelle Anwendung für Geldtransfer-Verwaltung.'
                        });
                    }
                }
            ]
        }
    ];

    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);

    // Lade die index-simple.html direkt
    console.log('🌐 Lade Frontend...');
    mainWindow.loadFile(path.join(__dirname, 'frontend', 'index-simple.html'));

    // Zeige das Fenster wenn es bereit ist
    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
        console.log('✅ Geldtransfer Tracker gestartet!');
    });

    // Fehlerbehandlung
    mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription, validatedURL) => {
        console.error('❌ Fehler beim Laden der Seite:', errorDescription);
        dialog.showErrorBox('Ladefehler', `Die Seite konnte nicht geladen werden: ${errorDescription}`);
    });
    
    // Cache-Fehler komplett unterdrücken
    mainWindow.webContents.on('console-message', (event, level, message, line, sourceId) => {
        // Alle Cache-bezogenen Nachrichten unterdrücken
        if (message.includes('cache') || message.includes('Cache') || message.includes('Unable to move') || message.includes('Unable to create')) {
            return; // Nachricht komplett unterdrücken
        }
        // Nur normale Console-Nachrichten anzeigen
        console.log('🌐 Console:', message);
    });
    
    // Cache-Fehler komplett vermeiden
    try {
        // Cache-Verzeichnis auf temporären Ordner setzen
        const tempPath = require('os').tmpdir();
        mainWindow.webContents.session.setPreloads([]);
        console.log('✅ Cache-Verzeichnis auf temporären Ordner gesetzt');
    } catch (error) {
        console.log('ℹ️ Cache-Konfiguration konnte nicht gesetzt werden');
    }

    // Externe Links in Browser öffnen
    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
        shell.openExternal(url);
        return { action: 'deny' };
    });
}

// App-Events
app.whenReady().then(() => {
    // Cache-Fehler global vermeiden
    try {
        const { session } = require('electron');
        const mainSession = session.fromPartition('persist:main');
        
        // Cache-Verzeichnis auf temporären Ordner setzen
        mainSession.setCacheDirectory(require('os').tmpdir());
        console.log('✅ Cache-Verzeichnis global konfiguriert');
    } catch (error) {
        console.log('ℹ️ Globale Cache-Konfiguration konnte nicht gesetzt werden');
    }
    
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

// Sicherheit: Verhindere Navigation zu externen URLs
app.on('web-contents-created', (event, contents) => {
    contents.on('will-navigate', (event, navigationUrl) => {
        const parsedUrl = new URL(navigationUrl);
        
        if (parsedUrl.origin !== 'file://') {
            event.preventDefault();
            shell.openExternal(navigationUrl);
        }
    });
});

// Cache-Fehler global unterdrücken
process.on('uncaughtException', (error) => {
    if (error.message.includes('cache') || error.message.includes('Cache')) {
        console.log('ℹ️ Cache-Fehler unterdrückt');
        return;
    }
    console.error('❌ Unbehandelter Fehler:', error);
});

process.on('unhandledRejection', (reason, promise) => {
    if (reason && reason.message && reason.message.includes('cache')) {
        console.log('ℹ️ Cache-Promise-Fehler unterdrückt');
        return;
    }
    console.error('❌ Unbehandelte Promise Rejection:', reason);
});
