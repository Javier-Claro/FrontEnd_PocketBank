document.addEventListener('DOMContentLoaded', function() {
    // Verificar rol
    const role = localStorage.getItem('userRole');
    if (role !== 'ADMIN') {
        window.location.href = 'dashboard.html';
    }

    // Mostrar nombre del admin - usar datos reales cargados por user.js
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    document.getElementById('welcome').textContent = `Hola Admin ${userInfo.nombreCompleto || 'Usuario'}`;
});

document.getElementById('logout').addEventListener('click', function(event) {
    event.preventDefault();
    // Guardar tema antes de limpiar
    const theme = localStorage.getItem('theme');
    // Eliminar datos
    localStorage.removeItem('authToken');
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userInfo');
    localStorage.removeItem('currentAccount');
    localStorage.removeItem('userTransactions');
    localStorage.removeItem('userNotifications');
    localStorage.removeItem('mockUser');
    localStorage.removeItem('rememberedLogin');
    // Restaurar tema después de limpiar
    if (theme) {
        localStorage.setItem('theme', theme);
    }
    // Redirigir a la página de inicio
    window.location.href = 'index.html';
});
