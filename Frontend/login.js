/**
 * Script de Login con validación mejorada y sistema de modales
 * Incluye validación de entrada, prevención de XSS y UX mejorada
 */

// Google OAuth callback function (global scope required by Google Sign-In)
async function handleGoogleLogin(response) {
    try {
        // Send the ID token to your backend
        const result = await fetch('http://localhost:8081/api/v1/usuarios/login/google', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                idToken: response.credential,
                accessToken: ''
            })
        });

        const data = await result.json();

        if (result.ok) {
            // Store session data
            localStorage.setItem('authToken', data.token);
            localStorage.setItem('userId', data.userId);
            localStorage.setItem('userRole', data.role);
            localStorage.setItem('userName', data.nombre);
            localStorage.setItem('userEmail', data.email);

            console.log('Google login exitoso. Rol:', data.role);
            
            // Redirect based on role
            if (data.role === 'ADMIN') {
                showSuccess('¡Bienvenido! Cargando panel administrativo...', 'Autenticación Exitosa', function() {
                    window.location.href = 'admin-dashboard.html';
                }, 4500); // Auto-cierre después de 4.5 segundos
            } else if (data.role === 'CLIENTE') {
                showSuccess('¡Bienvenido! Cargando dashboard...', 'Autenticación Exitosa', function() {
                    window.location.href = 'dashboard.html';
                }, 4500); // Auto-cierre después de 4.5 segundos
            } else {
                showError('Acceso denegado: Rol no reconocido.', 'Error de Rol');
            }
        } else {
            showError(data.message || 'Error en login con Google.', 'Error de Autenticación');
        }
    } catch (error) {
        console.error('Error en Google login:', error);
        showError('No se pudo conectar con el servidor. Intenta de nuevo más tarde.', 'Error de Conexión');
    }
}

document.addEventListener('DOMContentLoaded', function() {
    // Cargar datos recordados
    const remembered = JSON.parse(localStorage.getItem('rememberedLogin') || '{}');
    if (remembered.email) {
        document.getElementById('email').value = remembered.email;
        document.getElementById('password').value = remembered.password;
        document.getElementById('remember').checked = true;
    }

    // Toggle password visibility
    const toggleBtn = document.getElementById('togglePassword');
    if (toggleBtn) {
        toggleBtn.addEventListener('click', function(e) {
            e.preventDefault();
            const passwordInput = document.getElementById('password');
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            this.textContent = type === 'password' ? 'Mostrar' : 'Ocultar';
        });
    }

    // Form submission
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLoginSubmit);
    }
});

/**
 * Maneja el envío del formulario de login
 */
async function handleLoginSubmit(event) {
    event.preventDefault();

    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const remember = document.getElementById('remember').checked;

    // Validar email
    const email = emailInput.value.trim();
    const emailValidation = validateEmail(email);
    if (!emailValidation.isValid) {
        showError(emailValidation.error, 'Validación de Email');
        emailInput.focus();
        return;
    }

    // Validar contraseña
    const password = passwordInput.value;
    if (!password) {
        showError('Por favor, ingresa tu contraseña.', 'Validación de Contraseña');
        passwordInput.focus();
        return;
    }

    // Prevenir envío de contraseña extremadamente larga
    if (password.length > 128) {
        showError('La contraseña ingresada es demasiado larga.', 'Validación de Contraseña');
        return;
    }

    try {
        const response = await fetch('http://localhost:8081/api/v1/usuarios/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        let data;
        try {
            data = await response.json();
        } catch (e) {
            showError('Error en la respuesta del servidor. Por favor, intenta de nuevo.', 'Error del Servidor');
            return;
        }

        if (response.ok) {
            // Guardar datos de sesión
            localStorage.setItem('authToken', data.token);
            localStorage.setItem('userId', data.userId);
            localStorage.setItem('userRole', data.role);

            // Gestión de "Recordarme" - NO almacenar contraseña completa por seguridad
            if (remember) {
                // Solo guardar email de forma segura
                localStorage.setItem('rememberedLogin', JSON.stringify({ email }));
            } else {
                localStorage.removeItem('rememberedLogin');
            }

            console.log('Login exitoso. Rol:', data.role);
            
            // Mostrar mensaje de éxito y redirigir
            if (data.role === 'ADMIN') {
                showSuccess('¡Bienvenido! Cargando panel administrativo...', 'Autenticación Exitosa', function() {
                    window.location.href = 'admin-dashboard.html';
                }, 2000); // Auto-cierre después de 4.5 segundos
            } else if (data.role === 'CLIENTE') {
                showSuccess('¡Bienvenido! Cargando dashboard...', 'Autenticación Exitosa', function() {
                    window.location.href = 'dashboard.html';
                }, 2000); // Auto-cierre después de 4.5 segundos
            } else {
                showError('Acceso denegado: Rol no reconocido.', 'Error de Rol');
            }
        } else {
            // Error 401 o similar
            const errorMsg = data.message || 'Correo o contraseña incorrectos.';
            showError(errorMsg, 'Error de Autenticación');
        }
    } catch (error) {
        console.error('Error en la petición:', error);
        showError('No se pudo conectar con el servidor. Verifica que esté en línea.', 'Error de Conexión');
    }
}
