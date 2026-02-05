document.addEventListener('DOMContentLoaded', function() {
    const transactionData = JSON.parse(localStorage.getItem('transactionData'));
    const detailsDiv = document.getElementById('transactionDetails');
    const confirmBtn = document.getElementById('confirmBtn');

    if (!transactionData) {
        window.location.href = 'transacciones.html';
        return;
    }

    const typeText = transactionData.type === 'deposit' ? 'Ingreso' : 'Retiro';
    detailsDiv.innerHTML = `
        <p><strong>Tipo:</strong> ${typeText}</p>
        <p><strong>Cantidad:</strong> €${transactionData.amount.toFixed(2)}</p>
    `;

    confirmBtn.addEventListener('click', async function() {
        try {
            const currentAccount = JSON.parse(localStorage.getItem('currentAccount'));
            const now = new Date();
            const fecha = now.toISOString().split('T')[0]; // YYYY-MM-DD
            const hora = now.toTimeString().split(' ')[0]; // HH:MM:SS

            const dataToSend = {
                cuenta: { id: currentAccount.id },
                tipoTransaccion: transactionData.type === 'deposit' ? 'INGRESO' : 'RETIRO',
                cantidad: transactionData.amount,
                fechaOperacion: fecha,
                horaOperacion: hora
            };
            const response = await fetch('http://localhost:8081/api/v1/transacciones', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`
                },
                body: JSON.stringify(dataToSend)
            });
            if (response.ok) {
                localStorage.removeItem('transactionData');
                // Actualizar balance local
                currentAccount.balance += transactionData.type === 'deposit' ? transactionData.amount : -transactionData.amount;
                localStorage.setItem('currentAccount', JSON.stringify(currentAccount));
                window.location.href = 'success-transaction.html';
            } else {
                const errorData = await response.json();
                showError(errorData.message || 'Error al realizar la transacción. Intenta de nuevo.', 'Error en Transacción');
            }
        } catch (error) {
            console.error('Error:', error);
            showError('Error en la conexión. Verifica tu conexión a internet.', 'Error de Conexión');
        }
    });
});