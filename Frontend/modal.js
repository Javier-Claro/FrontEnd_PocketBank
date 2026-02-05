/**
 * Sistema de pop-ups personalizado para reemplazar alert(), confirm() y información
 * Proporciona una interfaz profesional y segura para mostrar mensajes
 */

// Crear la estructura del modal si no existe
function initializeModal() {
    if (document.getElementById('customModal')) return; // Ya existe

    const modalHTML = `
        <div id="customModal" class="modal-overlay" style="display: none;">
            <div class="modal-container">
                <div class="modal-header">
                    <h3 id="modalTitle">Mensaje</h3>
                    <button class="modal-close" aria-label="Cerrar">&times;</button>
                </div>
                <div class="modal-body">
                    <p id="modalMessage">Mensaje de prueba</p>
                </div>
                <div class="modal-footer">
                    <button id="modalConfirmBtn" class="btn-primary">Aceptar</button>
                    <button id="modalCancelBtn" class="btn-secondary" style="display: none;">Cancelar</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Event listeners
    const modal = document.getElementById('customModal');
    const closeBtn = document.querySelector('.modal-close');
    const confirmBtn = document.getElementById('modalConfirmBtn');
    const cancelBtn = document.getElementById('modalCancelBtn');

    closeBtn.addEventListener('click', closeModal);
    confirmBtn.addEventListener('click', () => closeModal(true));
    cancelBtn.addEventListener('click', () => closeModal(false));

    // Cerrar con ESC
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.style.display !== 'none') {
            closeModal(false);
        }
    });
}

// Variable global para manejar callbacks
let modalCallback = null;
let autoCloseTimer = null;

/**
 * Función auxiliar para cerrar modal con auto-cierre opcional
 * @param {number} duration - Tiempo en ms para auto-cerrar (0 = sin auto-cierre)
 */
function setAutoClose(duration = 0) {
    if (autoCloseTimer) clearTimeout(autoCloseTimer);
    
    if (duration > 0) {
        autoCloseTimer = setTimeout(() => {
            closeModal(true);
            autoCloseTimer = null;
        }, duration);
    }
}

/**
 * Mostrar mensaje de información (solo botón Aceptar)
 * @param {string} message - Mensaje a mostrar
 * @param {string} title - Título del modal (opcional)
 * @param {function} callback - Función a ejecutar al hacer clic en Aceptar (opcional)
 * @param {number} autoCloseDuration - Tiempo en ms para auto-cerrar (0 = sin auto-cierre)
 */
function showMessage(message, title = 'Información', callback = null, autoCloseDuration = 0) {
    initializeModal();
    
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalMessage').textContent = message;
    
    const confirmBtn = document.getElementById('modalConfirmBtn');
    const cancelBtn = document.getElementById('modalCancelBtn');
    
    confirmBtn.textContent = 'Aceptar';
    confirmBtn.style.display = 'block';
    cancelBtn.style.display = 'none';
    
    modalCallback = callback;
    document.getElementById('customModal').style.display = 'flex';
    
    setAutoClose(autoCloseDuration);
}

/**
 * Mostrar error (modal rojo)
 * @param {string} message - Mensaje de error
 * @param {string} title - Título del modal (opcional)
 * @param {function} callback - Función a ejecutar al hacer clic en Aceptar (opcional)
 * @param {number} autoCloseDuration - Tiempo en ms para auto-cerrar (0 = sin auto-cierre)
 */
function showError(message, title = 'Error', callback = null, autoCloseDuration = 0) {
    initializeModal();
    
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalMessage').textContent = message;
    
    const modal = document.getElementById('customModal');
    const confirmBtn = document.getElementById('modalConfirmBtn');
    const cancelBtn = document.getElementById('modalCancelBtn');
    
    // Agregar clase de error
    modal.classList.add('modal-error');
    
    confirmBtn.textContent = 'Aceptar';
    confirmBtn.style.display = 'block';
    cancelBtn.style.display = 'none';
    confirmBtn.classList.add('btn-danger');
    
    modalCallback = callback;
    modal.style.display = 'flex';
    
    // Remover clase de error cuando se cierre
    const cleanup = () => modal.classList.remove('modal-error');
    modalCallback = (() => {
        cleanup();
        if (callback) callback();
    });
    
    setAutoClose(autoCloseDuration);
}

/**
 * Mostrar éxito (modal verde)
 * @param {string} message - Mensaje de éxito
 * @param {string} title - Título del modal (opcional)
 * @param {function} callback - Función a ejecutar al hacer clic en Aceptar (opcional)
 * @param {number} autoCloseDuration - Tiempo en ms para auto-cerrar (0 = sin auto-cierre)
 */
function showSuccess(message, title = 'Éxito', callback = null, autoCloseDuration = 0) {
    initializeModal();
    
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalMessage').textContent = message;
    
    const modal = document.getElementById('customModal');
    const confirmBtn = document.getElementById('modalConfirmBtn');
    const cancelBtn = document.getElementById('modalCancelBtn');
    
    // Agregar clase de éxito
    modal.classList.add('modal-success');
    
    confirmBtn.textContent = 'Aceptar';
    confirmBtn.style.display = 'block';
    cancelBtn.style.display = 'none';
    confirmBtn.classList.add('btn-success');
    
    modalCallback = callback;
    modal.style.display = 'flex';
    
    // Remover clase de éxito cuando se cierre
    const cleanup = () => modal.classList.remove('modal-success');
    modalCallback = (() => {
        cleanup();
        if (callback) callback();
    });
    
    setAutoClose(autoCloseDuration);
}

/**
 * Mostrar confirmación (dos botones: Aceptar y Cancelar)
 * @param {string} message - Mensaje de confirmación
 * @param {string} title - Título del modal (opcional)
 * @param {function} onConfirm - Función a ejecutar si se hace clic en Aceptar
 * @param {function} onCancel - Función a ejecutar si se hace clic en Cancelar (opcional)
 */
function showConfirm(message, title = 'Confirmación', onConfirm = null, onCancel = null) {
    initializeModal();
    
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalMessage').textContent = message;
    
    const modal = document.getElementById('customModal');
    const confirmBtn = document.getElementById('modalConfirmBtn');
    const cancelBtn = document.getElementById('modalCancelBtn');
    
    modal.classList.remove('modal-error', 'modal-success');
    
    confirmBtn.textContent = 'Aceptar';
    confirmBtn.classList.remove('btn-danger', 'btn-success');
    cancelBtn.textContent = 'Cancelar';
    cancelBtn.style.display = 'inline-block';
    
    confirmBtn.style.display = 'inline-block';
    
    // Guardar callbacks
    modalCallback = { confirm: onConfirm, cancel: onCancel };
    
    modal.style.display = 'flex';
}

/**
 * Cerrar el modal
 * @param {boolean} isConfirmed - Si fue confirmado (para distinguish entre aceptar y cancelar)
 */
function closeModal(isConfirmed = null) {
    const modal = document.getElementById('customModal');
    
    if (!modal) return;
    
    // Ejecutar callback si existe
    if (modalCallback) {
        if (typeof modalCallback === 'function') {
            modalCallback();
        } else if (typeof modalCallback === 'object' && modalCallback !== null) {
            if (isConfirmed === true && modalCallback.confirm) {
                modalCallback.confirm();
            } else if (isConfirmed === false && modalCallback.cancel) {
                modalCallback.cancel();
            }
        }
    }
    
    modal.style.display = 'none';
    modalCallback = null;
    modal.classList.remove('modal-error', 'modal-success');
}

// Inicializar modal cuando el documento esté listo
document.addEventListener('DOMContentLoaded', initializeModal);
