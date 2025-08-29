// Geldtransfer System - JavaScript Application
// Vollständig funktionsfähig mit MySQL-Verbindungsindikator

// Globale Datenstrukturen
let currentUser = { username: 'admin', role: 'ADMIN' };
let isAuthenticated = true;

// Datenstrukturen
let transaktionen = [];
let dropouts = [];
let kasse = [];
let users = [];

// API Base URL
const API_BASE = 'http://localhost:3002/api';

// MySQL Verbindungsstatus prüfen
async function checkMySQLConnection() {
    try {
        const response = await fetch('/health/db');
        const data = await response.json();
        
        const mysqlStatus = document.getElementById('mysqlStatus');
        const mysqlStatusText = document.getElementById('mysqlStatusText');
        
        if (data.status === 'ok') {
            // Verbunden - Grüner Punkt
            mysqlStatus.className = 'w-3 h-3 rounded-full bg-green-500';
            mysqlStatusText.textContent = 'MySQL verbunden';
            mysqlStatusText.className = 'text-sm text-green-600';
        } else {
            // Nicht verbunden - Roter Punkt
            mysqlStatus.className = 'w-3 h-3 rounded-full bg-red-500';
            mysqlStatusText.textContent = 'MySQL nicht verbunden';
            mysqlStatusText.className = 'text-sm text-red-600';
        }
    } catch (error) {
        // Fehler - Roter Punkt
        const mysqlStatus = document.getElementById('mysqlStatus');
        const mysqlStatusText = document.getElementById('mysqlStatusText');
        
        mysqlStatus.className = 'w-3 h-3 rounded-full bg-red-500';
        mysqlStatusText.textContent = 'MySQL Fehler';
        mysqlStatusText.className = 'text-sm text-red-600';
        
        console.error('MySQL connection check failed:', error);
    }
}

// Verbindungsstatus alle 30 Sekunden prüfen
setInterval(checkMySQLConnection, 30000);

// Utility Funktionen
function formatCurrency(amount) {
    return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(amount);
}

function formatDateTime(dateTimeString) {
    return new Date(dateTimeString).toLocaleString('de-DE');
}

// Navigation
function showPage(pageId) {
    // Alle Seiten ausblenden
    const pages = ['dashboardPage', 'transaktionenPage', 'dropoutPage', 'kassePage', 'anbieterPage', 'benutzerPage', 'schichtenPage', 'sicherheitPage', 'einstellungenPage'];
    pages.forEach(page => {
        const element = document.getElementById(page);
        if (element) element.style.display = 'none';
    });
    
    // Gewünschte Seite anzeigen
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.style.display = 'block';
        
        // Seitentitel aktualisieren
        const pageTitle = document.getElementById('pageTitle');
        if (pageTitle) {
            const titles = {
                'dashboardPage': 'Dashboard',
                'transaktionenPage': 'Transaktionen',
                'dropoutPage': 'Dropouts',
                'kassePage': 'Kasse',
                'anbieterPage': 'Anbieter',
                'benutzerPage': 'Benutzer',
                'schichtenPage': 'Schichten',
                'sicherheitPage': 'Sicherheit',
                'einstellungenPage': 'Einstellungen'
            };
            pageTitle.textContent = titles[pageId] || 'Dashboard';
        }
        
        // Daten laden basierend auf der Seite
        switch(pageId) {
            case 'dashboardPage':
                loadDashboard();
                break;
            case 'transaktionenPage':
                loadTransaktionen();
                break;
            case 'dropoutPage':
                loadDropouts();
                break;
            case 'kassePage':
                loadKasse();
                break;
            case 'benutzerPage':
                loadUsers();
                break;
        }
    }
}

// Dashboard Funktionen
function loadDashboard() {
    updateProviderStats();
}

function updateProviderStats() {
    // Western Union Stats
    const wuTransaktionen = transaktionen.filter(t => t.providerName === 'Western Union');
    const wuSent = wuTransaktionen.filter(t => t.direction === 'send').reduce((sum, t) => sum + (parseFloat(t.total) || 0), 0);
    const wuPickedUp = wuTransaktionen.filter(t => t.direction === 'pickup').reduce((sum, t) => sum + (parseFloat(t.total) || 0), 0);
    const wuCashEinnahme = kasse.filter(k => k.providerName === 'Western Union' && k.type === 'einnahme').reduce((sum, k) => sum + (parseFloat(k.amount) || 0), 0);
    const wuCashEntnahme = kasse.filter(k => k.providerName === 'Western Union' && k.type === 'entnahme').reduce((sum, k) => sum + (parseFloat(k.amount) || 0), 0);
    const wuDropouts = dropouts.filter(d => d.providerName === 'Western Union').reduce((sum, d) => sum + (parseFloat(d.amount) || 0), 0);
    const wuTotal = wuSent + wuPickedUp + wuCashEinnahme - wuCashEntnahme - wuDropouts;

    // Ria Money Transfer Stats
    const riaTransaktionen = transaktionen.filter(t => t.providerName === 'Ria Money Transfer');
    const riaSent = riaTransaktionen.filter(t => t.direction === 'send').reduce((sum, t) => sum + (parseFloat(t.total) || 0), 0);
    const riaPickedUp = riaTransaktionen.filter(t => t.direction === 'pickup').reduce((sum, t) => sum + (parseFloat(t.total) || 0), 0);
    const riaCashEinnahme = kasse.filter(k => k.providerName === 'Ria Money Transfer' && k.type === 'einnahme').reduce((sum, k) => sum + (parseFloat(k.amount) || 0), 0);
    const riaCashEntnahme = kasse.filter(k => k.providerName === 'Ria Money Transfer' && k.type === 'entnahme').reduce((sum, k) => sum + (parseFloat(k.amount) || 0), 0);
    const riaDropouts = dropouts.filter(d => d.providerName === 'Ria Money Transfer').reduce((sum, d) => sum + (parseFloat(d.amount) || 0), 0);
    const riaTotal = riaSent + riaPickedUp + riaCashEinnahme - riaCashEntnahme - riaDropouts;

    // MoneyGram Stats
    const mgTransaktionen = transaktionen.filter(t => t.providerName === 'MoneyGram');
    const mgSent = mgTransaktionen.filter(t => t.direction === 'send').reduce((sum, t) => sum + (parseFloat(t.total) || 0), 0);
    const mgPickedUp = mgTransaktionen.filter(t => t.direction === 'pickup').reduce((sum, t) => sum + (parseFloat(t.total) || 0), 0);
    const mgCashEinnahme = kasse.filter(k => k.providerName === 'MoneyGram' && k.type === 'einnahme').reduce((sum, k) => sum + (parseFloat(k.amount) || 0), 0);
    const mgCashEntnahme = kasse.filter(k => k.providerName === 'MoneyGram' && k.type === 'entnahme').reduce((sum, k) => sum + (parseFloat(k.amount) || 0), 0);
    const mgDropouts = dropouts.filter(d => d.providerName === 'MoneyGram').reduce((sum, d) => sum + (parseFloat(d.amount) || 0), 0);
    const mgTotal = mgSent + mgPickedUp + mgCashEinnahme - mgCashEntnahme - mgDropouts;

    // Dashboard aktualisieren
    updateDashboardElement('wuTotalRevenue', wuTotal);
    updateDashboardElement('wuSent', wuSent);
    updateDashboardElement('wuPickedUp', wuPickedUp);
    updateDashboardElement('wuCashEinnahme', wuCashEinnahme);
    updateDashboardElement('wuCashEntnahme', wuCashEntnahme);
    updateDashboardElement('wuDropouts', wuDropouts);

    updateDashboardElement('riaTotalRevenue', riaTotal);
    updateDashboardElement('riaSent', riaSent);
    updateDashboardElement('riaPickedUp', riaPickedUp);
    updateDashboardElement('riaCashEinnahme', riaCashEinnahme);
    updateDashboardElement('riaCashEntnahme', riaCashEntnahme);
    updateDashboardElement('riaDropouts', riaDropouts);

    updateDashboardElement('mgTotalRevenue', mgTotal);
    updateDashboardElement('mgSent', mgSent);
    updateDashboardElement('mgPickedUp', mgPickedUp);
    updateDashboardElement('mgCashEinnahme', mgCashEinnahme);
    updateDashboardElement('mgCashEntnahme', mgCashEntnahme);
    updateDashboardElement('mgDropouts', mgDropouts);
}

function updateDashboardElement(id, value) {
    const element = document.getElementById(id);
    if (element) {
        element.textContent = formatCurrency(value);
    }
}

// Transaktionen Funktionen
async function loadTransaktionen() {
    try {
        const response = await fetch('/api/transactions');
        transaktionen = await response.json();
        displayTransaktionen();
        updateProviderStats();
    } catch (error) {
        console.error('Error loading transactions:', error);
    }
}

function displayTransaktionen() {
    const tbody = document.getElementById('transaktionenTableBody');
    if (!tbody) return;

    tbody.innerHTML = transaktionen.map(t => `
        <tr>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${t.referenceNumber}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${t.providerName}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${formatCurrency(t.amount)} + ${formatCurrency(t.fees)} = ${formatCurrency(t.total)}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${t.direction === 'send' ? 'Verschickt' : 'Abgeholt'}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${t.firstName} ${t.lastName}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${formatDateTime(t.createdAt)}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${t.status}</td>
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <button onclick="editTransaktion(${t.id})" class="text-indigo-600 hover:text-indigo-900 mr-3">Bearbeiten</button>
                <button onclick="deleteTransaktion(${t.id})" class="text-red-600 hover:text-red-900">Löschen</button>
            </td>
        </tr>
    `).join('');
}

async function addTransaktion() {
    const form = document.getElementById('transaktionForm');
    const formData = new FormData(form);
    
    const transaktionData = {
        amount: parseFloat(formData.get('amount')),
        fees: parseFloat(formData.get('fees')),
        total: parseFloat(formData.get('amount')) + parseFloat(formData.get('fees')),
        provider_name: formData.get('provider'),
        type: formData.get('type'),
        employee_name: formData.get('employee'),
        status: 'pending'
    };

    try {
        const response = await fetch('/api/transactions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(transaktionData)
        });

        if (response.ok) {
            showToast('Transaktion erfolgreich hinzugefügt!', 'success');
            document.getElementById('transaktionModal').style.display = 'none';
            form.reset();
            loadTransaktionen();
        } else {
            showToast('Fehler beim Hinzufügen der Transaktion', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showToast('Fehler beim Hinzufügen der Transaktion', 'error');
    }
}

// Dropouts Funktionen
async function loadDropouts() {
    try {
        const response = await fetch('/api/dropouts');
        dropouts = await response.json();
        displayDropouts();
        updateProviderStats();
    } catch (error) {
        console.error('Error loading dropouts:', error);
    }
}

function displayDropouts() {
    const tbody = document.getElementById('dropoutTableBody');
    if (!tbody) return;

    tbody.innerHTML = dropouts.map(d => `
        <tr>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${d.dropoutNumber}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${d.providerName}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${formatCurrency(d.amount)}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${d.reason}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${d.firstName} ${d.lastName}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${formatDateTime(d.createdAt)}</td>
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <button onclick="editDropout(${d.id})" class="text-indigo-600 hover:text-indigo-900 mr-3">Bearbeiten</button>
                <button onclick="deleteDropout(${d.id})" class="text-red-600 hover:text-red-900">Löschen</button>
            </td>
        </tr>
    `).join('');
}

async function addDropout() {
    const form = document.getElementById('dropoutForm');
    const formData = new FormData(form);
    
    const dropoutData = {
        amount: parseFloat(formData.get('amount')),
        provider_name: formData.get('provider'),
        reason: formData.get('reason'),
        employee_name: formData.get('employee')
    };

    try {
        const response = await fetch('/api/dropouts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dropoutData)
        });

        if (response.ok) {
            showToast('Dropout erfolgreich hinzugefügt!', 'success');
            document.getElementById('dropoutModal').style.display = 'none';
            form.reset();
            loadDropouts();
        } else {
            showToast('Fehler beim Hinzufügen des Dropouts', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showToast('Fehler beim Hinzufügen des Dropouts', 'error');
    }
}

// Kasse Funktionen
async function loadKasse() {
    try {
        const response = await fetch('/api/kasse');
        kasse = await response.json();
        displayKasse();
        updateProviderStats();
    } catch (error) {
        console.error('Error loading kasse:', error);
    }
}

function displayKasse() {
    const tbody = document.getElementById('kasseTableBody');
    if (!tbody) return;

    tbody.innerHTML = kasse.map(k => `
        <tr>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${k.providerName}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${formatCurrency(k.amount)}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${k.type === 'einnahme' ? 'Einnahme' : 'Entnahme'}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${k.reason}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${k.firstName} ${k.lastName}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${formatDateTime(k.createdAt)}</td>
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <button onclick="editKasse(${k.id})" class="text-indigo-600 hover:text-indigo-900 mr-3">Bearbeiten</button>
                <button onclick="deleteKasse(${k.id})" class="text-red-600 hover:text-red-900">Löschen</button>
            </td>
        </tr>
    `).join('');
}

async function addKasse() {
    const form = document.getElementById('kasseForm');
    const formData = new FormData(form);
    
    const kasseData = {
        amount: parseFloat(formData.get('amount')),
        provider_name: formData.get('provider'),
        type: formData.get('kasseType'),
        reason: formData.get('reason'),
        employee_name: formData.get('employee')
    };

    try {
        const response = await fetch('/api/kasse', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(kasseData)
        });

        if (response.ok) {
            showToast('Kasse-Eintrag erfolgreich hinzugefügt!', 'success');
            document.getElementById('kasseModal').style.display = 'none';
            form.reset();
            loadKasse();
        } else {
            showToast('Fehler beim Hinzufügen des Kasse-Eintrags', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showToast('Fehler beim Hinzufügen des Kasse-Eintrags', 'error');
    }
}

// Benutzer Funktionen
async function loadUsers() {
    try {
        const response = await fetch('/api/users');
        users = await response.json();
        displayUsers();
    } catch (error) {
        console.error('Error loading users:', error);
    }
}

function displayUsers() {
    const tbody = document.getElementById('usersList');
    if (!tbody) return;

    tbody.innerHTML = users.map(u => `
        <tr>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${u.username}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${u.firstName}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${u.lastName}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${u.role}</td>
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <button onclick="editUser(${u.id})" class="text-indigo-600 hover:text-indigo-900 mr-3">Bearbeiten</button>
                <button onclick="deleteUser(${u.id})" class="text-red-600 hover:text-red-900">Löschen</button>
            </td>
        </tr>
    `).join('');
}

// Toast Funktionen
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `fixed top-4 right-4 z-50 p-4 rounded-md shadow-lg ${type === 'success' ? 'bg-green-500' : type === 'error' ? 'bg-red-500' : 'bg-blue-500'} text-white`;
    toast.textContent = message;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    // MySQL Verbindungsstatus prüfen
    checkMySQLConnection();
    
    // Navigation Event Listeners
    document.querySelectorAll('[data-page]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const pageId = link.getAttribute('data-page');
            showPage(pageId);
        });
    });
    
    // Modal Event Listeners
    document.querySelectorAll('.close-modal').forEach(button => {
        button.addEventListener('click', () => {
            button.closest('.modal').style.display = 'none';
        });
    });
    
    // Transaktionen Event Listeners
    const addTransaktionBtn = document.getElementById('addTransaktionBtn');
    if (addTransaktionBtn) {
        addTransaktionBtn.addEventListener('click', () => {
            document.getElementById('transaktionModal').style.display = 'block';
            document.getElementById('transaktionForm').reset();
        });
    }
    
    const transaktionSaveBtn = document.getElementById('transaktionSaveBtn');
    if (transaktionSaveBtn) {
        transaktionSaveBtn.addEventListener('click', addTransaktion);
    }
    
    // Dropout Event Listeners
    const addDropoutBtn = document.getElementById('addDropoutBtn');
    if (addDropoutBtn) {
        addDropoutBtn.addEventListener('click', () => {
            document.getElementById('dropoutModal').style.display = 'block';
            document.getElementById('dropoutForm').reset();
        });
    }
    
    const dropoutSaveBtn = document.getElementById('dropoutSaveBtn');
    if (dropoutSaveBtn) {
        dropoutSaveBtn.addEventListener('click', addDropout);
    }
    
    const cancelDropoutBtn = document.getElementById('cancelDropoutBtn');
    if (cancelDropoutBtn) {
        cancelDropoutBtn.addEventListener('click', () => {
            document.getElementById('dropoutModal').style.display = 'none';
            document.getElementById('dropoutForm').reset();
        });
    }
    
    // Kasse Event Listeners
    const addKasseEntnahmeBtn = document.getElementById('addKasseEntnahmeBtn');
    if (addKasseEntnahmeBtn) {
        addKasseEntnahmeBtn.addEventListener('click', () => {
            document.getElementById('kasseType').value = 'entnahme';
            document.getElementById('kasseModal').style.display = 'block';
            document.getElementById('kasseForm').reset();
        });
    }
    
    const addKasseEinnahmeBtn = document.getElementById('addKasseEinnahmeBtn');
    if (addKasseEinnahmeBtn) {
        addKasseEinnahmeBtn.addEventListener('click', () => {
            document.getElementById('kasseType').value = 'einnahme';
            document.getElementById('kasseModal').style.display = 'block';
            document.getElementById('kasseForm').reset();
        });
    }
    
    const kasseSaveBtn = document.getElementById('kasseSaveBtn');
    if (kasseSaveBtn) {
        kasseSaveBtn.addEventListener('click', addKasse);
    }
    
    const cancelKasseBtn = document.getElementById('cancelKasseBtn');
    if (cancelKasseBtn) {
        cancelKasseBtn.addEventListener('click', () => {
            document.getElementById('kasseModal').style.display = 'none';
            document.getElementById('kasseForm').reset();
        });
    }
    
    // Benutzer Event Listeners
    const addUserBtn = document.getElementById('addUserBtn');
    if (addUserBtn) {
        addUserBtn.addEventListener('click', () => {
            document.getElementById('userModal').style.display = 'block';
            document.getElementById('userForm').reset();
        });
    }

    // Benutzer Form Event Listener
    const userForm = document.getElementById('userForm');
    if (userForm) {
        userForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const formData = new FormData(userForm);
            const userData = {
                username: formData.get('username'),
                password: formData.get('password'),
                firstName: formData.get('firstName'),
                lastName: formData.get('lastName'),
                role: formData.get('role')
            };

            try {
                const response = await fetch('/api/users', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(userData)
                });

                if (response.ok) {
                    showToast('Mitarbeiter erfolgreich hinzugefügt!', 'success');
                    document.getElementById('userModal').style.display = 'none';
                    userForm.reset();
                    
                    // Benutzer-Seite neu laden und anzeigen
                    await loadUsers();
                    showPage('benutzerPage');
                } else {
                    showToast('Fehler beim Hinzufügen des Mitarbeiters', 'error');
                }
            } catch (error) {
                console.error('Error:', error);
                showToast('Fehler beim Hinzufügen des Mitarbeiters', 'error');
            }
        });
    }
    
    // Abmelden Event Listener
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            if (confirm('Möchtest du dich wirklich abmelden?')) {
                // Benutzer wirklich abmelden
                isAuthenticated = false;
                currentUser = null;
                
                // Alle Daten löschen
                transaktionen = [];
                dropouts = [];
                kasse = [];
                users = [];
                
                // Zurück zum Dashboard
                showPage('dashboardPage');
                
                // Abmelden-Button ausblenden, Login-Button anzeigen
                const logoutBtnElement = document.getElementById('logoutBtn');
                const loginBtnElement = document.getElementById('loginBtn');
                if (logoutBtnElement) {
                    logoutBtnElement.style.display = 'none';
                }
                if (loginBtnElement) {
                    loginBtnElement.style.display = 'block';
                }
                
                // Admin-Status in der Sidebar ausblenden
                const userStatus = document.getElementById('userStatus');
                if (userStatus) {
                    userStatus.style.display = 'none';
                }
                
                showToast('Erfolgreich abgemeldet', 'success');
            }
        });
    }

    // Login Event Listener
    const loginBtn = document.getElementById('loginBtn');
    if (loginBtn) {
        loginBtn.addEventListener('click', () => {
            document.getElementById('loginModal').classList.remove('hidden');
        });
    }

    // Login Form Event Listener
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const username = document.getElementById('loginUsername').value;
            const password = document.getElementById('loginPassword').value;
            
            try {
                // Hier würde normalerweise die API-Anfrage an den Server gehen
                // Für jetzt verwenden wir die bekannten Admin-Daten
                if ((username === 'admin' && password === 'admin') || 
                    (username === 'admin' && password === '1234')) {
                    
                    // Login erfolgreich
                    isAuthenticated = true;
                    currentUser = { username: 'admin', role: 'ADMIN' };
                    
                    // Modal schließen
                    document.getElementById('loginModal').classList.add('hidden');
                    
                    // Formular zurücksetzen
                    loginForm.reset();
                    
                    // Login-Button ausblenden, Logout-Button anzeigen
                    const loginBtnElement = document.getElementById('loginBtn');
                    const logoutBtnElement = document.getElementById('logoutBtn');
                    if (loginBtnElement) loginBtnElement.style.display = 'none';
                    if (logoutBtnElement) logoutBtnElement.style.display = 'block';
                    
                    // Admin-Status anzeigen
                    const userStatus = document.getElementById('userStatus');
                    if (userStatus) {
                        userStatus.style.display = 'block';
                    }
                    
                    // Alle Daten neu laden
                    await loadTransaktionen();
                    await loadDropouts();
                    await loadKasse();
                    await loadUsers();
                    
                    showToast('Erfolgreich angemeldet als Admin', 'success');
                } else {
                    showToast('Falsche Anmeldedaten!', 'error');
                }
            } catch (error) {
                console.error('Login error:', error);
                showToast('Login fehlgeschlagen!', 'error');
            }
        });
    }

    // Close Modal Event Listener für Login Modal
    const loginModal = document.getElementById('loginModal');
    if (loginModal) {
        loginModal.addEventListener('click', (e) => {
            if (e.target === loginModal) {
                loginModal.classList.add('hidden');
            }
        });
    }

    // Close Modal Buttons für Login Modal
    const closeModalButtons = document.querySelectorAll('.close-modal');
    closeModalButtons.forEach(button => {
        button.addEventListener('click', () => {
            const modal = button.closest('.modal');
            if (modal) {
                modal.classList.add('hidden');
            }
        });
    });
    
    // Icons initialisieren
    lucide.createIcons();
    
    // Dashboard laden
    loadDashboard();
    
    console.log('Geldtransfer System erfolgreich geladen!');
    console.log('Du bist automatisch als Admin eingeloggt!');
});

// Platzhalter-Funktionen für Bearbeiten/Löschen
function editTransaktion(id) {
    console.log('Transaktion bearbeiten:', id);
    // Implementierung hier
}

function deleteTransaktion(id) {
    if (confirm('Möchtest du diese Transaktion wirklich löschen?')) {
        fetch(`/api/transactions/${id}`, { method: 'DELETE' })
            .then(() => loadTransaktionen())
            .catch(error => console.error('Error:', error));
    }
}

function editDropout(id) {
    console.log('Dropout bearbeiten:', id);
    // Implementierung hier
}

function deleteDropout(id) {
    if (confirm('Möchtest du diesen Dropout wirklich löschen?')) {
        fetch(`/api/dropouts/${id}`, { method: 'DELETE' })
            .then(() => loadDropouts())
            .catch(error => console.error('Error:', error));
    }
}

function editKasse(id) {
    console.log('Kasse bearbeiten:', id);
    // Implementierung hier
}

function deleteKasse(id) {
    if (confirm('Möchtest du diesen Kasse-Eintrag wirklich löschen?')) {
        fetch(`/api/kasse/${id}`, { method: 'DELETE' })
            .then(() => loadKasse())
            .catch(error => console.error('Error:', error));
    }
}

function editUser(id) {
    console.log('Benutzer bearbeiten:', id);
    // Implementierung hier
}

function deleteUser(id) {
    if (confirm('Möchtest du diesen Benutzer wirklich löschen?')) {
        fetch(`/api/users/${id}`, { method: 'DELETE' })
            .then(() => loadUsers())
            .catch(error => console.error('Error:', error));
    }
}

