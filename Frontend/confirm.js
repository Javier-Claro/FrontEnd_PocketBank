document.addEventListener('DOMContentLoaded', async function() {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    const messageElement = document.getElementById('message');
    const loginBtn = document.getElementById('loginBtn');

    if (!token) {
        messageElement.textContent = 'Token de confirmación no encontrado.';
        messageElement.className = 'error';
        return;
    }

    try {
        // Llamada a la API de confirmación (ajusta la URL según tu servidor)
        const response = await fetch(`http://localhost:8081/api/v1/usuarios/confirm?token=${encodeURIComponent(token)}`, {
            method: 'GET'
        });

        if (response.ok) {
            const data = await response.json();
            messageElement.textContent = 'Cuenta confirmada exitosamente. Ya puedes iniciar sesión.';
            messageElement.className = 'success';
            loginBtn.style.display = 'inline-block';
        } else {
            const errorData = await response.json();
            messageElement.textContent = errorData.message || 'Error al confirmar la cuenta.';
            messageElement.className = 'error';
        }
    } catch (error) {
        console.error('Error en la petición:', error);
        messageElement.textContent = 'Error de conexión. Inténtalo de nuevo.';
        messageElement.className = 'error';
    }
});