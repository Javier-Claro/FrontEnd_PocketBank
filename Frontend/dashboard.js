document.addEventListener('DOMContentLoaded', async function() {
    // 1. Verificación de Seguridad y Sesión
    const token = localStorage.getItem('authToken');
    const userId = localStorage.getItem('userId');
    const userRole = localStorage.getItem('userRole');

    if (!token || userRole !== 'CLIENTE') {
        window.location.href = 'index.html';
        return;
    }

    // 2. Elementos del DOM basados en tu HTML real
    const movementsList = document.getElementById('movements'); // En tu HTML es 'movements'
    const welcomeText = document.getElementById('welcome');     // En tu HTML es 'welcome'
    const balanceDisplay = document.getElementById('balance');  // En tu HTML es 'balance'
    const maskedAccountDisplay = document.getElementById('maskedAccount'); // Masked account number

    // 3. Carga de datos
    const initDashboard = async () => {
        try {
            // A. Datos del Usuario
            const userRes = await fetch(`http://localhost:8081/api/v1/usuarios/${userId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const userData = await userRes.json();
            
            if (welcomeText) welcomeText.textContent = `Bienvenido, ${userData.nombreCompleto}`;
            if (balanceDisplay && userData.cuentas && userData.cuentas.length > 0) {
                balanceDisplay.textContent = userData.cuentas[0].balance.toLocaleString('es-ES', {style: 'currency', currency: 'EUR'});
                // Store account info for masked display
                localStorage.setItem('userAccount', JSON.stringify(userData.cuentas[0]));
                // Display masked account number (last 4 digits)
                const accountNum = userData.cuentas[0].numeroCuenta || '';
                const masked = accountNum.length > 4 ? `****${accountNum.slice(-4)}` : `****${accountNum}`;
                if (maskedAccountDisplay) maskedAccountDisplay.textContent = masked;
            }

            // B. Movimientos Filtrados (Endpoint de tu Backend)
            const moveRes = await fetch(`http://localhost:8081/api/v1/usuarios/${userId}/movimientos`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const movementsData = await moveRes.json();

            processAndDisplayMovements(movementsData);

        } catch (error) {
            console.error('Error:', error);
            if (movementsList) movementsList.innerHTML = '<p style="color:red;">Error al cargar tus movimientos.</p>';
        }
    };

    function processAndDisplayMovements(data) {
        let allMoves = [];

        if (data.transacciones) {
            data.transacciones.forEach(t => {
                // Use tipoMovimiento to determine if it's an outflow (retiro) or inflow (ingreso)
                const esSalida = (t.tipoMovimiento || '').toLowerCase() === 'retiro';
                const cantidadConSigno = esSalida ? -Math.abs(t.cantidad) : Math.abs(t.cantidad);

                // Determine display type based on tipoMovimiento
                const tipoDisplay = esSalida ? 'RETIRO' : 'INGRESO';

                allMoves.push({
                    tipo: tipoDisplay,
                    cantidad: cantidadConSigno,
                    fecha: t.fechaOperacion,
                    hora: t.horaOperacion,
                    detalle: 'Operación Bancaria',
                    esSalida: cantidadConSigno < 0
                });
            });
        }

        if (data.transferencias) {
            data.transferencias.forEach(tr => {
                // Use tipoMovimiento directly: "retiro" or "ingreso"
                const esSalida = (tr.tipoMovimiento || '').toLowerCase() === 'retiro';
                const cantidadConSigno = esSalida ? -Math.abs(tr.cantidad) : Math.abs(tr.cantidad);
                
                // Get account number from the new simplified structure
                const cuentaNumero = tr.cuentaNumero ?? 'Cuenta';
                const concepto = tr.concepto ?? 'Transferencia';

                // Determine display type: RETIRO TRANSFERENCIA or INGRESO TRANSFERENCIA
                const tipoTransferencia = esSalida ? 'RETIRO TRANSFERENCIA' : 'INGRESO TRANSFERENCIA';

                allMoves.push({
                    tipo: tipoTransferencia,
                    cantidad: cantidadConSigno,
                    fecha: tr.fechaOperacion,
                    hora: tr.horaOperacion,
                    detalle: `${concepto} (${cuentaNumero})`,
                    esSalida: cantidadConSigno < 0
                });
            });
        }

        // Ordenar: Más reciente primero
        allMoves.sort((a, b) => new Date(`${b.fecha}T${b.hora}`) - new Date(`${a.fecha}T${a.hora}`));

        // 4. Renderizar (Máximo 3)
        if (!movementsList) return;
        movementsList.innerHTML = '';
        
        const visualLimit = allMoves.slice(0, 3);

        if (visualLimit.length === 0) {
            movementsList.innerHTML = '<p>No hay movimientos recientes.</p>';
            return;
        }

        visualLimit.forEach(m => {
            const div = document.createElement('div');
            div.className = 'movement-item';
            div.style = "display:flex; justify-content:space-between; padding:10px; border-bottom:1px solid #eee;";
            div.innerHTML = `
                <div>
                    <strong>${m.tipo}</strong><br>
                    <small>${m.detalle}</small><br>
                    <span style="font-size:0.8em; color:gray;">${m.fecha} ${m.hora}</span>
                </div>
                <div style="font-weight:bold; color: ${m.esSalida ? '#e74c3c' : '#2ecc71'}">
                    ${m.esSalida ? '-' : '+'}${Math.abs(m.cantidad).toLocaleString('es-ES', {style: 'currency', currency: 'EUR'})}
                </div>
            `;
            movementsList.appendChild(div);
        });
    }

    initDashboard();
});

// 5. Logout (Tu lógica original con limpieza de LocalStorage)
const logoutBtn = document.getElementById('logout');
if (logoutBtn) {
    logoutBtn.addEventListener('click', function(event) {
        event.preventDefault();
        localStorage.removeItem('authToken');
        localStorage.removeItem('userId');
        localStorage.removeItem('userRole');
        localStorage.removeItem('mockUser');
        localStorage.removeItem('rememberedLogin');
        window.location.href = 'index.html';
    });
}

// View all movements button
const viewAllBtn = document.getElementById('viewAllMovementsBtn');
if (viewAllBtn) {
    viewAllBtn.addEventListener('click', () => {
        window.location.href = 'my-movements.html';
    });
}