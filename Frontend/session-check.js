// Script para verificar sesión y rol en páginas protegidas
(function() {
    const token = localStorage.getItem('authToken');
    const userId = localStorage.getItem('userId');
    const role = localStorage.getItem('userRole');

    if (!token || !userId || !role) {
        // No logueado
        window.location.href = 'login.html';
        return;
    }

    // Verificar rol según la página
    const currentPage = window.location.pathname.split('/').pop();

    // Proteger páginas ADMIN: cualquiera que tenga "admin" en el nombre EXCEPTO admin-info.html
    if (currentPage.includes('admin') && currentPage !== 'admin-info.html' && role !== 'ADMIN') {
        window.location.href = 'dashboard.html';
    } 
    // Proteger admin-info.html: SOLO ADMIN
    else if (currentPage === 'admin-info.html' && role !== 'ADMIN') {
        window.location.href = 'dashboard.html';
    } 
    // Proteger user-info.html: SOLO CLIENTE
    else if (currentPage === 'user-info.html' && role !== 'CLIENTE') {
        window.location.href = 'admin-dashboard.html';
    }
    // Proteger páginas de CLIENTE
    else if ((currentPage === 'dashboard.html' || currentPage === 'edit-user.html' || currentPage.includes('transaction') || currentPage.includes('transfer') || currentPage === 'prestamos.html' || currentPage === 'ruleta.html' || currentPage === 'my-movements.html') && role !== 'CLIENTE') {
        window.location.href = 'admin-dashboard.html';
    }
})();