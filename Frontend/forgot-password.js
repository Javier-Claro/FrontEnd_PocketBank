document.getElementById('forgotForm').addEventListener('submit', async function(event) {
    event.preventDefault();

    const email = document.getElementById('email').value;
    const message = document.getElementById('message');

    try {
        const response = await fetch('http://localhost:8081/api/v1/usuarios/forgot-password', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email })
        });

        if (response.ok) {
            message.textContent = 'Revisa tu email para instrucciones.';
        } else {
            const error = await response.json();
            message.textContent = error.message;
        }
    } catch (error) {
        message.textContent = 'Error de conexión.';
    }
});