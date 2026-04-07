// =============================================
// CONFIGURATION – edit your 19 messages here!
// =============================================
const MESSAGES = [
    "I hope you get all the cheesecake you'll ever want in your life LOL.",
    "I hope you do well in your exams, good luck for physics and maths today!! (and other subjects later)",
    "I hope you're always happy and that good things always come your way >:)",
    "I know I always say 'maybe…' but you ARE the coolest person I know.. (if you ask again I will say maybe tho.)",
    "You're fun to ragebait but it's kinda funny",
    "I'm really happy around you!",
    "This is all I can do for now but if I was IRL I could do something better TSK.",
    "I hope you have a great 19th birthday!!",
    "This was what I was struggling to think about LOL DO U REALLY THINK I STRUGGLE WITH DEBATE… (I am washed tho)",
    "I HOPE U LIKE THIS GIFT!!",
    "I lowkey like playing guessing games with you cuz it lets me get to know you better and I wanna know you better.",
    "You're kinda like my fav person to talk to ngl",
    "I want cheesecake, tiramisu and affogato ngl…",
    "Malcolm Todd Concert when",
    "Ik these thoughts are so random but I PROMISE stay till the confetti ends",
    "Transform 3:04 (I like that part i js wanted to include this here)",
    "19 years of being awesome! Here's to another year of great memories!",
    "May this year bring you closer to all your dreams and goals!",
    "You're one of a kind, never forget that!"
];

// Secret message (unlocked by typing "soft spot" after revealing all)
const SECRET_MESSAGE = "Wait... you found me. 🌹\n\nI wasn't going to say this in the others, but here we are.\n\nYou've got my soft spot. You always have. Through every season, every late night, every quiet moment in between.\n\nI'm really glad you exist.\n\n~ yours";

// =============================================
// Constants
// =============================================
const NUM_SLICES = 19;
const canvas = document.getElementById("cheesecake");
const ctx = canvas.getContext("2d");
const W = 700;
const H = 700;
const CX = W / 2;
const CY = H / 2;
const RADIUS = 210;
const CRUST_WIDTH = 18;
const TOPPING_RADIUS = 100;
const PULL_DISTANCE = 130;
const SLICE_ANGLE = (2 * Math.PI) / NUM_SLICES;

// Colors – Beige/Yellow Cheesecake with warm gold accents
const COL = {
    body: "#F5E6C8",
    bodyShade: "#E8D4A2",
    crust: "#C4A77D",
    crustDark: "#A68B5B",
    topping: "#F9D689",
    toppingShade: "#E8C478",
    line: "#C9A227",
    shadow: "rgba(61, 41, 20, 0.25)",
    candle: "#8B7355",
    candleStripe: "#C9A227",
    flame1: "#FF9500",
    flame2: "#FFD54F",
    rosePetal: "#D4A5A5",
    softBrown: "#6B5344",
    cream: "#FDF8E8",
};

// =============================================
// State
// =============================================
const slices = [];
let revealedCount = 0;
let dragging = null;
let animFrame = null;
let time = 0;

// Secret message state - type "soft spot" to unlock
let secretTyped = "";
let secretRevealed = false;
let allRevealed = false;

// Blow-out minigame state
let blowoutActive = false;
let blowoutCandles = [];
let blowoutCanvas = null;
let blowoutCtx = null;
let candlesExtinguished = 0;

class Slice {
    constructor(index) {
        this.index = index;
        this.startAngle = index * SLICE_ANGLE - Math.PI / 2;
        this.endAngle = (index + 1) * SLICE_ANGLE - Math.PI / 2;
        this.midAngle = (this.startAngle + this.endAngle) / 2;
        this.state = "whole";
        this.pullX = 0;
        this.pullY = 0;
        this.targetPullX = 0;
        this.targetPullY = 0;
        this.message = MESSAGES[index] || `Slice ${index + 1}`;
        this.cutAnim = 0;
    }
}

function init() {
    for (let i = 0; i < NUM_SLICES; i++) {
        slices.push(new Slice(i));
    }
    canvas.addEventListener("mousedown", onMouseDown);
    canvas.addEventListener("mousemove", onMouseMove);
    canvas.addEventListener("mouseup", onMouseUp);
    canvas.addEventListener("mouseleave", onMouseUp);
    canvas.addEventListener("touchstart", onTouchStart, { passive: false });
    canvas.addEventListener("touchmove", onTouchMove, { passive: false });
    canvas.addEventListener("touchend", onTouchEnd);

    document.getElementById("start-btn").addEventListener("click", () => {
        document.getElementById("landing-screen").style.display = "none";
        document.getElementById("game-container").style.display = "flex";
    });

    document.getElementById("popup-close").addEventListener("click", () => {
        document.getElementById("message-popup").classList.add("hidden");
    });

    // Secret message keyboard listener
    document.addEventListener("keydown", onSecretKeydown);

    loop();
}

// =============================================
// Secret Message System - type "soft spot"
// =============================================
function onSecretKeydown(e) {
    if (!allRevealed || secretRevealed || blowoutActive) return;

    const key = e.key.toLowerCase();
    secretTyped += key;

    // Keep only last 10 characters (for "soft spot")
    if (secretTyped.length > 10) {
        secretTyped = secretTyped.slice(-10);
    }

    // Show hint when they're getting close
    const hint = document.getElementById("secret-hint");
    if (secretTyped.includes("soft") || secretTyped.includes("spot")) {
        hint.classList.add("visible");
    } else {
        hint.classList.remove("visible");
    }

    // Check for "soft spot"
    if (secretTyped.includes("soft spot")) {
        showSecretMessage();
    }
}

function showSecretMessage() {
    secretRevealed = true;
    document.getElementById("secret-popup").classList.remove("hidden");
    document.getElementById("secret-hint").classList.remove("visible");
    
    document.getElementById("secret-close").addEventListener("click", () => {
        document.getElementById("secret-popup").classList.add("hidden");
    });
}

// =============================================
// Input helpers
// =============================================
function getCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = W / rect.width;
    const scaleY = H / rect.height;
    return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY,
    };
}

function getSliceAtPos(x, y) {
    for (let i = slices.length - 1; i >= 0; i--) {
        const s = slices[i];
        if (s.state === "revealed") continue;
        const sx = CX + s.pullX;
        const sy = CY + s.pullY;
        const dx = x - sx;
        const dy = y - sy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx);
        let a = angle;
        let sa = s.startAngle;
        let ea = s.endAngle;
        while (a < sa - Math.PI) a += 2 * Math.PI;
        while (a > sa + Math.PI) a -= 2 * Math.PI;
        if (dist <= RADIUS && a >= sa && a <= ea) return i;
    }
    return -1;
}

// =============================================
// Mouse events
// =============================================
function onMouseDown(e) {
    const { x, y } = getCanvasPos(e);
    const idx = getSliceAtPos(x, y);
    if (idx < 0) return;
    const s = slices[idx];

    if (s.state === "whole") {
        s.state = "cut";
        s.targetPullX = Math.cos(s.midAngle) * 30;
        s.targetPullY = Math.sin(s.midAngle) * 30;
        dragging = { index: idx, startX: x, startY: y, origPX: s.pullX, origPY: s.pullY };
    } else if (s.state === "cut") {
        const pullDist = Math.sqrt(s.pullX * s.pullX + s.pullY * s.pullY);
        if (pullDist > PULL_DISTANCE * 0.6) {
            revealSlice(s);
        } else {
            dragging = { index: idx, startX: x, startY: y, origPX: s.pullX, origPY: s.pullY };
        }
    }
}

function onMouseMove(e) {
    if (!dragging) return;
    const { x, y } = getCanvasPos(e);
    const s = slices[dragging.index];
    const dx = x - dragging.startX;
    const dy = y - dragging.startY;
    const projectedDist = dx * Math.cos(s.midAngle) + dy * Math.sin(s.midAngle);
    const dist = Math.max(0, Math.min(PULL_DISTANCE, projectedDist + Math.sqrt(dragging.origPX ** 2 + dragging.origPY ** 2)));
    s.targetPullX = Math.cos(s.midAngle) * dist;
    s.targetPullY = Math.sin(s.midAngle) * dist;
}

function onMouseUp() {
    dragging = null;
}

function onTouchStart(e) {
    e.preventDefault();
    const t = e.touches[0];
    onMouseDown({ clientX: t.clientX, clientY: t.clientY });
}
function onTouchMove(e) {
    e.preventDefault();
    const t = e.touches[0];
    onMouseMove({ clientX: t.clientX, clientY: t.clientY });
}
function onTouchEnd() {
    onMouseUp();
}

// =============================================
// Reveal
// =============================================
function revealSlice(s) {
    s.state = "revealed";
    revealedCount++;
    document.getElementById("revealed-count").textContent = revealedCount;

    // Update XP bar
    const xpPercent = (revealedCount / NUM_SLICES) * 100;
    document.getElementById("xp-fill").style.width = `${xpPercent}%`;

    document.getElementById("popup-text").textContent = s.message;
    document.getElementById("message-popup").classList.remove("hidden");

    if (revealedCount === NUM_SLICES) {
        allRevealed = true;
        setTimeout(() => {
            startBlowoutMinigame();
        }, 800);
    }
}

// =============================================
// Blow Out Minigame
// =============================================
function startBlowoutMinigame() {
    blowoutActive = true;
    
    const overlay = document.getElementById("blowout-overlay");
    overlay.classList.remove("hidden");
    
    blowoutCanvas = document.getElementById("blowout-canvas");
    blowoutCtx = blowoutCanvas.getContext("2d");
    
    blowoutCanvas.width = 400;
    blowoutCanvas.height = 400;
    
    blowoutCandles = [];
    for (let i = 0; i < 19; i++) {
        const angle = (i / 19) * Math.PI * 2 - Math.PI / 2;
        blowoutCandles.push({
            x: 200 + Math.cos(angle) * 120,
            y: 200 + Math.sin(angle) * 120,
            lit: true,
            flickerPhase: Math.random() * Math.PI * 2
        });
    }
    
    candlesExtinguished = 0;
    updateBlowoutCounter();
    
    blowoutCanvas.onclick = handleBlowoutClick;
    blowoutCanvas.ontouchstart = handleBlowoutTouch;
    
    blowoutLoop();
}

function handleBlowoutTouch(e) {
    e.preventDefault();
    const touch = e.touches[0];
    handleBlowoutClick({ clientX: touch.clientX, clientY: touch.clientY });
}

function handleBlowoutClick(e) {
    if (!blowoutActive) return;
    
    const rect = blowoutCanvas.getBoundingClientRect();
    const scaleX = blowoutCanvas.width / rect.width;
    const scaleY = blowoutCanvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    
    for (const candle of blowoutCandles) {
        if (!candle.lit) continue;
        
        const dx = x - candle.x;
        const dy = y - (candle.y - 14);
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < 50) {
            candle.lit = false;
            candle.extinguishedTime = blowoutTime;
            candlesExtinguished++;
            updateBlowoutCounter();
            
            if (candlesExtinguished === 19) {
                finishBlowout();
            }
            return;
        }
    }
}

function updateBlowoutCounter() {
    document.getElementById("blowout-count").textContent = candlesExtinguished;

    // Update combo display
    const comboDisplay = document.getElementById("combo-display");
    if (comboDisplay) {
        comboDisplay.textContent = `COMBO x${candlesExtinguished}`;
        comboDisplay.style.animation = 'none';
        comboDisplay.offsetHeight; // Trigger reflow
        comboDisplay.style.animation = 'pulseCombo 0.5s ease';
    }
}

function finishBlowout() {
    blowoutActive = false;
    blowoutCanvas.onclick = null;
    blowoutCanvas.ontouchstart = null;
    
    setTimeout(() => {
        document.getElementById("blowout-overlay").classList.add("hidden");
        launchConfetti();
        
        setTimeout(() => {
            window.location.href = "https://digibouquet.vercel.app/bouquet/70dbe4f7-efa9-4bc4-be00-51849426c2a8";
        }, 3000);
    }, 500);
}

let blowoutTime = 0;
function blowoutLoop() {
    if (!blowoutActive) return;
    
    blowoutTime += 0.016;
    
    // Clear
    blowoutCtx.fillStyle = "#0a0a0a";
    blowoutCtx.fillRect(0, 0, 400, 400);
    
    // Draw cake center
    blowoutCtx.beginPath();
    blowoutCtx.arc(200, 200, 80, 0, Math.PI * 2);
    blowoutCtx.fillStyle = "#8B0000";
    blowoutCtx.fill();
    blowoutCtx.strokeStyle = "#FFD700";
    blowoutCtx.lineWidth = 2;
    blowoutCtx.stroke();
    
    // Draw candles
    for (const candle of blowoutCandles) {
        const cx = candle.x;
        const cy = candle.y;
        
        // Candle body
        blowoutCtx.fillStyle = candle.lit ? "#2a2a2a" : "#1a1a1a";
        blowoutCtx.fillRect(cx - 4, cy - 28, 8, 28);
        blowoutCtx.strokeStyle = "#FFD700";
        blowoutCtx.lineWidth = 1;
        blowoutCtx.strokeRect(cx - 4, cy - 28, 8, 28);
        
        if (candle.lit) {
            // Animated flame
            const flickerX = Math.sin(blowoutTime * 8 + candle.flickerPhase) * 2;
            const flickerH = Math.sin(blowoutTime * 12 + candle.flickerPhase) * 2;
            const flameH = 12 + flickerH;
            
            // Outer flame
            blowoutCtx.beginPath();
            blowoutCtx.ellipse(cx + flickerX, cy - 28 - flameH / 2, 5, flameH / 2, 0, 0, Math.PI * 2);
            blowoutCtx.fillStyle = "#FF4500";
            blowoutCtx.fill();
            
            // Inner flame
            blowoutCtx.beginPath();
            blowoutCtx.ellipse(cx + flickerX * 0.5, cy - 28 - flameH / 2 + 1, 3, flameH / 3, 0, 0, Math.PI * 2);
            blowoutCtx.fillStyle = "#FFD700";
            blowoutCtx.fill();
            
            // Glow
            const grad = blowoutCtx.createRadialGradient(cx, cy - 28 - flameH / 2, 0, cx, cy - 28 - flameH / 2, 25);
            grad.addColorStop(0, "rgba(255, 165, 0, 0.3)");
            grad.addColorStop(1, "rgba(255, 165, 0, 0)");
            blowoutCtx.fillStyle = grad;
            blowoutCtx.beginPath();
            blowoutCtx.arc(cx, cy - 28 - flameH / 2, 25, 0, Math.PI * 2);
            blowoutCtx.fill();
        } else {
            // Smoke effect
            const smokeAge = blowoutTime - (candle.extinguishedTime || blowoutTime);
            if (smokeAge < 1) {
                blowoutCtx.beginPath();
                blowoutCtx.arc(cx, cy - 35 - smokeAge * 20, 5 - smokeAge * 3, 0, Math.PI * 2);
                blowoutCtx.fillStyle = `rgba(100, 100, 100, ${0.5 - smokeAge * 0.5})`;
                blowoutCtx.fill();
            }
        }
    }
    
    requestAnimationFrame(blowoutLoop);
}

// =============================================
// Drawing
// =============================================
function drawSlice(s) {
    const px = (s.state === "whole") ? 0 : s.pullX;
    const py = (s.state === "whole") ? 0 : s.pullY;
    const cx = CX + px;
    const cy = CY + py;

    if (s.state === "revealed") {
        ctx.globalAlpha = 0.15;
    }

    // Shadow under pulled slices
    if (s.state === "cut" && (px !== 0 || py !== 0)) {
        ctx.save();
        ctx.globalAlpha = 0.3;
        ctx.beginPath();
        ctx.moveTo(cx + 4, cy + 6);
        ctx.arc(cx + 4, cy + 6, RADIUS, s.startAngle, s.endAngle);
        ctx.closePath();
        ctx.fillStyle = "#000";
        ctx.fill();
        ctx.restore();
        if (s.state !== "revealed") ctx.globalAlpha = 1;
    }

    // Fill Crust (black)
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, RADIUS, s.startAngle, s.endAngle);
    ctx.closePath();
    ctx.fillStyle = COL.crust;
    ctx.fill();

    // Fill Body (dark red velvet)
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, RADIUS - CRUST_WIDTH, s.startAngle, s.endAngle);
    ctx.closePath();
    ctx.fillStyle = COL.body;
    ctx.fill();

    // Fill Topping (crimson cream cheese)
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, TOPPING_RADIUS, s.startAngle, s.endAngle);
    ctx.closePath();
    ctx.fillStyle = COL.topping;
    ctx.fill();

    // Gold outline
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, RADIUS, s.startAngle, s.endAngle);
    ctx.closePath();
    ctx.moveTo(cx + Math.cos(s.startAngle) * (RADIUS - CRUST_WIDTH), cy + Math.sin(s.startAngle) * (RADIUS - CRUST_WIDTH));
    ctx.arc(cx, cy, RADIUS - CRUST_WIDTH, s.startAngle, s.endAngle);
    ctx.moveTo(cx + Math.cos(s.startAngle) * TOPPING_RADIUS, cy + Math.sin(s.startAngle) * TOPPING_RADIUS);
    ctx.arc(cx, cy, TOPPING_RADIUS, s.startAngle, s.endAngle);

    ctx.strokeStyle = COL.line;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.globalAlpha = 1;
}

function drawCandle(s) {
    if (s.state === "revealed") return;
    const px = s.pullX;
    const py = s.pullY;
    const cr = RADIUS * 0.6;
    const cx = CX + px + Math.cos(s.midAngle) * cr;
    const cy = CY + py + Math.sin(s.midAngle) * cr;
    const candleH = 28;
    const candleW = 7;

    // Candle body
    ctx.fillStyle = COL.candle;
    ctx.fillRect(cx - candleW / 2, cy - candleH, candleW, candleH);
    // Stripe
    ctx.fillStyle = COL.candleStripe;
    for (let i = 0; i < candleH; i += 6) {
        ctx.fillRect(cx - candleW / 2, cy - candleH + i, candleW, 3);
    }
    ctx.strokeStyle = COL.line;
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - candleW / 2, cy - candleH, candleW, candleH);

    // Flame
    const flicker = Math.sin(time * 8 + s.index * 2) * 2;
    const fh = 12 + Math.sin(time * 12 + s.index) * 2;
    ctx.beginPath();
    ctx.ellipse(cx + flicker * 0.5, cy - candleH - fh / 2, 5, fh / 2, 0, 0, Math.PI * 2);
    ctx.fillStyle = COL.flame1;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + flicker * 0.3, cy - candleH - fh / 2 + 1, 3, fh / 3, 0, 0, Math.PI * 2);
    ctx.fillStyle = COL.flame2;
    ctx.fill();

    // Glow
    const grad = ctx.createRadialGradient(cx, cy - candleH - fh / 2, 0, cx, cy - candleH - fh / 2, 20);
    grad.addColorStop(0, "rgba(255, 165, 0, 0.3)");
    grad.addColorStop(1, "rgba(255, 165, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(cx - 20, cy - candleH - fh - 10, 40, 40);
}

function draw() {
    ctx.clearRect(0, 0, W, H);

    // Draw plate shadow
    ctx.save();
    ctx.beginPath();
    ctx.arc(CX + 8, CY + 12, RADIUS + 30, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(61, 41, 20, 0.15)";
    ctx.fill();
    ctx.restore();

    // Draw whole slices
    for (const s of slices) {
        if (s.state === "whole") drawSlice(s);
    }
    for (const s of slices) {
        if (s.state === "whole") drawCandle(s);
    }

    // Draw pulled slices on top
    for (const s of slices) {
        if (s.state !== "whole") drawSlice(s);
    }
    for (const s of slices) {
        if (s.state === "cut") drawCandle(s);
    }

    // Gentle hint for pull-to-reveal
    for (const s of slices) {
        if (s.state === "cut") {
            const pullDist = Math.sqrt(s.pullX ** 2 + s.pullY ** 2);
            if (pullDist > PULL_DISTANCE * 0.6) {
                const tx = CX + s.pullX + Math.cos(s.midAngle) * RADIUS * 0.45;
                const ty = CY + s.pullY + Math.sin(s.midAngle) * RADIUS * 0.45;
                ctx.save();
                ctx.font = "12px 'Inter', sans-serif";
                ctx.fillStyle = "#C9A227";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.globalAlpha = 0.8;
                ctx.fillText("reveal", tx, ty);
                ctx.restore();
            }
        }
    }
}

// =============================================
// Animation loop
// =============================================
function loop() {
    time += 0.016;

    for (const s of slices) {
        s.pullX += (s.targetPullX - s.pullX) * 0.15;
        s.pullY += (s.targetPullY - s.pullY) * 0.15;
    }

    draw();
    animFrame = requestAnimationFrame(loop);
}

// =============================================
// Confetti - cream, gold, and soft rose paper
// =============================================
function launchConfetti() {
    const colors = ["#C9A227", "#F5E6C8", "#D4A5A5", "#F9D689", "#E8D4A2", "#C9A227"];
    for (let i = 0; i < 120; i++) {
        const c = document.createElement("div");
        c.className = "confetti";
        c.style.left = Math.random() * 100 + "vw";
        c.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        c.style.animationDuration = Math.random() * 4 + 3 + "s";
        c.style.animationDelay = Math.random() * 2 + "s";
        c.style.width = (Math.random() * 10 + 6) + "px";
        c.style.height = (Math.random() * 10 + 6) + "px";
        c.style.borderRadius = "2px";
        document.body.appendChild(c);
    }
}

// =============================================
// Boot
// =============================================
init();
