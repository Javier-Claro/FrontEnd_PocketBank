document.addEventListener('DOMContentLoaded', async function() {
    const role = localStorage.getItem('userRole');
    if (role !== 'CLIENTE') {
        window.location.href = 'admin-dashboard.html';
    }

    await loadUserAccount();

    const transferForm = document.getElementById('transferForm');
    const errorMessage = document.getElementById('errorMessage');

    transferForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        const phone = document.getElementById('phone').value;
        const confirmPhone = document.getElementById('confirmPhone').value;
        const amount = parseFloat(document.getElementById('amount').value);

        if (phone !== confirmPhone) {
            errorMessage.textContent = 'Los números de teléfono no coinciden.';
            return;
        }

        try {
            // Verificar usuario
            const response = await fetch(`http://localhost:8081/api/v1/usuarios?movil=${phone}`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`
                }
            });
            if (!response.ok) {
                errorMessage.textContent = 'Error al verificar el usuario.';
                return;
            }
            const users = await response.json();
            const user = users.length > 0 ? users[0] : null;
            if (!user || user.tipoUsuario !== 'CLIENTE') {
                errorMessage.textContent = 'El usuario con dicho número no existe o no es un cliente.';
                return;
            }

            // Verificar saldo
            const currentAccount = JSON.parse(localStorage.getItem('currentAccount'));
            if (amount > currentAccount.balance) {
                errorMessage.textContent = 'No tienes suficiente saldo para esta transferencia.';
                return;
            }

            // Guardar datos para confirmación
            localStorage.setItem('transferData', JSON.stringify({
                recipient: user.nombreCompleto,
                recipientUserId: user.id,
                phone: phone,
                amount: amount
            }));

            // Redirigir a confirmación
            window.location.href = 'confirm-transfer.html';
        } catch (error) {
            errorMessage.textContent = 'Error en la solicitud.';
        }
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