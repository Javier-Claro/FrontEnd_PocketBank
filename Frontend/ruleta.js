(function() {
    // ===== CONFETTI FUNCTION =====
    function createConfetti() {
        const confettiCanvas = document.getElementById('confettiCanvas');
        const confettiCtx = confettiCanvas.getContext('2d');
        
        confettiCanvas.width = window.innerWidth;
        confettiCanvas.height = window.innerHeight;
        
        const confetti = [];
        const confettiCount = 100;
        
        // Create confetti particles
        for (let i = 0; i < confettiCount; i++) {
            confetti.push({
                x: Math.random() * confettiCanvas.width,
                y: Math.random() * confettiCanvas.height - confettiCanvas.height,
                size: Math.random() * 4 + 2,
                speedX: (Math.random() - 0.5) * 8,
                speedY: Math.random() * 5 + 5,
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 0.2,
                color: ['#2ecc71', '#e74c3c', '#3498db', '#f1c40f', '#9b59b6', '#e67e22'][Math.floor(Math.random() * 6)],
                opacity: 1
            });
        }
        
        function drawConfetti() {
            confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
            
            confetti.forEach((particle, index) => {
                particle.x += particle.speedX;
                particle.y += particle.speedY;
                particle.rotation += particle.rotationSpeed;
                particle.speedY += 0.1; // gravity
                particle.opacity -= 0.008;
                
                confettiCtx.save();
                confettiCtx.globalAlpha = particle.opacity;
                confettiCtx.translate(particle.x, particle.y);
                confettiCtx.rotate(particle.rotation);
                confettiCtx.fillStyle = particle.color;
                confettiCtx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);
                confettiCtx.restore();
                
                if (particle.opacity <= 0) {
                    confetti.splice(index, 1);
                }
            });
            
            if (confetti.length > 0) {
                requestAnimationFrame(drawConfetti);
            } else {
                confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
            }
        }
        
        drawConfetti();
    }

    const canvas = document.getElementById('wheelCanvas');
    const ctx = canvas.getContext('2d');
    const spinBtn = document.getElementById('spinBtn');
    const prizeMsg = document.getElementById('prizeMsg');

    // Premios balanceados: mayoría pequeños, algunos decentes, y 2 altos para incentivar
    const premios = ["2€", "8€", "4€", "50€", "6€", "5€", "10€", "100€", "3€", "7€"];
    const numSlices = premios.length;
    const sliceAngle = (2 * Math.PI) / numSlices;

    // --- NUEVA VARIABLE PARA CONTROLAR LA ROTACIÓN TOTAL ACUMULADA ---
    let totalRotationDegrees = 0;

    function getThemeColors() {
        const style = getComputedStyle(document.documentElement);
        return {
            primary: style.getPropertyValue('--primary-blue').trim(),
            softGreen: style.getPropertyValue('--soft-green').trim(),
            accentBlue: style.getPropertyValue('--accent-blue').trim(),
            cardBg: style.getPropertyValue('--card-bg').trim()
        };
    }

    function drawWheel() {
        const colors = getThemeColors();
        const palette = [colors.primary, colors.softGreen, colors.accentBlue, colors.primary, colors.softGreen, "#f1c40f", colors.accentBlue, "#e67e22", colors.primary, colors.softGreen];
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        premios.forEach((premio, i) => {
            const angle = i * sliceAngle;
            ctx.beginPath();
            ctx.fillStyle = palette[i];
            ctx.moveTo(150, 150);
            ctx.arc(150, 150, 150, angle, angle + sliceAngle);
            ctx.fill();
            ctx.strokeStyle = colors.cardBg;
            ctx.lineWidth = 2;
            ctx.stroke();

            ctx.save();
            ctx.translate(150, 150);
            ctx.rotate(angle + sliceAngle / 2);
            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 15px Poppins";
            ctx.textAlign = "right";
            ctx.fillText(premio, 130, 8);
            ctx.restore();
        });
    }

    drawWheel();

    const themeObserver = new MutationObserver(() => drawWheel());
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    let isSpinning = false;

    spinBtn.addEventListener('click', async () => {
        if (isSpinning) return;

        const account = JSON.parse(localStorage.getItem('currentAccount') || '{}');
        const token = localStorage.getItem('authToken');

        prizeMsg.textContent = "¡Mucha suerte!";
        prizeMsg.style.color = "var(--text-light)";

        try {
            const response = await fetch('http://localhost:8081/api/v1/casino/girar', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ cuentaId: account.id })
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.message || "Error al girar");

            isSpinning = true;
            spinBtn.disabled = true;

            const prizeIndex = data.indice; 
            const valorPremio = data.valor;

            // --- LÓGICA DE GIRO INFINITO Y CONSTANTE ---
            
            // 1. Calculamos cuánto le falta a la rotación actual para completar la vuelta y quedar en 0
            const currentRotationMod = totalRotationDegrees % 360;
            const degreesToReset = 360 - currentRotationMod;

            // 2. Definimos cuántas vueltas mínimas queremos (ej. 5 vueltas = 1800 grados)
            const minimumSpins = 1800; 

            // 3. Calculamos la posición del premio (compensando que el puntero está arriba a 270°)
            const degreesPerSlice = 360 / numSlices;
            const targetDegree = 270 - (prizeIndex * degreesPerSlice) - (degreesPerSlice / 2);

            // 4. Sumamos todo a la rotación total. 
            // Esto asegura que siempre sume grados, por lo que siempre girará en sentido horario.
            totalRotationDegrees += degreesToReset + minimumSpins + targetDegree;

            // Aplicamos la rotación con una transición fluida
            canvas.style.transition = "transform 4s cubic-bezier(0.15, 0, 0.15, 1)";
            canvas.style.transform = `rotate(${totalRotationDegrees}deg)`;

            setTimeout(() => {
                isSpinning = false;
                spinBtn.disabled = false;
                prizeMsg.textContent = `¡Resultado: ${valorPremio} €!`;
                prizeMsg.style.color = valorPremio >= 50 ? "var(--success-color)" : "var(--delete-bg)";
                
                // Trigger confetti animation if prize >= 50
                if (valorPremio >= 50) {
                    createConfetti();
                }
            }, 4000);

        } catch (error) {
            prizeMsg.textContent = error.message;
            prizeMsg.style.color = "var(--delete-bg)";
        }
    });
})();