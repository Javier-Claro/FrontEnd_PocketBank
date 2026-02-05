// theme.js - Manejo de temas claro/oscuro
/**
 * IMPORTANTE: Este script también se ejecuta en línea en el HEAD del HTML
 * para evitar el "flash" de tema claro al cargar la página.
 */

// Aplicar tema inmediatamente (sin esperar a DOMContentLoaded)
(function() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
})();

document.addEventListener('DOMContentLoaded', function() {
    // Cargar tema guardado o por defecto OSCURO
    const savedTheme = localStorage.getItem('theme') || 'dark';
    setTheme(savedTheme);

    // Agregar botón de toggle si existe
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
});

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
}

function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);

    // Actualizar texto del botón si existe
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.textContent = theme === 'light' ? 'Modo Oscuro' : 'Modo Claro';
    }
}