document.addEventListener('DOMContentLoaded', async function() {
    // Verificar rol
    const role = localStorage.getItem('userRole');
    if (role !== 'ADMIN') {
        window.location.href = 'dashboard.html';
    }

    await loadUsers();

    // Agregar búsqueda
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', filterUsers);
});

let allUsers = [];

async function loadUsers() {
    try {
        const response = await fetch('http://localhost:8081/api/v1/usuarios', {
            method: 'GET'
        });

        if (response.ok) {
            allUsers = await response.json();
            displayUsers(allUsers);
        } else {
            showError('Error al cargar usuarios.', 'Error de Carga');
        }
    } catch (error) {
        console.error('Error:', error);
        showError('Error de conexión.', 'Error de Conexión');
    }
}

function filterUsers() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    const filteredUsers = allUsers.filter(user => 
        user.nombreCompleto.toLowerCase().includes(query) || 
        user.email.toLowerCase().includes(query)
    );
    displayUsers(filteredUsers);
}

function displayUsers(users) {
    const usersList = document.getElementById('usersList');
    usersList.innerHTML = '';

    users.forEach(user => {
        if (user.tipoUsuario === 'CLIENTE') { // Solo mostrar CLIENTE
            const userCard = document.createElement('div');
            userCard.className = 'user-card';
            userCard.innerHTML = `
                <div style="flex: 1;">
                    <p><strong>Nombre:</strong> ${user.nombreCompleto}</p>
                    <p><strong>Correo:</strong> ${user.email}</p>
                    <p><strong>Teléfono:</strong> ${user.movil}</p>
                    <p><strong>DNI:</strong> ${user.dni}</p>
                </div>
                <div style="min-width: fit-content;">
                    <button class="btn delete-btn" data-user-id="${user.id}">Eliminar Usuario</button>
                </div>
            `;
            usersList.appendChild(userCard);
        }
    });

    // Agregar event listeners a botones de eliminar
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const userId = this.getAttribute('data-user-id');
            window.location.href = `confirm-delete-user.html?userId=${userId}`;
        });
    });
}

async function deleteUser(userId) {
    try {
        const response = await fetch(`http://localhost:8081/api/v1/usuarios/${userId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            showSuccess('Usuario eliminado correctamente.', 'Éxito', function() {
                loadUsers(); // Recargar lista
            });
        } else {
            showError('Error al eliminar usuario.', 'Error');
        }
    } catch (error) {
        console.error('Error:', error);
        showError('Error de conexión.', 'Error de Conexión');
    }
}

// Logout
document.getElementById('logout').addEventListener('click', function(event) {
    event.preventDefault();
    localStorage.removeItem('authToken');
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    localStorage.removeItem('mockUser');
    localStorage.removeItem('rememberedLogin');
    window.location.href = 'index.html';
});