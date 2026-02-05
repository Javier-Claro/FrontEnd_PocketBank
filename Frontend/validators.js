/**
 * Sistema de validación de entrada de datos
 * Previene inyecciones XSS, SQL injection y datos malformados
 */

/**
 * Limpiar y validar un string para prevenir XSS
 * @param {string} input - Texto a limpiar
 * @returns {string} - Texto limpio
 */
function sanitizeInput(input) {
    if (typeof input !== 'string') return '';
    
    // Crear un elemento DOM temporal
    const div = document.createElement('div');
    div.textContent = input;
    return div.innerHTML;
}

/**
 * Validar email
 * @param {string} email - Email a validar
 * @returns {object} - { isValid: boolean, error: string }
 */
function validateEmail(email) {
    email = email.trim();
    
    if (!email) {
        return { isValid: false, error: 'El correo electrónico es obligatorio.' };
    }
    
    if (email.length > 100) {
        return { isValid: false, error: 'El correo electrónico es demasiado largo.' };
    }
    
    // Regex mejorado para email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return { isValid: false, error: 'Por favor, introduce un correo válido (ej: usuario@ejemplo.com).' };
    }
    
    // Validación adicional
    if (email.includes('..') || email.startsWith('.') || email.endsWith('.')) {
        return { isValid: false, error: 'El formato del correo no es válido.' };
    }
    
    return { isValid: true, error: null };
}

/**
 * Validar contraseña
 * @param {string} password - Contraseña a validar
 * @param {number} minLength - Longitud mínima (por defecto 8)
 * @returns {object} - { isValid: boolean, error: string }
 */
function validatePassword(password, minLength = 8) {
    if (!password) {
        return { isValid: false, error: 'La contraseña es obligatoria.' };
    }
    
    if (password.length < minLength) {
        return { isValid: false, error: `La contraseña debe tener al menos ${minLength} caracteres.` };
    }
    
    if (password.length > 128) {
        return { isValid: false, error: 'La contraseña es demasiado larga.' };
    }
    
    return { isValid: true, error: null };
}

/**
 * Validar que dos contraseñas coincidan
 * @param {string} password - Primera contraseña
 * @param {string} confirmPassword - Confirmación de contraseña
 * @returns {object} - { isValid: boolean, error: string }
 */
function validatePasswordMatch(password, confirmPassword) {
    if (password !== confirmPassword) {
        return { isValid: false, error: 'Las contraseñas no coinciden.' };
    }
    return { isValid: true, error: null };
}

/**
 * Validar nombre completo
 * @param {string} fullName - Nombre a validar
 * @returns {object} - { isValid: boolean, error: string }
 */
function validateFullName(fullName) {
    fullName = fullName.trim();
    
    if (!fullName) {
        return { isValid: false, error: 'El nombre completo es obligatorio.' };
    }
    
    if (fullName.length < 3) {
        return { isValid: false, error: 'El nombre debe tener al menos 3 caracteres.' };
    }
    
    if (fullName.length > 100) {
        return { isValid: false, error: 'El nombre es demasiado largo.' };
    }
    
    // Solo permitir letras, espacios y algunos caracteres especiales válidos
    if (!/^[a-záéíóúñA-ZÁÉÍÓÚÑ\s\-\']+$/.test(fullName)) {
        return { isValid: false, error: 'El nombre contiene caracteres no válidos.' };
    }
    
    return { isValid: true, error: null };
}

/**
 * Validar número de teléfono
 * @param {string} phone - Teléfono a validar
 * @returns {object} - { isValid: boolean, error: string }
 */
function validatePhone(phone) {
    phone = phone.trim();
    
    if (!phone) {
        return { isValid: false, error: 'El teléfono es obligatorio.' };
    }
    
    // Remover espacios, guiones y caracteres especiales
    const cleanedPhone = phone.replace(/[\s\-\(\)\.]/g, '');
    
    if (cleanedPhone.length < 9) {
        return { isValid: false, error: 'El teléfono debe tener al menos 9 dígitos.' };
    }
    
    if (cleanedPhone.length > 15) {
        return { isValid: false, error: 'El teléfono es demasiado largo.' };
    }
    
    // Debe contener solo dígitos después de limpiar
    if (!/^\d+$/.test(cleanedPhone)) {
        return { isValid: false, error: 'El teléfono debe contener solo dígitos.' };
    }
    
    return { isValid: true, error: null };
}

/**
 * Validar DNI
 * @param {string} dni - DNI a validar
 * @returns {object} - { isValid: boolean, error: string }
 */
function validateDNI(dni) {
    dni = dni.trim().toUpperCase();
    
    if (!dni) {
        return { isValid: false, error: 'El DNI es obligatorio.' };
    }
    
    // DNI con letra (formato español)
    const dniRegex = /^[0-9]{8}[A-Z]$/;
    // O NIE con letra
    const nieRegex = /^[XYZ][0-9]{7}[A-Z]$/;
    // O solo números
    const dniNumRegex = /^[0-9]{8,9}$/;
    
    if (!dniRegex.test(dni) && !nieRegex.test(dni) && !dniNumRegex.test(dni)) {
        return { isValid: false, error: 'El DNI no tiene un formato válido. Usa formato: 12345678A' };
    }
    
    return { isValid: true, error: null };
}

/**
 * Validar cantidad monetaria
 * @param {string|number} amount - Cantidad a validar
 * @returns {object} - { isValid: boolean, error: string }
 */
function validateAmount(amount) {
    const numAmount = parseFloat(amount);
    
    if (isNaN(numAmount)) {
        return { isValid: false, error: 'La cantidad debe ser un número válido.' };
    }
    
    if (numAmount <= 0) {
        return { isValid: false, error: 'La cantidad debe ser mayor a 0.' };
    }
    
    if (numAmount > 999999999) {
        return { isValid: false, error: 'La cantidad es demasiado grande.' };
    }
    
    // Permitir máximo 2 decimales
    if (!/^\d+(\.\d{1,2})?$/.test(numAmount.toString())) {
        return { isValid: false, error: 'La cantidad debe tener máximo 2 decimales.' };
    }
    
    return { isValid: true, error: null };
}

/**
 * Validar que un campo no esté vacío
 * @param {string} value - Valor a validar
 * @param {string} fieldName - Nombre del campo (para el mensaje de error)
 * @returns {object} - { isValid: boolean, error: string }
 */
function validateRequired(value, fieldName = 'Este campo') {
    if (!value || value.trim() === '') {
        return { isValid: false, error: `${fieldName} es obligatorio.` };
    }
    return { isValid: true, error: null };
}

/**
 * Validar longitud de texto
 * @param {string} value - Texto a validar
 * @param {number} minLength - Longitud mínima
 * @param {number} maxLength - Longitud máxima
 * @param {string} fieldName - Nombre del campo
 * @returns {object} - { isValid: boolean, error: string }
 */
function validateLength(value, minLength, maxLength, fieldName = 'Este campo') {
    value = value.trim();
    
    if (value.length < minLength) {
        return { isValid: false, error: `${fieldName} debe tener al menos ${minLength} caracteres.` };
    }
    
    if (value.length > maxLength) {
        return { isValid: false, error: `${fieldName} no puede exceder ${maxLength} caracteres.` };
    }
    
    return { isValid: true, error: null };
}

/**
 * Validar URL
 * @param {string} url - URL a validar
 * @returns {object} - { isValid: boolean, error: string }
 */
function validateURL(url) {
    url = url.trim();
    
    if (!url) {
        return { isValid: false, error: 'La URL es obligatoria.' };
    }
    
    try {
        new URL(url);
        return { isValid: true, error: null };
    } catch (e) {
        return { isValid: false, error: 'La URL no es válida.' };
    }
}

/**
 * Validar número de cuenta o IBAN
 * @param {string} iban - IBAN a validar
 * @returns {object} - { isValid: boolean, error: string }
 */
function validateIBAN(iban) {
    iban = iban.trim().toUpperCase().replace(/\s/g, '');
    
    if (!iban) {
        return { isValid: false, error: 'El IBAN es obligatorio.' };
    }
    
    if (iban.length < 15 || iban.length > 34) {
        return { isValid: false, error: 'El IBAN debe tener entre 15 y 34 caracteres.' };
    }
    
    // Validación básica: debe empezar con dos letras seguidas de números
    if (!/^[A-Z]{2}[0-9]{2}[A-Z0-9]+$/.test(iban)) {
        return { isValid: false, error: 'El formato del IBAN no es válido.' };
    }
    
    return { isValid: true, error: null };
}
