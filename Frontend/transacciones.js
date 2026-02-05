document.addEventListener('DOMContentLoaded', async function() {
    const role = localStorage.getItem('userRole');
    if (role !== 'CLIENTE') {
        window.location.href = 'admin-dashboard.html';
    }

    await loadUserAccount();

    const transactionForm = document.getElementById('transactionForm');
    const errorMessage = document.getElementById('errorMessage');

    transactionForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const type = document.getElementById('type').value;
        const amount = parseFloat(document.getElementById('amount').value);

        const currentAccount = JSON.parse(localStorage.getItem('currentAccount'));
        if (type === 'withdraw' && amount > currentAccount.balance) {
            errorMessage.textContent = 'No tienes suficiente saldo para esta transacción.';
            return;
        }

        // Guardar datos para confirmación
        localStorage.setItem('transactionData', JSON.stringify({
            type: type,
            amount: amount
        }));

        // Redirigir a confirmación
        window.location.href = 'confirm-transaction.html';
    });
});

async function loadUserAccount() {
    try {
        const userId = localStorage.getItem('userId');
        const response = await fetch(`http://localhost:8081/api/v1/cuentas?usuario=${userId}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            }
        });

        if (response.ok) {
            const accounts = await response.json();
            if (accounts.length > 0) {
                localStorage.setItem('currentAccount', JSON.stringify(accounts[0]));
            }
        } else {
            showError('Error al cargar cuenta.', 'Error de Carga');
        }
    } catch (error) {
        console.error('Error:', error);
        showError('Error de conexión.', 'Error de Conexión');
    }
}