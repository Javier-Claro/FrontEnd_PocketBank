document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('authToken');
    const userId = localStorage.getItem('userId');
    const userRole = localStorage.getItem('userRole');

    // Solo ADMINs pueden acceder a esta vista
    if (!token || userRole !== 'ADMIN') {
        window.location.href = 'index.html';
        return;
    }

    const infoNameEl = document.getElementById('infoName');
    const infoPhoneEl = document.getElementById('infoPhone');
    const infoEmailEl = document.getElementById('infoEmail');

    // Load admin user data
    const loadAdminInfo = async () => {
        try {
            const userRes = await fetch(`http://localhost:8081/api/v1/usuarios/${userId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const userData = await userRes.json();

            if (infoNameEl) infoNameEl.textContent = userData.nombreCompleto || '--';
            if (infoPhoneEl) infoPhoneEl.textContent = userData.movil || '--';
            if (infoEmailEl) infoEmailEl.textContent = userData.email || '--';
        } catch (error) {
            console.error('Error loading admin info:', error);
        }
    };

    // Navigation
    const navDashboard = document.getElementById('nav-dashboard');
    const backBtn = document.querySelector('.back-btn');
    if (navDashboard) navDashboard.href = 'admin-dashboard.html';
    if (backBtn) backBtn.href = 'admin-dashboard.html';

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
            localStorage.clear();
            window.location.href = 'index.html';
        });
    }

    loadAdminInfo();
});
