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

// Initial prüfen
document.addEventListener('DOMContentLoaded', function() {
    checkMySQLConnection();
});
