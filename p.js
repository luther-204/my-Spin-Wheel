window.onload = function() {
    let audioCtx;
    const canvas = document.getElementById('wheelCanvas');
    const ctx = canvas.getContext('2d');
    const spinBtn = document.getElementById('spinBtn');
    const addBtn = document.getElementById('addOptionBtn');
    const input = document.getElementById('optionInput');
    const optionsListDisplay = document.getElementById('optionsList');
    const resultText = document.getElementById('resultText');
    const resetBtn = document.getElementById('resetBtn');

    let options = JSON.parse(localStorage.getItem('wheelOptions')) || ["กินข้าว", "นอน"];
    const colors = ["#89b4fa", "#f5c2e7", "#a6e3a1", "#fab387", "#94e2d5", "#cba6f7"];
    let startAngle = 0;
    let isSpinning = false;

    // ฟังก์ชันสร้างเสียงติ๊ก
    function playTick() {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.frequency.setValueAtTime(600, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(); osc.stop(audioCtx.currentTime + 0.1);
    }

    function saveAndDraw() {
        localStorage.setItem('wheelOptions', JSON.stringify(options));
        updateOptionsList();
        drawWheel();
    }

    function updateOptionsList() {
        optionsListDisplay.innerHTML = "";
        options.forEach((opt, index) => {
            const item = document.createElement('div');
            item.className = 'option-item';
            // ตรวจสอบว่าใช้ชื่อฟังก์ชัน deleteOption ให้เหมือนกัน
            item.innerHTML = `${opt} <button class="delete-btn" onclick="deleteOption(${index})">×</button>`;
            optionsListDisplay.appendChild(item);
        });
    }

    // ต้องใช้ชื่อนี้ให้ตรงกับใน innerHTML
    window.deleteOption = function(index) {
        options.splice(index, 1);
        saveAndDraw();
    };

    function drawWheel() {
        if (options.length === 0) { ctx.clearRect(0,0,400,400); return; }
        const arc = Math.PI / (options.length / 2);
        ctx.clearRect(0, 0, 400, 400);
        options.forEach((text, i) => {
            const angle = startAngle + i * arc;
            ctx.fillStyle = colors[i % colors.length];
            ctx.beginPath(); ctx.moveTo(200, 200);
            ctx.arc(200, 200, 190, angle, angle + arc, false);
            ctx.lineTo(200, 200); ctx.fill(); ctx.stroke();
            ctx.save();
            ctx.fillStyle = "#11111b";
            ctx.font = "bold 16px Kanit";
            ctx.translate(200 + Math.cos(angle + arc/2) * 120, 200 + Math.sin(angle + arc/2) * 120);
            ctx.rotate(angle + arc/2 + Math.PI/2);
            ctx.fillText(text, -ctx.measureText(text).width/2, 0);
            ctx.restore();
        });
    }

    addBtn.onclick = () => {
        if (input.value.trim()) {
            options.push(input.value.trim());
            input.value = "";
            saveAndDraw();
        }
    };

    input.onkeypress = (e) => { if(e.key === "Enter") addBtn.onclick(); };
    resetBtn.onclick = () => { if(confirm("ล้างทั้งหมด?")) { options = []; saveAndDraw(); } };

    spinBtn.onclick = () => {
        if (isSpinning || options.length < 2) return;
        isSpinning = true;
        let speed = Math.random() * 20 + 25;
        let totalRotation = Math.random() * 3000 + 4000;
        let currentRotation = 0;
        let lastSectorIndex = -1;

        function animate() {
            currentRotation += 30;
            if (currentRotation >= totalRotation) {
                isSpinning = false;
                const arc = Math.PI / (options.length / 2);
                const degrees = (startAngle * 180 / Math.PI) + 90;
                const index = Math.floor((360 - (degrees % 360)) / (arc * 180 / Math.PI));
                resultText.innerText = "🏆 ผลลัพธ์: " + options[(index + options.length) % options.length];
                return;
            }
            startAngle += (speed * (1 - (currentRotation / totalRotation)) * Math.PI / 180);
            
            // เสียงติ๊กขณะหมุน
            const arcSize = (2 * Math.PI) / options.length;
            const currentSector = Math.floor(startAngle / arcSize);
            if (currentSector !== lastSectorIndex) {
                playTick();
                lastSectorIndex = currentSector;
            }

            drawWheel();
            requestAnimationFrame(animate);
        }
        animate();
    };

    saveAndDraw();
};