document.addEventListener('DOMContentLoaded', function() {
    const transferData = JSON.parse(localStorage.getItem('transferData'));
    const detailsDiv = document.getElementById('transferDetails');
    const confirmBtn = document.getElementById('confirmBtn');

    if (!transferData) {
        window.location.href = 'transferencias.html';
        return;
    }

    detailsDiv.innerHTML = `
        <p><strong>Destinatario:</strong> ${transferData.recipient}</p>
        <p><strong>Teléfono:</strong> ${transferData.phone}</p>
        <p><strong>Cantidad:</strong> €${transferData.amount.toFixed(2)}</p>
    `;

    confirmBtn.addEventListener('click', async function() {
        try {
            const currentAccount = JSON.parse(localStorage.getItem('currentAccount'));
            const now = new Date();
            const fecha = now.toISOString().split('T')[0];
            const hora = now.toTimeString().split(' ')[0];

            // Obtener cuenta del beneficiario
            const recipientResponse = await fetch(`http://localhost:8081/api/v1/cuentas?usuario=${transferData.recipientUserId}`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`
                }
            });
            if (!recipientResponse.ok) {
                showError('Error al obtener cuenta del destinatario.', 'Error');
                return;
            }
            const recipientAccounts = await recipientResponse.json();
            if (recipientAccounts.length === 0) {
                showError('El destinatario no tiene cuenta.', 'Error');
                return;
            }
            const recipientAccount = recipientAccounts[0];

            const dataToSend = {
                cuentaBenefactor: { id: currentAccount.id },
                cuentaBeneficiaria: { id: recipientAccount.id },
                fechaOperacion: fecha,
                horaOperacion: hora,
                cantidad: transferData.amount,
                concepto: 'Transferencia a ' + transferData.recipient
            };
            const response = await fetch('http://localhost:8081/api/v1/transferencias', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`
                },
                body: JSON.stringify(dataToSend)
            });
            if (response.ok) {
                localStorage.removeItem('transferData');
                // Actualizar balance local
                currentAccount.balance -= transferData.amount;
                localStorage.setItem('currentAccount', JSON.stringify(currentAccount));
                window.location.href = 'success-transfer.html';
            } else {
                const errorData = await response.json();
                showError(errorData.message || 'Error al realizar la transferencia.', 'Error');
            }
        } catch (error) {
            console.error('Error:', error);
            showError('Error en la solicitud. Intenta de nuevo.', 'Error');
        }
    });
});