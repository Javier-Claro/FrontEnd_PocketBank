/**
 * Script de confirmación de email - PocketBank
 * Maneja la lógica para procesar el token de confirmación.
 */

document.addEventListener('DOMContentLoaded', function() {
    // 1. Obtener el token de la URL
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');

    const titleElement = document.getElementById('title');
    const messageElement = document.getElementById('message');
    const statusIcon = document.getElementById('statusIcon');
    const buttonContainer = document.getElementById('buttonContainer');
    const additionalInfo = document.getElementById('additionalInfo');
    const additionalText = document.getElementById('additionalText');

    console.log('Token detectado:', token);

    // 2. Validar presencia de token
    if (!token) {
        showError(titleElement, messageElement, statusIcon, buttonContainer, additionalInfo, additionalText,
            'Token No Encontrado',
            'No hemos podido identificar tu código de activación. Por favor, revisa el enlace de tu correo.',
            'Si necesitas ayuda, contacta con soporte@bancoseguro.com'
        );
        return;
    }

    // 3. Llamar al servidor
    confirmEmail(token, titleElement, messageElement, statusIcon, buttonContainer, additionalInfo, additionalText);
});

async function confirmEmail(token, titleElement, messageElement, statusIcon, buttonContainer, additionalInfo, additionalText) {
    try {
        // Llamada al endpoint del Backend
        const response = await fetch(`http://localhost:8081/api/v1/usuarios/confirm?token=${encodeURIComponent(token)}`, {
            method: 'GET'
        });

        if (response.ok) {
            showSuccess(titleElement, messageElement, statusIcon, buttonContainer, additionalInfo, additionalText);
        } else {
            // Manejo de errores controlados (Token expirado o usado)
            showError(titleElement, messageElement, statusIcon, buttonContainer, additionalInfo, additionalText,
                'Enlace Expirado',
                'Este enlace de confirmación ya no es válido o ya ha sido utilizado.',
                'Intenta registrarte de nuevo para recibir un nuevo código.'
            );
        }
    } catch (error) {
        console.error('Error de red:', error);
        showError(titleElement, messageElement, statusIcon, buttonContainer, additionalInfo, additionalText,
            'Error de Conexión',
            'No pudimos contactar con el servidor central. Verifica que el backend esté encendido.',
            'Inténtalo de nuevo en unos minutos.'
        );
    }
}

function showSuccess(titleElement, messageElement, statusIcon, buttonContainer, additionalInfo, additionalText) {
    titleElement.textContent = '¡Email Confirmado!';
    messageElement.textContent = 'Tu cuenta ha sido activada con éxito. Ya puedes gestionar tus fondos.';
    messageElement.style.color = '#10b981';

    // Cambiar spinner por Checkmark
    statusIcon.innerHTML = '<div style="font-size: 80px; color: #10b981;">✓</div>';
    
    // Configurar botón de Login
    buttonContainer.style.display = 'block';
    buttonContainer.innerHTML = '<button class="btn-login" onclick="window.location.href=\'login.html\'">Ir a mi Cuenta</button>';

    // Mostrar regalo de bienvenida
    additionalInfo.style.display = 'block';
    additionalText.innerHTML = '<strong>Bonificación:</strong> Se han ingresado 500€ en tu cuenta nueva.';
    
    // Redirección automática tras 5 segundos
    setTimeout(() => {
        window.location.href = 'login.html';
    }, 5000);
}

function showError(titleElement, messageElement, statusIcon, buttonContainer, additionalInfo, additionalText, title, message, additionalMsg) {
    titleElement.textContent = title;
    messageElement.textContent = message;
    messageElement.style.color = '#ef4444';

    // Cambiar spinner por X
    statusIcon.innerHTML = '<div style="font-size: 80px; color: #ef4444;">✕</div>';

    buttonContainer.style.display = 'block';
    buttonContainer.innerHTML = '<button class="btn-login" style="background:#666;" onclick="window.location.href=\'login.html\'">Volver al Login</button>';

    additionalInfo.style.display = 'block';
    additionalText.textContent = additionalMsg;
}