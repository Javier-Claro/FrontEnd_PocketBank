document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('authToken');
    const userId = localStorage.getItem('userId');
    const userRole = localStorage.getItem('userRole');

    if (!token || userRole !== 'CLIENTE') {
        window.location.href = 'index.html';
        return;
    }

    const infoNameEl = document.getElementById('infoName');
    const infoPhoneEl = document.getElementById('infoPhone');
    const infoEmailEl = document.getElementById('infoEmail');
    const accountNumberEl = document.getElementById('accountNumber');
    const infoBalanceEl = document.getElementById('infoBalance');
    const toggleAccountBtn = document.getElementById('toggleAccountBtn');

    let fullAccountNumber = '';
    let isAccountVisible = false;

    // Load user data
    const loadUserInfo = async () => {
        try {
            const userRes = await fetch(`http://localhost:8081/api/v1/usuarios/${userId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const userData = await userRes.json();

            if (infoNameEl) infoNameEl.textContent = userData.nombreCompleto || '--';
            if (infoPhoneEl) infoPhoneEl.textContent = userData.movil || '--';
            if (infoEmailEl) infoEmailEl.textContent = userData.email || '--';

            // Account info
            if (userData.cuentas && userData.cuentas.length > 0) {
                const account = userData.cuentas[0];
                fullAccountNumber = account.numeroCuenta || '';
                
                // Display masked account
                const masked = fullAccountNumber.length > 4 ? `****${fullAccountNumber.slice(-4)}` : `****${fullAccountNumber}`;
                if (accountNumberEl) accountNumberEl.textContent = masked;
                
                if (infoBalanceEl) infoBalanceEl.textContent = (account.balance || 0).toLocaleString('es-ES', {style: 'currency', currency: 'EUR'});
            }
        } catch (error) {
            console.error('Error loading user info:', error);
        }
    };

    // Toggle account visibility
    if (toggleAccountBtn) {
        toggleAccountBtn.addEventListener('click', (e) => {
            e.preventDefault();
            isAccountVisible = !isAccountVisible;
            
            if (isAccountVisible) {
                if (accountNumberEl) accountNumberEl.textContent = fullAccountNumber;
                toggleAccountBtn.textContent = 'Ocultar';
                
                // Auto-hide after 5 seconds
                setTimeout(() => {
                    isAccountVisible = false;
                    const masked = fullAccountNumber.length > 4 ? `****${fullAccountNumber.slice(-4)}` : `****${fullAccountNumber}`;
                    if (accountNumberEl) accountNumberEl.textContent = masked;
                    toggleAccountBtn.textContent = 'Ver completo';
                }, 5000);
            } else {
                const masked = fullAccountNumber.length > 4 ? `****${fullAccountNumber.slice(-4)}` : `****${fullAccountNumber}`;
                if (accountNumberEl) accountNumberEl.textContent = masked;
                toggleAccountBtn.textContent = 'Ver completo';
            }
        });
    }

    // Navigation
    const navDashboard = document.getElementById('nav-dashboard');
    const backBtn = document.querySelector('.back-btn');
    if (navDashboard) navDashboard.href = 'dashboard.html';
    if (backBtn) backBtn.href = 'dashboard.html';

    const editBtn = document.getElementById('editBtn');
    if (editBtn) {
        editBtn.addEventListener('click', () => {
            window.location.href = 'edit-user.html';
        });
    }

    const logoutBtn = document.getElementById('logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            // Guardar tema antes de limpiar
            const theme = localStorage.getItem('theme');
            localStorage.clear();
            // Restaurar tema después de limpiar
            if (theme) {
                localStorage.setItem('theme', theme);
            }
            window.location.href = 'index.html';
        });
    }

    loadUserInfo();
});
