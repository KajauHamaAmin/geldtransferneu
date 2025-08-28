// Geldtransfer Tracker App
class GeldtransferApp {
    constructor() {
        this.currentPage = 'dashboard';
        this.transactions = [];
        this.dropouts = [];
        this.users = [];
        this.providers = [];
        this.init();
    }

    async init() {
        try {
            // Icons initialisieren
            lucide.createIcons();
            
            // Event Listeners hinzufügen
            this.setupEventListeners();
            
            // Daten laden
            await this.loadData();
            
            // Loading Screen ausblenden
            this.hideLoadingScreen();
            
            // Dashboard anzeigen
            this.showPage('dashboard');
            
        } catch (error) {
            console.error('Fehler beim Initialisieren der App:', error);
            this.showNotification('Fehler beim Laden der App', 'error');
        }
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = link.getAttribute('data-page');
                this.showPage(page);
            });
        });

        // Mobile Menu Toggle
        const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
        const sidebar = document.getElementById('sidebar');
        
        if (mobileMenuToggle && sidebar) {
            mobileMenuToggle.addEventListener('click', () => {
                sidebar.classList.toggle('open');
            });
        }

        // Modal Buttons
        this.setupModalEventListeners();
        
        // Form Submissions
        this.setupFormEventListeners();
    }

    setupModalEventListeners() {
        // Transfer Modal
        const addTransferBtn = document.getElementById('add-transfer-btn');
        const addTransferModal = document.getElementById('add-transfer-modal');
        const closeTransferModal = document.getElementById('close-transfer-modal');
        const cancelTransfer = document.getElementById('cancel-transfer');

        if (addTransferBtn) {
            addTransferBtn.addEventListener('click', () => {
                this.showModal('add-transfer-modal');
                this.loadProvidersForSelect('transfer-provider');
            });
        }

        if (closeTransferModal) {
            closeTransferModal.addEventListener('click', () => {
                this.hideModal('add-transfer-modal');
            });
        }

        if (cancelTransfer) {
            cancelTransfer.addEventListener('click', () => {
                this.hideModal('add-transfer-modal');
            });
        }

        // Dropout Modal
        const addDropoutBtn = document.getElementById('add-dropout-btn');
        const addDropoutModal = document.getElementById('add-dropout-modal');
        const closeDropoutModal = document.getElementById('close-dropout-modal');
        const cancelDropout = document.getElementById('cancel-dropout');

        if (addDropoutBtn) {
            addDropoutBtn.addEventListener('click', () => {
                this.showModal('add-dropout-modal');
                this.loadProvidersForSelect('dropout-provider');
            });
        }

        if (closeDropoutModal) {
            closeDropoutModal.addEventListener('click', () => {
                this.hideModal('add-dropout-modal');
            });
        }

        if (cancelDropout) {
            cancelDropout.addEventListener('click', () => {
                this.hideModal('add-dropout-modal');
            });
        }

        // User Modal
        const addUserBtn = document.getElementById('add-user-btn');
        const addUserModal = document.getElementById('add-user-modal');
        const closeUserModal = document.getElementById('close-user-modal');
        const cancelUser = document.getElementById('cancel-user');

        if (addUserBtn) {
            addUserBtn.addEventListener('click', () => {
                this.showModal('add-user-modal');
            });
        }

        if (closeUserModal) {
            closeUserModal.addEventListener('click', () => {
                this.hideModal('add-user-modal');
            });
        }

        if (cancelUser) {
            cancelUser.addEventListener('click', () => {
                this.hideModal('add-user-modal');
            });
        }

        // Provider Modal
        const addProviderBtn = document.getElementById('add-provider-btn');
        const addProviderModal = document.getElementById('add-provider-modal');
        const closeProviderModal = document.getElementById('close-provider-modal');
        const cancelProvider = document.getElementById('cancel-provider');

        if (addProviderBtn) {
            addProviderBtn.addEventListener('click', () => {
                this.showModal('add-provider-modal');
            });
        }

        if (closeProviderModal) {
            closeProviderModal.addEventListener('click', () => {
                this.hideModal('add-provider-modal');
            });
        }

        if (cancelProvider) {
            cancelProvider.addEventListener('click', () => {
                this.hideModal('add-provider-modal');
            });
        }
    }

    setupFormEventListeners() {
        // Transfer Form
        const addTransferForm = document.getElementById('add-transfer-form');
        if (addTransferForm) {
            addTransferForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.createTransfer();
            });
        }

        // Dropout Form
        const addDropoutForm = document.getElementById('add-dropout-form');
        if (addDropoutForm) {
            addDropoutForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.createDropout();
            });
        }

        // User Form
        const addUserForm = document.getElementById('add-user-form');
        if (addUserForm) {
            addUserForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.createUser();
            });
        }

        // Provider Form
        const addProviderForm = document.getElementById('add-provider-form');
        if (addProviderForm) {
            addProviderForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.createProvider();
            });
        }
    }

    async loadData() {
        try {
            // Alle Daten parallel laden
            const [transactions, dropouts, users, providers] = await Promise.all([
                this.fetchTransactions(),
                this.fetchDropouts(),
                this.fetchUsers(),
                this.fetchProviders()
            ]);

            this.transactions = transactions || [];
            this.dropouts = dropouts || [];
            this.users = users || [];
            this.providers = providers || [];

            // Dashboard aktualisieren
            this.updateDashboard();
            
        } catch (error) {
            console.error('Fehler beim Laden der Daten:', error);
            this.showNotification('Fehler beim Laden der Daten', 'error');
        }
    }

    async fetchTransactions() {
        try {
            const response = await fetch('/api/transactions');
            if (response.ok) {
                return await response.json();
            }
            return [];
        } catch (error) {
            console.error('Fehler beim Laden der Transaktionen:', error);
            return [];
        }
    }

    async fetchDropouts() {
        try {
            const response = await fetch('/api/dropouts');
            if (response.ok) {
                return await response.json();
            }
            return [];
        } catch (error) {
            console.error('Fehler beim Laden der Dropouts:', error);
            return [];
        }
    }

    async fetchUsers() {
        try {
            const response = await fetch('/api/users');
            if (response.ok) {
                return await response.json();
            }
            return [];
        } catch (error) {
            console.error('Fehler beim Laden der Benutzer:', error);
            return [];
        }
    }

    async fetchProviders() {
        try {
            const response = await fetch('/api/providers');
            if (response.ok) {
                return await response.json();
            }
            return [];
        } catch (error) {
            console.error('Fehler beim Laden der Provider:', error);
            return [];
        }
    }

    updateDashboard() {
        // Statistiken aktualisieren
        const totalTransfers = document.getElementById('total-transfers');
        const totalDropouts = document.getElementById('total-dropouts');
        const totalUsers = document.getElementById('total-users');
        const totalProviders = document.getElementById('total-providers');

        if (totalTransfers) totalTransfers.textContent = this.transactions.length;
        if (totalDropouts) totalDropouts.textContent = this.dropouts.length;
        if (totalUsers) totalUsers.textContent = this.users.length;
        if (totalProviders) totalProviders.textContent = this.providers.length;

        // Letzte Transfers anzeigen
        this.updateRecentTransfers();
        
        // Aktuelle Statistiken anzeigen
        this.updateCurrentStats();
    }

    updateRecentTransfers() {
        const recentTransfersContainer = document.getElementById('recent-transfers');
        if (!recentTransfersContainer) return;

        const recentTransfers = this.transactions.slice(0, 5);
        
        if (recentTransfers.length === 0) {
            recentTransfersContainer.innerHTML = '<p class="text-gray-500">Keine Transfers vorhanden</p>';
            return;
        }

        recentTransfersContainer.innerHTML = recentTransfers.map(transfer => `
            <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                    <p class="font-medium text-gray-800">${transfer.referenceNumber}</p>
                    <p class="text-sm text-gray-600">${transfer.providerName || 'Unbekannt'}</p>
                </div>
                <div class="text-right">
                    <p class="font-semibold text-gray-800">${transfer.amount} €</p>
                    <p class="text-xs text-gray-500">${transfer.status}</p>
                </div>
            </div>
        `).join('');
    }

    updateCurrentStats() {
        const currentStatsContainer = document.getElementById('current-stats');
        if (!currentStatsContainer) return;

        const completedTransfers = this.transactions.filter(t => t.status === 'completed').length;
        const pendingTransfers = this.transactions.filter(t => t.status === 'pending').length;
        const totalAmount = this.transactions.reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);

        currentStatsContainer.innerHTML = `
            <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span class="text-gray-600">Abgeschlossene Transfers</span>
                <span class="font-semibold text-green-600">${completedTransfers}</span>
            </div>
            <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span class="text-gray-600">Ausstehende Transfers</span>
                <span class="font-semibold text-yellow-600">${pendingTransfers}</span>
            </div>
            <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span class="text-gray-600">Gesamtbetrag</span>
                <span class="font-semibold text-blue-600">${totalAmount.toFixed(2)} €</span>
            </div>
        `;
    }

    showPage(pageName) {
        // Alle Seiten ausblenden
        document.querySelectorAll('.page').forEach(page => {
            page.classList.add('hidden');
        });

        // Aktuelle Seite anzeigen
        const targetPage = document.getElementById(`${pageName}-page`);
        if (targetPage) {
            targetPage.classList.remove('hidden');
        }

        // Navigation aktualisieren
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('bg-gray-700');
        });

        const activeLink = document.querySelector(`[data-page="${pageName}"]`);
        if (activeLink) {
            activeLink.classList.add('bg-gray-700');
        }

        // Seitentitel aktualisieren
        const pageTitle = document.getElementById('page-title');
        if (pageTitle) {
            const titles = {
                dashboard: 'Dashboard',
                transfers: 'Transfers',
                dropouts: 'Drop-Outs',
                users: 'Mitarbeiter',
                providers: 'Provider',
                audit: 'Audit-Log',
                shifts: 'Schichten',
                time: 'Zeiterfassung',
                security: 'Sicherheit',
                settings: 'Einstellungen',
                admin: 'Admin-Bereich'
            };
            pageTitle.textContent = titles[pageName] || 'Dashboard';
        }

        this.currentPage = pageName;

        // Seitenspezifische Daten laden
        this.loadPageData(pageName);
    }

    async loadPageData(pageName) {
        switch (pageName) {
            case 'transfers':
                this.loadTransfersTable();
                break;
            case 'dropouts':
                this.loadDropoutsTable();
                break;
            case 'users':
                this.loadUsersTable();
                break;
            case 'providers':
                this.loadProvidersTable();
                break;
        }
    }

    loadTransfersTable() {
        const tbody = document.getElementById('transfers-table-body');
        if (!tbody) return;

        if (this.transactions.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="px-6 py-4 text-center text-gray-500">Keine Transfers vorhanden</td></tr>';
            return;
        }

        tbody.innerHTML = this.transactions.map(transfer => `
            <tr class="bg-white border-b hover:bg-gray-50">
                <td class="px-6 py-4 font-medium text-gray-900">${transfer.referenceNumber}</td>
                <td class="px-6 py-4">${transfer.providerName || 'Unbekannt'}</td>
                <td class="px-6 py-4">${transfer.amount} €</td>
                <td class="px-6 py-4">${transfer.direction || 'send'}</td>
                <td class="px-6 py-4">
                    <span class="px-2 py-1 text-xs font-medium rounded-full ${
                        transfer.status === 'completed' ? 'bg-green-100 text-green-800' :
                        transfer.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                    }">${transfer.status}</span>
                </td>
                <td class="px-6 py-4">${transfer.firstName} ${transfer.lastName}</td>
                <td class="px-6 py-4">
                    <button class="text-blue-600 hover:text-blue-900 mr-2">Bearbeiten</button>
                    <button class="text-red-600 hover:text-red-900">Löschen</button>
                </td>
            </tr>
        `).join('');
    }

    loadDropoutsTable() {
        const tbody = document.getElementById('dropouts-table-body');
        if (!tbody) return;

        if (this.dropouts.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="px-6 py-4 text-center text-gray-500">Keine Drop-Outs vorhanden</td></tr>';
            return;
        }

        tbody.innerHTML = this.dropouts.map(dropout => `
            <tr class="bg-white border-b hover:bg-gray-50">
                <td class="px-6 py-4 font-medium text-gray-900">${dropout.dropoutNumber}</td>
                <td class="px-6 py-4">${dropout.providerName || 'Unbekannt'}</td>
                <td class="px-6 py-4">${dropout.amount} €</td>
                <td class="px-6 py-4">${dropout.reason}</td>
                <td class="px-6 py-4">${dropout.firstName} ${dropout.lastName}</td>
                <td class="px-6 py-4">
                    <button class="text-blue-600 hover:text-blue-900 mr-2">Bearbeiten</button>
                    <button class="text-red-600 hover:text-red-900">Löschen</button>
                </td>
            </tr>
        `).join('');
    }

    loadUsersTable() {
        const tbody = document.getElementById('users-table-body');
        if (!tbody) return;

        if (this.users.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="px-6 py-4 text-center text-gray-500">Keine Mitarbeiter vorhanden</td></tr>';
            return;
        }

        tbody.innerHTML = this.users.map(user => `
            <tr class="bg-white border-b hover:bg-gray-50">
                <td class="px-6 py-4">${user.firstName} ${user.lastName}</td>
                <td class="px-6 py-4">${user.username}</td>
                <td class="px-6 py-4">
                    <span class="px-2 py-1 text-xs font-medium rounded-full ${
                        user.role === 'ADMIN' ? 'bg-red-100 text-red-800' :
                        user.role === 'MANAGER' ? 'bg-blue-100 text-blue-800' :
                        'bg-green-100 text-green-800'
                    }">${user.role}</span>
                </td>
                <td class="px-6 py-4">
                    <span class="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">Aktiv</span>
                </td>
                <td class="px-6 py-4">
                    <button class="text-blue-600 hover:text-blue-900 mr-2">Bearbeiten</button>
                    <button class="text-red-600 hover:text-red-900">Löschen</button>
                </td>
            </tr>
        `).join('');
    }

    loadProvidersTable() {
        const tbody = document.getElementById('providers-table-body');
        if (!tbody) return;

        if (this.providers.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" class="px-6 py-4 text-center text-gray-500">Keine Provider vorhanden</td></tr>';
            return;
        }

        tbody.innerHTML = this.providers.map(provider => `
            <tr class="bg-white border-b hover:bg-gray-50">
                <td class="px-6 py-4 font-medium text-gray-900">${provider.name}</td>
                <td class="px-6 py-4">${provider.description || '-'}</td>
                <td class="px-6 py-4">
                    <span class="px-2 py-1 text-xs font-medium rounded-full ${
                        provider.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }">${provider.active ? 'Aktiv' : 'Inaktiv'}</span>
                </td>
                <td class="px-6 py-4">
                    <button class="text-blue-600 hover:text-blue-900 mr-2">Bearbeiten</button>
                    <button class="text-red-600 hover:text-red-900">Löschen</button>
                </td>
            </tr>
        `).join('');
    }

    async loadProvidersForSelect(selectId) {
        const select = document.getElementById(selectId);
        if (!select) return;

        // Bestehende Optionen löschen (außer der ersten)
        select.innerHTML = '<option value="">Provider auswählen</option>';

        // Provider hinzufügen
        this.providers.forEach(provider => {
            if (provider.active) {
                const option = document.createElement('option');
                option.value = provider.id;
                option.textContent = provider.name;
                select.appendChild(option);
            }
        });
    }

    async createTransfer() {
        const amount = document.getElementById('transfer-amount').value;
        const providerId = document.getElementById('transfer-provider').value;
        const notes = document.getElementById('transfer-notes').value;

        if (!amount || !providerId) {
            this.showNotification('Bitte füllen Sie alle Pflichtfelder aus', 'error');
            return;
        }

        try {
            const response = await fetch('/api/transactions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    amount: parseFloat(amount),
                    providerId: parseInt(providerId),
                    notes: notes
                })
            });

            if (response.ok) {
                const result = await response.json();
                this.showNotification('Transfer erfolgreich erstellt', 'success');
                this.hideModal('add-transfer-modal');
                
                // Formular zurücksetzen
                document.getElementById('add-transfer-form').reset();
                
                // Daten neu laden
                await this.loadData();
                
                // Falls wir auf der Transfers-Seite sind, Tabelle aktualisieren
                if (this.currentPage === 'transfers') {
                    this.loadTransfersTable();
                }
            } else {
                const error = await response.json();
                this.showNotification(error.error || 'Fehler beim Erstellen des Transfers', 'error');
            }
        } catch (error) {
            console.error('Fehler beim Erstellen des Transfers:', error);
            this.showNotification('Fehler beim Erstellen des Transfers', 'error');
        }
    }

    async createDropout() {
        const amount = document.getElementById('dropout-amount').value;
        const providerId = document.getElementById('dropout-provider').value;
        const reason = document.getElementById('dropout-reason').value;

        if (!amount || !providerId || !reason) {
            this.showNotification('Bitte füllen Sie alle Pflichtfelder aus', 'error');
            return;
        }

        try {
            const response = await fetch('/api/dropouts', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    amount: parseFloat(amount),
                    providerId: parseInt(providerId),
                    reason: reason
                })
            });

            if (response.ok) {
                const result = await response.json();
                this.showNotification('Drop-Out erfolgreich erstellt', 'success');
                this.hideModal('add-dropout-modal');
                
                // Formular zurücksetzen
                document.getElementById('add-dropout-form').reset();
                
                // Daten neu laden
                await this.loadData();
                
                // Falls wir auf der Dropouts-Seite sind, Tabelle aktualisieren
                if (this.currentPage === 'dropouts') {
                    this.loadDropoutsTable();
                }
            } else {
                const error = await response.json();
                this.showNotification(error.error || 'Fehler beim Erstellen des Drop-Outs', 'error');
            }
        } catch (error) {
            console.error('Fehler beim Erstellen des Drop-Outs:', error);
            this.showNotification('Fehler beim Erstellen des Drop-Outs', 'error');
        }
    }

    async createUser() {
        const firstname = document.getElementById('user-firstname').value;
        const lastname = document.getElementById('user-lastname').value;
        const username = document.getElementById('user-username').value;
        const role = document.getElementById('user-role').value;

        if (!firstname || !lastname || !username || !role) {
            this.showNotification('Bitte füllen Sie alle Pflichtfelder aus', 'error');
            return;
        }

        try {
            const response = await fetch('/api/users', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    firstName: firstname,
                    lastName: lastname,
                    username: username,
                    role: role
                })
            });

            if (response.ok) {
                const result = await response.json();
                this.showNotification('Mitarbeiter erfolgreich erstellt', 'success');
                this.hideModal('add-user-modal');
                
                // Formular zurücksetzen
                document.getElementById('add-user-form').reset();
                
                // Daten neu laden
                await this.loadData();
                
                // Falls wir auf der Users-Seite sind, Tabelle aktualisieren
                if (this.currentPage === 'users') {
                    this.loadUsersTable();
                }
            } else {
                const error = await response.json();
                this.showNotification(error.error || 'Fehler beim Erstellen des Mitarbeiters', 'error');
            }
        } catch (error) {
            console.error('Fehler beim Erstellen des Mitarbeiters:', error);
            this.showNotification('Fehler beim Erstellen des Mitarbeiters', 'error');
        }
    }

    async createProvider() {
        const name = document.getElementById('provider-name').value;
        const description = document.getElementById('provider-description').value;

        if (!name) {
            this.showNotification('Bitte füllen Sie alle Pflichtfelder aus', 'error');
            return;
        }

        try {
            const response = await fetch('/api/providers', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: name,
                    description: description
                })
            });

            if (response.ok) {
                const result = await response.json();
                this.showNotification('Provider erfolgreich erstellt', 'success');
                this.hideModal('add-provider-modal');
                
                // Formular zurücksetzen
                document.getElementById('add-provider-form').reset();
                
                // Daten neu laden
                await this.loadData();
                
                // Falls wir auf der Providers-Seite sind, Tabelle aktualisieren
                if (this.currentPage === 'providers') {
                    this.loadProvidersTable();
                }
            } else {
                const error = await response.json();
                this.showNotification(error.error || 'Fehler beim Erstellen des Providers', 'error');
            }
        } catch (error) {
            console.error('Fehler beim Erstellen des Providers:', error);
            this.showNotification('Fehler beim Erstellen des Providers', 'error');
        }
    }

    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('hidden');
        }
    }

    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('hidden');
        }
    }

    showNotification(message, type = 'info') {
        const container = document.getElementById('notification-container');
        if (!container) return;

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;

        container.appendChild(notification);

        // Animation starten
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);

        // Nach 5 Sekunden entfernen
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (container.contains(notification)) {
                    container.removeChild(notification);
                }
            }, 300);
        }, 5000);
    }

    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loadingScreen');
        if (loadingScreen) {
            loadingScreen.style.opacity = '0';
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 300);
        }
    }
}

// App starten wenn DOM geladen ist
document.addEventListener('DOMContentLoaded', () => {
    new GeldtransferApp();
});

