document.addEventListener('DOMContentLoaded', async () => {
    const token = localStorage.getItem('authToken');
    const userId = localStorage.getItem('userId');
    const userRole = localStorage.getItem('userRole');

    if (!token || userRole !== 'CLIENTE') {
        window.location.href = 'index.html';
        return;
    }

    const listEl = document.getElementById('allMovementsList');
    if (!listEl) return;

    try {
        const res = await fetch(`http://localhost:8081/api/v1/usuarios/${userId}/movimientos`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();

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

        // Ordenar más recientes primero
        allMoves.sort((a, b) => new Date(`${b.fecha}T${b.hora}`) - new Date(`${a.fecha}T${a.hora}`));

        if (allMoves.length === 0) {
            listEl.innerHTML = '<p>No hay movimientos.</p>';
            return;
        }

        listEl.innerHTML = '';
        allMoves.forEach(m => {
            const div = document.createElement('div');
            div.className = 'movement-item';
            div.style = 'display:flex; justify-content:space-between; padding:10px; border-bottom:1px solid #eee;';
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
            listEl.appendChild(div);
        });

    } catch (err) {
        console.error(err);
        listEl.innerHTML = '<p style="color:red;">Error al cargar movimientos.</p>';
    }

    // logout guard
    const logoutBtn = document.getElementById('logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            // Guardar tema antes de limpiar
            const theme = localStorage.getItem('theme');
            localStorage.clear();
            // Restaurar tema después de limpiar
            if (theme) {
                localStorage.setItem('theme', theme);
            }
            window.location.href = 'index.html';
        });
    }
});