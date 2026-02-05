document.addEventListener('DOMContentLoaded', function() {
    // Verificar rol
    const role = localStorage.getItem('userRole');
    if (role !== 'ADMIN') {
        window.location.href = 'dashboard.html';
    }

    // Obtener userId de URL
    const urlParams = new URLSearchParams(window.location.search);
    const userId = urlParams.get('userId');

    if (!userId) {
        showError('Usuario no especificado.', 'Error');
        setTimeout(() => {
            window.location.href = 'admin-users.html';
        }, 2000);
        return;
    }

    loadUserDetails(userId);

    // Logout
    document.getElementById('logout').addEventListener('click', function(event) {
        event.preventDefault();
        localStorage.clear();
        window.location.href = 'index.html';
    });
});

async function loadUserDetails(userId) {
    try {
        const response = await fetch(`http://localhost:8081/api/v1/usuarios/${userId}`);
        if (response.ok) {
            const user = await response.json();
            document.getElementById('userDetails').innerHTML = `
                <p><strong>Nombre:</strong> ${user.nombreCompleto}</p>
                <p><strong>Email:</strong> ${user.email}</p>
                <p><strong>Teléfono:</strong> ${user.movil}</p>
                <p><strong>DNI:</strong> ${user.dni}</p>
            `;
            document.getElementById('confirmDelete').addEventListener('click', function() {
                deleteUser(userId);
            });
        } else {
            showError('Error al cargar detalles del usuario.', 'Error');
            setTimeout(() => {
                window.location.href = 'admin-users.html';
            }, 2000);
        }
    } catch (error) {
        console.error('Error:', error);
        showError('Error de conexión.', 'Error');
        setTimeout(() => {
            window.location.href = 'admin-users.html';
        }, 2000);
    }
}

async function deleteUser(userId) {
    try {
        const response = await fetch(`http://localhost:8081/api/v1/usuarios/${userId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            const data = await response.json();
            showSuccess(data.message || 'Usuario eliminado correctamente.', 'Éxito', function() {
                window.location.href = 'admin-users.html';
            });
        } else if (response.status === 404) {
            showError('El usuario no existe o ya fue eliminado.', 'Error');
            setTimeout(() => {
                window.location.href = 'admin-users.html';
            }, 2000);
        } else {
            const errorData = await response.json();
            showError(errorData.message || 'Error al eliminar usuario. Intenta de nuevo.', 'Error');
        }
    } catch (error) {
        console.error('Error:', error);
        showError('Error de conexión con el servidor. Verifica tu conexión.', 'Error de Conexión');
    }
}