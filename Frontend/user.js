(function(){
    // 1. Verificación de Roles para evitar bucles de redirección
    const checkRole = () => {
        const role = localStorage.getItem('userRole');
        const path = window.location.pathname;
        const page = path.split('/').pop(); // Obtener solo el nombre del archivo
        
        // Si es CLIENTE y está en admin, redirigir
        if (role === 'CLIENTE' && page.includes('admin')) {
            window.location.href = 'dashboard.html';
        } 
        // Si es ADMIN y está en dashboard.html (exactamente), redirigir
        else if (role === 'ADMIN' && page === 'dashboard.html') {
            window.location.href = 'admin-dashboard.html';
        }
        // Si es ADMIN y intenta acceder a user-info.html, redirigir a admin-info.html
        else if (role === 'ADMIN' && page === 'user-info.html') {
            window.location.href = 'admin-info.html';
        }
        // Si es CLIENTE y está en admin-info.html, redirigir a dashboard
        else if (role === 'CLIENTE' && page === 'admin-info.html') {
            window.location.href = 'dashboard.html';
        }
    };

    // 2. Orquestador de carga al iniciar la página
    const loadPageData = async () => {
        checkRole();
        await loadUserData();   // Llama a la API y guarda en LocalStorage
        setupEventListeners(); // Activa clics en botones
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', loadPageData);
    } else {
        loadPageData();
    }

    // 3. Peticiones a la API de Spring Boot
    async function loadUserData() {
        try {
            const userId = localStorage.getItem('userId');
            const token = localStorage.getItem('authToken');
            const userRole = localStorage.getItem('userRole');
            if (!userId || !token) return;

            // A. Datos básicos del Usuario
            const userRes = await fetch(`http://localhost:8081/api/v1/usuarios/${userId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (userRes.ok) {
                const userData = await userRes.json();
                localStorage.setItem('userInfo', JSON.stringify(userData));
            }

            // B. Datos de Cuenta y Movimientos (SOLO PARA CLIENTEs, ADMINs no tienen cuentas)
            if (userRole === 'CLIENTE') {
                try {
                    // Ajustado a tu endpoint que filtra por usuario
                    const accRes = await fetch(`http://localhost:8081/api/v1/cuentas?usuario=${userId}`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    
                    if (accRes.ok) {
                        const accounts = await accRes.json();
                        if (accounts.length > 0) {
                            const account = accounts[0];
                            localStorage.setItem('currentAccount', JSON.stringify(account));

                            // Carga paralela de transacciones y transferencias (Notificaciones ELIMINADAS de aquí)
                            const [resT, resF] = await Promise.all([
                                fetch(`http://localhost:8081/api/v1/transacciones?cuenta=${account.id}`, {
                                    headers: { 'Authorization': `Bearer ${token}` }
                                }),
                                fetch(`http://localhost:8081/api/v1/transferencias?cuenta=${account.id}`, {
                                    headers: { 'Authorization': `Bearer ${token}` }
                                })
                            ]);

                            let moves = [];
                            if (resT.ok) moves.push(...(await resT.json()).map(i => ({...i, displayType: 'TRANSACCIÓN'})));
                            if (resF.ok) moves.push(...(await resF.json()).map(i => ({...i, displayType: 'TRANSFERENCIA'})));
                            
                            // Ordenar por fecha y hora descendente
                            moves.sort((a, b) => {
                                const dateB = new Date(`${b.fechaOperacion || b.fecha}T${b.horaOperacion || '00:00:00'}`);
                                const dateA = new Date(`${a.fechaOperacion || a.fecha}T${a.horaOperacion || '00:00:00'}`);
                                return dateB - dateA;
                            });
                            
                            localStorage.setItem('userTransactions', JSON.stringify(moves));
                        }
                    }
                } catch (e) { 
                    console.warn("Este usuario no tiene cuenta bancaria asociada."); 
                }
            }

            // Bloque de Notificaciones ELIMINADO completamente para evitar errores 400

            // Dibujar todo en el HTML
            renderUI();

        } catch (error) {
            console.error("Error crítico en la comunicación con el servidor:", error);
        }
    }

    // 4. Renderizado de la Interfaz (DOM)
    function renderUI() {
        const user = JSON.parse(localStorage.getItem('userInfo') || '{}');
        const account = JSON.parse(localStorage.getItem('currentAccount') || '{}');
        const movements = JSON.parse(localStorage.getItem('userTransactions') || '[]');
        const userRole = localStorage.getItem('userRole');

        // Mapeo de campos para tu perfil y bienvenida
        const fields = {
            'infoName': user.nombreCompleto || '--',
            'infoPhone': user.movil || '--', 
            'infoEmail': user.email || '--',
            'welcome': user.tipoUsuario === 'ADMIN' ? `Panel Admin: ${user.nombreCompleto}` : `Hola, ${user.nombreCompleto}`
        };

        for (let id in fields) {
            const el = document.getElementById(id);
            if (el) el.textContent = fields[id];
        }

        // Mostrar balance (Saldo) - SOLO SI HAY CUENTA (CLIENTEs)
        if (userRole === 'CLIENTE') {
            const balEl = document.getElementById('balance');
            if (balEl) {
                balEl.textContent = (account.balance || 0).toLocaleString('es-ES', {style: 'currency', currency: 'EUR'});
            }
            
            // Mostrar información de cuenta - SOLO PARA CLIENTEs
            const acctNumberEl = document.getElementById('accountNumber');
            if (acctNumberEl && account.numeroCuenta) {
                acctNumberEl.textContent = '****' + account.numeroCuenta.slice(-4);
            }
            
            const infoBalanceEl = document.getElementById('infoBalance');
            if (infoBalanceEl) {
                infoBalanceEl.textContent = (account.balance || 0).toLocaleString('es-ES', {style: 'currency', currency: 'EUR'});
            }
        } else if (userRole === 'ADMIN') {
            // Para ADMINs, ocultamos sección de cuenta
            const accountSection = document.querySelector('.user-card');
            if (accountSection) {
                accountSection.innerHTML = '<p><em>Los administradores no tienen cuentas bancarias asociadas.</em></p>';
            }
        }

        // Navegación dinámica
        const targetDash = user.tipoUsuario === 'ADMIN' ? 'admin-dashboard.html' : 'dashboard.html';
        const dashLink = document.getElementById('nav-dashboard');
        const backBtn = document.querySelector('.back-btn');
        
        if (dashLink) dashLink.href = targetDash;
        if (backBtn) backBtn.href = targetDash;

        // Movement rendering is now exclusively handled by dashboard.js and my-movements.js
        // This prevents duplicate rendering of the same data
    }

    // 5. Configuración de eventos de botones
    function setupEventListeners() {
        const editBtn = document.getElementById('editBtn');
        if (editBtn) {
            editBtn.onclick = () => { window.location.href = 'edit-user.html'; };
        }

        const logoutBtn = document.getElementById('logout');
        if (logoutBtn) {
            logoutBtn.onclick = (e) => {
                e.preventDefault();
                // Guardar tema antes de limpiar
                const theme = localStorage.getItem('theme');
                localStorage.clear();
                // Restaurar tema después de limpiar
                if (theme) {
                    localStorage.setItem('theme', theme);
                }
                window.location.href = 'index.html';
            };
        }
    }
})();