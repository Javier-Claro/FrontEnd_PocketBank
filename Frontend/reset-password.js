document.getElementById('resetPasswordForm').addEventListener('submit', async function(event) {
    event.preventDefault();

    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const message = document.getElementById('resetMessage');
    const redirectDiv = document.getElementById('loginRedirect');

    // 1. Validación básica en el cliente
    if (newPassword !== confirmPassword) {
        message.textContent = 'Las contraseñas no coinciden.';
        message.className = 'error';
        return;
    }

    // 2. Obtener el token de la URL
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');

    if (!token) {
        message.textContent = 'Token de recuperación no encontrado o inválido.';
        message.className = 'error';
        return;
    }

    try {
        const response = await fetch('http://localhost:8081/api/v1/usuarios/reset-password', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                token: token,
                newPassword: newPassword 
            })
        });

        if (response.ok) {
            message.textContent = '¡Contraseña actualizada con éxito!';
            message.style.color = 'green';
            // Ocultar el formulario y mostrar botón de login
            document.getElementById('resetPasswordForm').style.display = 'none';
            redirectDiv.style.display = 'block';
        } else {
            const errorData = await response.json();
            message.textContent = errorData.message || 'Error al restablecer la contraseña.';
            message.className = 'error';
        }
    } catch (error) {
        message.textContent = 'Error de conexión con el servidor.';
        message.className = 'error';
    }
});