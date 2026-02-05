document.addEventListener('DOMContentLoaded', async function() {
    const role = localStorage.getItem('userRole');
    const token = localStorage.getItem('authToken');

    if (role !== 'ADMIN') {
        window.location.href = 'dashboard.html';
        return;
    }

    let allOperations = []; 

    const initPage = async () => {
        try {
            const userRes = await fetch('http://localhost:8081/api/v1/usuarios', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const users = await userRes.json();
            const userMap = {};
            users.forEach(u => userMap[u.id] = u.nombreCompleto);

            const [transResponse, transferResponse] = await Promise.all([
                fetch('http://localhost:8081/api/v1/transacciones', {
                    headers: { 'Authorization': `Bearer ${token}` }
                }),
                fetch('http://localhost:8081/api/v1/transferencias', {
                    headers: { 'Authorization': `Bearer ${token}` }
                })
            ]);

            allOperations = [];

            if (transResponse.ok) {
                const transactions = await transResponse.json();
                transactions.forEach(t => {
                    // Use tipoMovimiento (retiro/ingreso)
                    const esSalida = (t.tipoMovimiento || '').toLowerCase() === 'retiro';
                    const cantidadConSigno = esSalida ? -Math.abs(t.cantidad) : Math.abs(t.cantidad);
                    
                    allOperations.push({
                        ...t,
                        tipoOrigen: 'TRANSACCION',
                        displayType: esSalida ? 'RETIRO' : 'INGRESO',
                        userName: t.userName || userMap[t.usuarioId] || 'Usuario ' + t.usuarioId,
                        monto: cantidadConSigno
                    });
                });
            }

            if (transferResponse.ok) {
                const transfers = await transferResponse.json();
                transfers.forEach(tr => {
                    // Use tipoMovimiento (retiro/ingreso)
                    const esSalida = (tr.tipoMovimiento || '').toLowerCase() === 'retiro';
                    const cantidadConSigno = esSalida ? -Math.abs(tr.cantidad) : Math.abs(tr.cantidad);
                    
                    allOperations.push({
                        ...tr,
                        tipoOrigen: 'TRANSFERENCIA',
                        displayType: esSalida ? 'RETIRO TRANSFERENCIA' : 'INGRESO TRANSFERENCIA',
                        userName: userMap[tr.usuarioId] || 'Usuario ' + tr.usuarioId,
                        monto: cantidadConSigno,
                        infoExtra: `Cuenta: ${tr.cuentaNumero} - ${tr.concepto}`
                    });
                });
            }

            // Ordenar globalmente por fecha antes de mostrar
            allOperations.sort((a, b) => {
                const dateB = new Date(`${b.fechaOperacion}T${b.horaOperacion}`);
                const dateA = new Date(`${a.fechaOperacion}T${a.horaOperacion}`);
                return dateB - dateA;
            });

            displayOperations(allOperations);

        } catch (error) {
            console.error('Error:', error);
            showError('Error al conectar con el servidor.', 'Error de Conexión');
        }
    };

    function displayOperations(operations) {
        const list = document.getElementById('operationsList');
        list.innerHTML = '';

        // REQUERIMIENTO: Solo las últimas 8 en la vista
        const visualLimit = operations.slice(0, 8);

        if (visualLimit.length === 0) {
            list.innerHTML = '<p style="text-align:center; padding:20px;">No se encontraron movimientos.</p>';
            return;
        }

        visualLimit.forEach(op => {
            const isNegative = op.monto < 0;
            const div = document.createElement('div');
            div.className = 'operation-item';
            div.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:center; padding:12px; border-bottom:1px solid #eee;">
                    <div>
                        <span style="font-size:0.7em; padding:2px 5px; border-radius:3px; font-weight:bold; color:var(--primary-blue);">${op.displayType}</span>
                        <h4 style="margin:4px 0;">${op.userName}</h4>
                        <small style="color:#666;">${op.infoExtra || 'Operación bancaria'}</small>
                    </div>
                    <div style="text-align:right;">
                        <div style="font-weight:bold; color:${isNegative ? '#dc3545' : '#198754'}">
                            ${isNegative ? '-' : '+'}${Math.abs(op.monto).toLocaleString('es-ES', {style: 'currency', currency: 'EUR'})}
                        </div>
                        <small style="color:#999;">${op.fechaOperacion} ${op.horaOperacion}</small>
                    </div>
                </div>
            `;
            list.appendChild(div);
        });
    }

    // Filtros (buscan en toda la lista, pero muestran solo 8 resultados)
    document.getElementById('applyFilters').addEventListener('click', () => {
        const typeFilter = document.getElementById('filterType').value;
        const searchFilter = document.getElementById('filterSearch').value.toLowerCase();

        const filtered = allOperations.filter(op => {
            const matchesType = !typeFilter || op.tipoOrigen === typeFilter;
            const matchesSearch = !searchFilter || 
                                 op.userName.toLowerCase().includes(searchFilter) || 
                                 (op.infoExtra && op.infoExtra.toLowerCase().includes(searchFilter));
            return matchesType && matchesSearch;
        });
        displayOperations(filtered);
    });

    document.getElementById('downloadPdf').addEventListener('click', async () => {
        // El PDF se genera en el Backend, por lo que el cambio debe ser en Java
        const response = await fetch('http://localhost:8081/api/v1/usuarios/operations/pdf', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'reporte_completo_operaciones.pdf';
            a.click();
        }
    });

    initPage();
});