/**
 * Script de Registro de Usuarios
 * Maneja la validación mejorada y el envío de datos al backend con seguridad
 */

document.addEventListener('DOMContentLoaded', function() {
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegisterSubmit);
    }
});

/**
 * Maneja el envío del formulario de registro
 */
async function handleRegisterSubmit(event) {
    event.preventDefault();

    // Obtener campos
    const fullNameInput = document.getElementById('fullName');
    const emailInput = document.getElementById('email');
    const phoneInput = document.getElementById('phone');
    const dniInput = document.getElementById('dni');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');

    // Obtener valores y limpiar espacios
    const fullName = fullNameInput.value.trim();
    const email = emailInput.value.trim();
    const phone = phoneInput.value.trim();
    const dni = dniInput.value.trim();
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    // ==================== VALIDACIONES ====================

    // 1. Validar nombre completo
    const nameValidation = validateFullName(fullName);
    if (!nameValidation.isValid) {
        showError(nameValidation.error, 'Validación de Nombre');
        fullNameInput.focus();
        return;
    }

    // 2. Validar email
    const emailValidation = validateEmail(email);
    if (!emailValidation.isValid) {
        showError(emailValidation.error, 'Validación de Email');
        emailInput.focus();
        return;
    }

    // 3. Validar teléfono
    const phoneValidation = validatePhone(phone);
    if (!phoneValidation.isValid) {
        showError(phoneValidation.error, 'Validación de Teléfono');
        phoneInput.focus();
        return;
    }

    // 4. Validar DNI
    const dniValidation = validateDNI(dni);
    if (!dniValidation.isValid) {
        showError(dniValidation.error, 'Validación de DNI');
        dniInput.focus();
        return;
    }

    // 5. Validar contraseña
    const passwordValidation = validatePassword(password, 8);
    if (!passwordValidation.isValid) {
        showError(passwordValidation.error, 'Validación de Contraseña');
        passwordInput.focus();
        return;
    }

    // 6. Validar coincidencia de contraseñas
    const passwordMatchValidation = validatePasswordMatch(password, confirmPassword);
    if (!passwordMatchValidation.isValid) {
        showError(passwordMatchValidation.error, 'Validación de Contraseña');
        confirmPasswordInput.focus();
        return;
    }

    // ==================== ENVÍO A SERVIDOR ====================

    try {
        const response = await fetch('http://localhost:8081/api/v1/usuarios/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nombreCompleto: fullName,
                contrasena: password,
                email: email,
                tipoUsuario: 'CLIENTE',
                movil: phone,
                dni: dni
            })
        });

        let data;
        try {
            const contentType = response.headers.get('content-type');
            if (contentType && contentType.indexOf('application/json') !== -1) {
                data = await response.json();
            } else {
                throw new Error('Respuesta no JSON del servidor');
            }
        } catch (parseError) {
            showError('Error en la respuesta del servidor. Por favor, intenta de nuevo.', 'Error del Servidor');
            return;
        }

        if (response.ok) {
            // ÉXITO - Registro completado
            showSuccess(
                '¡Registro completado! Te hemos enviado un correo de confirmación. Revisa tu bandeja de entrada.',
                'Registro Exitoso',
                function() {
                    // Limpiar formulario
                    document.getElementById('registerForm').reset();
                    
                    // Guardar ID temporal si fue devuelto
                    if (data && data.id) {
                        localStorage.setItem('temp_userId', data.id);
                    }
                    
                    // Redirigir al login
                    window.location.href = 'login.html';
                },
                2000 // Auto-cierre después de 4.5 segundos
            );

        } else {
            // ERROR DEL SERVIDOR
            let errorMsg = 'No se pudo completar el registro. Por favor, intenta de nuevo.';
            
            if (data && data.message) {
                errorMsg = data.message;
            }
            
            // Mostrar error sin exponertrazas internas del servidor
            showError(errorMsg, 'Error en el Registro');
        }

    } catch (error) {
        // ERROR DE RED
        console.error('Error en la petición de registro:', error);
        showError(
            'No se pudo conectar con el servidor. Verifica tu conexión a internet e intenta de nuevo.',
            'Error de Conexión'
        );
    }
}
