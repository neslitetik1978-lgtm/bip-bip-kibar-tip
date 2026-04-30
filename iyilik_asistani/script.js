const canvas = document.getElementById('simulationCanvas');
const ctx = canvas.getContext('2d');

// UI Elements
const scoreElement = document.getElementById('score-value');
const taskModal = document.getElementById('task-modal');
const taskText = document.getElementById('task-text');
const btnComplete = document.getElementById('btn-complete');
const btnClose = document.getElementById('btn-close');
const celebrationModal = document.getElementById('celebration-modal');
const btnContinue = document.getElementById('btn-continue');

// Simulation State
let score = 0;
let time = 0;
let windowWidth = window.innerWidth;
let windowHeight = window.innerHeight;
let isTaskActive = false;
let currentTaskIndex = -1;

// Resize canvas
function resizeCanvas() {
    windowWidth = window.innerWidth;
    windowHeight = window.innerHeight;
    canvas.width = windowWidth;
    canvas.height = windowHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Task List from User
const tasks = [
    "Bir arkadaşına 'Teşekkür ederim' de.",
    "Yalnız görünen bir arkadaşına oyun teklif et.",
    "Bir arkadaşını dinlerken sözünü kesme.",
    "Kavga eden iki arkadaşını barıştırmaya çalış.",
    "Eşyasını düşüren arkadaşına yardım et.",
    "Çöpünü geri dönüşüm kutusuna at.",
    "Kullanmadığın ışığı kapat.",
    "Boşa akan musluğu kapat.",
    "Kağıdın iki yüzünü de kullan.",
    "Pil veya atık yağ getir, geri dönüşüm kutusuna at.",
    "Sınıfın dolaplarını düzenlemeye yardım et.",
    "Ders çalışmakta zorlanan arkadaşına yardım et."
];

// Objects configurations
const robot = {
    x: windowWidth / 2,
    y: windowHeight / 2 - 50,
    radius: 60,
    baseY: windowHeight / 2 - 50,
    hoverOffset: 0
};

const tree = {
    x: windowWidth - 200,
    y: windowHeight - 100,
    glowRadius: 0,
    targetGlowRadius: 0
};

// --- Drawing Functions ---

function drawClassroomLines() {
    // Draw star background
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    // Draw stars
    for(let i=0; i<100; i++) {
        let starX = (Math.sin(i * 123.45) * 0.5 + 0.5) * canvas.width;
        let starY = (Math.cos(i * 321.65) * 0.5 + 0.5) * canvas.height;
        let starSize = (Math.sin(time * 2 + i) + 1) * 1.5;
        
        ctx.beginPath();
        ctx.arc(starX, starY, starSize, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${0.3 + (Math.sin(time + i) + 1) * 0.3})`;
        ctx.fill();
    }
    
    // Draw floor line
    ctx.beginPath();
    ctx.moveTo(0, canvas.height - 100);
    ctx.lineTo(canvas.width, canvas.height - 100);
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
}

function drawStudent(x, y) {
    ctx.save();
    ctx.translate(x, y);
    
    // Draw student body
    ctx.fillStyle = '#3B82F6'; // Blue shirt
    ctx.beginPath();
    ctx.roundRect(-25, -60, 50, 60, 10);
    ctx.fill();
    
    // Draw head
    ctx.fillStyle = '#FCD34D'; // Skin tone
    ctx.beginPath();
    ctx.arc(0, -90, 30, 0, Math.PI * 2);
    ctx.fill();
    
    // Eyes
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(-10, -95, 4, 0, Math.PI * 2);
    ctx.arc(10, -95, 4, 0, Math.PI * 2);
    ctx.fill();
    
    // Smile
    ctx.beginPath();
    ctx.arc(0, -85, 10, 0, Math.PI, false);
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
}

function drawFloatingRobot(x, y) {
    ctx.save();
    ctx.translate(x, y);
    
    // Glow effect
    ctx.beginPath();
    ctx.arc(0, 0, robot.radius + 20 + Math.sin(time * 5) * 5, 0, Math.PI * 2);
    let gradient = ctx.createRadialGradient(0, 0, robot.radius, 0, 0, robot.radius + 30);
    gradient.addColorStop(0, 'rgba(0, 206, 201, 0.4)');
    gradient.addColorStop(1, 'rgba(0, 206, 201, 0)');
    ctx.fillStyle = gradient;
    ctx.fill();

    // Robot Body
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.roundRect(-40, -40, 80, 80, 20);
    ctx.fill();
    
    // Robot Face screen
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.roundRect(-30, -25, 60, 40, 10);
    ctx.fill();
    
    // Eyes (Happy)
    ctx.strokeStyle = '#00CEC9';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    
    // Left eye
    ctx.beginPath();
    ctx.arc(-15, -10, 6, Math.PI, 0);
    ctx.stroke();
    
    // Right eye
    ctx.beginPath();
    ctx.arc(15, -10, 6, Math.PI, 0);
    ctx.stroke();
    
    // Antennas
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -40);
    ctx.lineTo(0, -60);
    ctx.stroke();
    
    ctx.fillStyle = '#FD79A8';
    ctx.beginPath();
    ctx.arc(0, -60, 6 + Math.sin(time*10)*2, 0, Math.PI * 2); // Blinking antenna
    ctx.fill();

    // Floating rings
    ctx.strokeStyle = 'rgba(0, 206, 201, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 60, 30 + Math.sin(time*4)*10, 10, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
}

function drawKindnessTree(x, y) {
    ctx.save();
    ctx.translate(x, y);
    
    // Smooth transition for glow
    tree.glowRadius += (tree.targetGlowRadius - tree.glowRadius) * 0.1;

    // Tree Glow based on score
    if (score > 0 || tree.glowRadius > 0) {
        ctx.beginPath();
        let glowSize = 100 + tree.glowRadius + Math.sin(time * 3) * 10;
        ctx.arc(0, -150, glowSize, 0, Math.PI * 2);
        let gradient = ctx.createRadialGradient(0, -150, 50, 0, -150, glowSize);
        gradient.addColorStop(0, 'rgba(253, 121, 168, 0.5)'); // Pink accent glow
        gradient.addColorStop(1, 'rgba(253, 121, 168, 0)');
        ctx.fillStyle = gradient;
        ctx.fill();
    }

    // Trunk
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(-15, 0);
    ctx.lineTo(15, 0);
    ctx.lineTo(10, -150);
    ctx.lineTo(-10, -150);
    ctx.closePath();
    ctx.fill();
    
    // Leaves / Crown (Geometric/Modern style)
    let leafColor = score > 0 ? '#10B981' : '#64748B'; // Green if active, gray if no score
    if(score > 3) leafColor = '#059669'; // Darker green
    
    ctx.fillStyle = leafColor;
    
    // Base circle
    ctx.beginPath();
    ctx.arc(0, -150, 60, 0, Math.PI * 2);
    ctx.fill();
    
    // Side circles
    ctx.beginPath();
    ctx.arc(-40, -120, 50, 0, Math.PI * 2);
    ctx.arc(40, -120, 50, 0, Math.PI * 2);
    ctx.arc(0, -200, 55, 0, Math.PI * 2);
    ctx.fill();
    
    // Energy Orbs (Fruits) based on score
    for(let i=0; i<Math.min(score, 10); i++) {
        let angle = i * (Math.PI * 2 / Math.min(score, 10));
        let dist = 50;
        let orbX = Math.cos(angle) * dist;
        let orbY = -150 + Math.sin(angle) * dist;
        
        ctx.fillStyle = '#FDE047'; // Yellow/Gold
        ctx.beginPath();
        ctx.arc(orbX, orbY, 8 + Math.sin(time * 5 + i) * 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Orb glow
        ctx.shadowColor = '#FDE047';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0; // reset
    }

    ctx.restore();
}

function drawScene() {
    time += 0.02; // Update time for animations
    
    // 1. Sınıf Arka Planı (Yıldızlı Sınıf)
    drawClassroomLines(); 

    // 2. Öğrenci Avatarı
    // Positioned on the left
    drawStudent(150, canvas.height - 100); 

    // 3. Antigravity Robot (Merkezde süzülen)
    // Update robot position with floating effect
    robot.x = windowWidth / 2;
    robot.baseY = windowHeight / 2 - 50;
    robot.y = robot.baseY + Math.sin(time * 2) * 20;
    drawFloatingRobot(robot.x, robot.y);

    // 4. İyilik Ağacı (Sağ köşede parlayan)
    tree.x = windowWidth - 200;
    tree.y = windowHeight - 100;
    drawKindnessTree(tree.x, tree.y);
    
    // Loop
    requestAnimationFrame(drawScene);
}

// --- Interaction Logic ---

// Click detection for Robot
canvas.addEventListener('click', (e) => {
    if (isTaskActive) return; // Ignore if a modal is already open

    // Calculate distance between click and robot center
    const dx = e.clientX - robot.x;
    const dy = e.clientY - robot.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // If clicked on robot (with some margin)
    if (distance < robot.radius + 20) {
        openTaskModal();
    }
});

function openTaskModal() {
    isTaskActive = true;
    
    // Pick a random task
    currentTaskIndex = Math.floor(Math.random() * tasks.length);
    taskText.textContent = tasks[currentTaskIndex];
    
    taskModal.classList.remove('hidden');
}

function closeModals() {
    taskModal.classList.add('hidden');
    celebrationModal.classList.add('hidden');
    isTaskActive = false;
}

// Button Events
btnComplete.addEventListener('click', () => {
    // Close task modal
    taskModal.classList.add('hidden');
    
    // Update score
    score += 1;
    scoreElement.textContent = score;
    
    // Trigger tree celebration
    tree.targetGlowRadius = 150 + score * 10; // Tree glows more
    setTimeout(() => {
        tree.targetGlowRadius = 50; // Settle down
    }, 2000);
    
    // Show celebration modal
    setTimeout(() => {
        celebrationModal.classList.remove('hidden');
    }, 500);
});

btnClose.addEventListener('click', closeModals);
btnContinue.addEventListener('click', closeModals);

// Start Simulation
drawScene();
