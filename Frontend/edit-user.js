document.addEventListener('DOMContentLoaded', async function() {
    // Obtener el userId y userRole de localStorage
    const userId = localStorage.getItem('userId');
    const userRole = localStorage.getItem('userRole');
    
    if (!userId) {
        showError('Usuario no identificado. Por favor, inicia sesión nuevamente.', 'Error de Sesión');
        return;
    }

    // Cargar datos actuales del usuario
    let user = null;

    try {
        // Si es ADMIN o CLIENTE, intentar obtener datos frescos de la API
        const response = await fetch(`http://localhost:8081/api/v1/usuarios/${userId}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            }
        });

        if (response.ok) {
            user = await response.json();
            // Guardar datos actualizados en localStorage
            localStorage.setItem('userInfo', JSON.stringify(user));
        } else {
            // Si la API falla, intentar cargar desde localStorage
            user = JSON.parse(localStorage.getItem('userInfo') || '{}');
        }
    } catch (error) {
        console.error('Error al cargar datos del usuario:', error);
        // Fallback a localStorage
        user = JSON.parse(localStorage.getItem('userInfo') || '{}');
    }

    // Llenar los campos del formulario
    document.getElementById('editName').value = user.nombreCompleto || '';
    document.getElementById('editPhone').value = user.movil || '';

    // Logout handler
    const logoutBtn = document.getElementById('logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            localStorage.removeItem('userInfo');
            localStorage.removeItem('currentAccount');
            localStorage.removeItem('userTransactions');
            localStorage.removeItem('authToken');
            localStorage.removeItem('userId');
            localStorage.removeItem('userRole');
            localStorage.removeItem('rememberedLogin');
            // ⚠️ IMPORTANTE: NO remover 'theme' para preservar preferencia del usuario
            window.location.href = 'index.html';
        });
    }
});

document.getElementById('editForm').addEventListener('submit', async function(event) {
    event.preventDefault();
    const name = document.getElementById('editName').value;
    const phone = document.getElementById('editPhone').value;
    const errorMsg = document.getElementById('errorMsg') || document.createElement('div');

    try {
        const userId = localStorage.getItem('userId');
        if (!userId) {
            showError('Usuario no identificado. Por favor, inicia sesión nuevamente.', 'Error de Sesión');
            return;
        }

        const response = await fetch(`http://localhost:8081/api/v1/usuarios/${userId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nombreCompleto: name,
                movil: phone
            })
        });

        if (response.ok) {
            const updatedUser = await response.json();
            // Actualizar localStorage
            const user = JSON.parse(localStorage.getItem('userInfo') || '{}');
            user.nombreCompleto = updatedUser.nombreCompleto || name;
            user.movil = updatedUser.movil || phone;
            localStorage.setItem('userInfo', JSON.stringify(user));

            showSuccess('Información actualizada correctamente.', 'Éxito', function() {
                window.location.href = 'user-info.html';
            });
        } else {
            const errorData = await response.json();
            showError(errorData.message || 'Error al actualizar información.', 'Error');
        }
    } catch (error) {
        console.error('Error:', error);
        showError('Error de conexión. Verifica tu conexión e intenta de nuevo.', 'Error de Conexión');
    }
});

document.getElementById('changePasswordForm').addEventListener('submit', async function(event) {
    event.preventDefault();
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const errorMessage = document.getElementById('errorMessage');

    errorMessage.textContent = '';

    if (newPassword !== confirmPassword) {
        errorMessage.textContent = 'Las contraseñas nuevas no coinciden.';
        return;
    }

    try {
        // Simular verificación de contraseña actual (en realidad, llamar a API)
        // Asumir que la contraseña actual es correcta si coincide con la guardada o algo, pero como es mock, simular.
        const userId = localStorage.getItem('userId');
        const response = await fetch(`http://localhost:8081/api/v1/usuarios/${userId}/change-password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                currentPassword: currentPassword,
                newPassword: newPassword
            })
        });

        if (response.ok) {
            showSuccess('Contraseña cambiada correctamente.', 'Éxito', function() {
                document.getElementById('changePasswordForm').reset();
            });
        } else {
            const errorData = await response.json();
            errorMessage.textContent = errorData.message || 'Error al cambiar la contraseña.';
        }
    } catch (error) {
        console.error('Error:', error);
        errorMessage.textContent = 'Error de conexión.';
    }
});