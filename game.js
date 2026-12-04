
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// ======================================
// 1. GAME VARIABLES
// ======================================

let currentLevel = 1;
let score = 0;

let masterBeat = 0;
let beatTimer = 0;

let tutorialStep = 0;
let synchronizedRelays = 0;
let levelCompleted = false;

const keys = {};

// Tutorial stages:
// 0 = Move player
// 1 = Synchronize Relay 1
// 2 = Synchronize Relay 2
// 3 = Synchronize Relay 3
// 4 = Tutorial completed

const tutorialTitles = [
    "Mission: Enter the grain elevator.",
    "Mission: Synchronize Relay 1.",
    "Mission: Synchronize Relay 2.",
    "Mission: Synchronize Relay 3.",
    "Level 1 Completed!"
];

const tutorialInstructions = [
    "Move right using the arrow key or D key.",
    "Press 1 or click Relay 1 two times.",
    "Press 2 or click Relay 2 four times.",
    "Press 3 or click Relay 3 six times.",
    "Excellent! You completed the tutorial room."
];

// ======================================
// 2. PLAYER
// ======================================

const player = {
    x: 60,
    y: 430,
    width: 30,
    height: 40,
    speed: 3,
    direction: "right",
    walking: false,
    frame: 0,
    animationTimer: 0
};

// ======================================
// 3. RELAY SWITCHES
// ======================================

const switches = [
    {
        x: 285,
        y: 230,
        radius: 35,
        angle: 0,
        targetAngle: Math.PI / 2,
        rotations: 0,
        synchronized: false,
        name: "RELAY 1"
    },
    {
        x: 570,
        y: 230,
        radius: 35,
        angle: 0,
        targetAngle: Math.PI,
        rotations: 0,
        synchronized: false,
        name: "RELAY 2"
    },
    {
        x: 800,
        y: 380,
        radius: 35,
        angle: 0,
        targetAngle: Math.PI * 1.5,
        rotations: 0,
        synchronized: false,
        name: "RELAY 3"
    }
];

// ======================================
// 4. UPDATE TUTORIAL PANEL
// ======================================

function updateTutorialPanel() {

    document.getElementById("tutorialTitle").textContent =
        tutorialTitles[tutorialStep];

    document.getElementById("tutorialInstruction").textContent =
        tutorialInstructions[tutorialStep];

    document.getElementById("tutorialProgress").textContent =
        "Tutorial Progress: " + tutorialStep + " / 4";

}

// ======================================
// 5. KEYBOARD CONTROLS
// ======================================

document.addEventListener("keydown", function(e) {

    if (
        ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)
    ) {
        e.preventDefault();
    }

    if (keys[e.key]) return;

    keys[e.key] = true;

    if (e.key === "1") activateSwitch(0);
    if (e.key === "2") activateSwitch(1);
    if (e.key === "3") activateSwitch(2);

});

document.addEventListener("keyup", function(e) {
    keys[e.key] = false;
});

// ======================================
// 6. MOUSE CONTROLS
// ======================================

canvas.addEventListener("click", function(event) {

    const rect = canvas.getBoundingClientRect();

    const mouseX =
        (event.clientX - rect.left) * canvas.width / rect.width;

    const mouseY =
        (event.clientY - rect.top) * canvas.height / rect.height;

    switches.forEach(function(sw, index) {

        const dx = mouseX - sw.x;
        const dy = mouseY - sw.y;

        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance <= sw.radius + 10) {
            activateSwitch(index);
        }

    });

});

// ======================================
// 7. ACTIVATE RELAY
// ======================================

function activateSwitch(index) {

    if (levelCompleted) return;

    // The player must move before using relays.
    if (tutorialStep === 0) {
        document.getElementById("status").textContent =
            "MOVE RIGHT TO START THE TUTORIAL";
        return;
    }

    // Only the current tutorial relay can be used.
    if (index !== tutorialStep - 1) {

        document.getElementById("status").textContent =
            "FOLLOW THE TUTORIAL INSTRUCTIONS";

        return;
    }

    const sw = switches[index];

    if (sw.synchronized) return;

    // Rotate dial by 45 degrees.
    sw.angle = (sw.angle + Math.PI / 4) % (Math.PI * 2);

    sw.rotations++;

    checkRelaySynchronization();

    if (sw.synchronized) {

        synchronizedRelays++;

        score += 100;

        document.getElementById("status").textContent =
            sw.name + " SYNCHRONIZED!";

        tutorialStep++;

        if (tutorialStep >= 4) {

            levelCompleted = true;

            document.getElementById("status").textContent =
                "LEVEL 1 COMPLETED!";

        }

        updateTutorialPanel();

    } else {

        document.getElementById("status").textContent =
            sw.name + " ROTATED - KEEP GOING";

    }

}

// ======================================
// 8. CHECK RELAY SYNCHRONIZATION
// ======================================

function checkRelaySynchronization() {

    switches.forEach(function(sw) {

        const difference = Math.atan2(
            Math.sin(sw.angle - sw.targetAngle),
            Math.cos(sw.angle - sw.targetAngle)
        );

        sw.synchronized = Math.abs(difference) < 0.01;

    });

}

// ======================================
// 9. MASTER BEAT
// ======================================

function updateMasterBeat() {

    beatTimer++;

    if (beatTimer >= 60) {

        masterBeat = (masterBeat + 1) % 4;

        beatTimer = 0;

    }

}

function drawMasterBeat() {

    const x = 450;
    const y = 38;

    ctx.save();

    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);

    ctx.fillStyle = "#352417";
    ctx.fill();

    ctx.strokeStyle = "#e6bd68";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#fff0c2";
    ctx.font = "bold 12px Arial";
    ctx.textAlign = "center";

    ctx.fillText("MASTER BEAT", x, y - 30);

    for (let i = 0; i < 4; i++) {

        const angle = i * Math.PI / 2 - Math.PI / 2;

        const px = x + Math.cos(angle) * 14;
        const py = y + Math.sin(angle) * 14;

        ctx.beginPath();
        ctx.arc(px, py, i === masterBeat ? 6 : 4, 0, Math.PI * 2);

        ctx.fillStyle =
            i === masterBeat ? "#42e879" : "#d6a653";

        ctx.fill();

    }

    ctx.restore();

}

// ======================================
// 10. BACKGROUND
// ======================================

function drawBackground() {

    const gradient = ctx.createLinearGradient(0, 0, 0, 550);

    gradient.addColorStop(0, "#75502f");
    gradient.addColorStop(1, "#b68a52");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 900, 550);

    // Wall panels
    ctx.fillStyle = "#63452b";

    for (let x = 0; x < 900; x += 150) {
        ctx.fillRect(x, 0, 5, 490);
    }

    // Ceiling beams
    ctx.fillStyle = "#392719";
    ctx.fillRect(0, 55, 900, 14);
    ctx.fillRect(0, 90, 900, 8);

    // Three grain silos
    drawSilo(100, 120, 125, 330);
    drawSilo(385, 120, 125, 330);
    drawSilo(670, 120, 125, 330);

    // Platforms and pipes
    drawPlatform(230, 310, 155);
    drawPlatform(510, 310, 160);

    drawPipe(225, 175, 160);
    drawPipe(510, 175, 160);

    // Grain chute
    ctx.fillStyle = "#d3a34f";

    ctx.beginPath();
    ctx.moveTo(250, 350);
    ctx.lineTo(330, 350);
    ctx.lineTo(300, 420);
    ctx.lineTo(280, 420);
    ctx.closePath();
    ctx.fill();

    // Warning signs
    drawWarning(35, 140);
    drawWarning(835, 140);

    // Floor
    ctx.fillStyle = "#49301e";
    ctx.fillRect(0, 490, 900, 60);

    ctx.fillStyle = "#d49b45";
    ctx.fillRect(0, 480, 900, 10);

    // Floor markings
    ctx.strokeStyle = "#e5bd72";
    ctx.lineWidth = 3;

    for (let x = 30; x < 900; x += 100) {

        ctx.beginPath();
        ctx.moveTo(x, 520);
        ctx.lineTo(x + 35, 520);
        ctx.stroke();

    }

}

// ======================================
// 11. SILO
// ======================================

function drawSilo(x, y, width, height) {

    const gradient = ctx.createLinearGradient(
        x, 0, x + width, 0
    );

    gradient.addColorStop(0, "#625b4b");
    gradient.addColorStop(0.5, "#c0b59a");
    gradient.addColorStop(1, "#6b6251");

    ctx.fillStyle = gradient;
    ctx.fillRect(x, y, width, height);

    // Top cover
    ctx.fillStyle = "#40382d";

    ctx.beginPath();
    ctx.ellipse(x + width / 2, y, width / 2, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Grain
    ctx.fillStyle = "#d4a348";
    ctx.fillRect(x + 12, y + height - 80, width - 24, 65);

    // Horizontal divisions
    ctx.strokeStyle = "#40382d";
    ctx.lineWidth = 4;

    for (let i = 60; i < height; i += 70) {

        ctx.beginPath();
        ctx.moveTo(x, y + i);
        ctx.lineTo(x + width, y + i);
        ctx.stroke();

    }

    ctx.strokeStyle = "#30271d";
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, width, height);

}

// ======================================
// 12. PLATFORM
// ======================================

function drawPlatform(x, y, width) {

    ctx.fillStyle = "#514638";
    ctx.fillRect(x, y, width, 14);

    ctx.fillStyle = "#b2a18a";
    ctx.fillRect(x, y, width, 5);

    ctx.strokeStyle = "#29241e";

    for (let i = 0; i < width; i += 20) {
        ctx.strokeRect(x + i, y, 10, 14);
    }

}

// ======================================
// 13. PIPE
// ======================================

function drawPipe(x, y, width) {

    ctx.fillStyle = "#5d625e";
    ctx.fillRect(x, y, width, 15);

    ctx.fillStyle = "#b8b8a9";
    ctx.fillRect(x, y, width, 4);

    ctx.strokeStyle = "#282a27";
    ctx.strokeRect(x, y, width, 15);

}

// ======================================
// 14. WARNING SIGN
// ======================================

function drawWarning(x, y) {

    ctx.fillStyle = "#f2c14e";

    ctx.beginPath();
    ctx.moveTo(x + 20, y);
    ctx.lineTo(x + 40, y + 35);
    ctx.lineTo(x, y + 35);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#30271d";
    ctx.font = "bold 22px Arial";
    ctx.fillText("!", x + 15, y + 27);

}

// ======================================
// 15. DRAW RELAY SWITCH
// ======================================

function drawSwitch(sw) {

    ctx.save();
    ctx.translate(sw.x, sw.y);

    // Outer circle
    ctx.beginPath();
    ctx.arc(0, 0, sw.radius + 7, 0, Math.PI * 2);

    ctx.fillStyle = "#49301e";
    ctx.fill();

    ctx.strokeStyle = "#d6a653";
    ctx.lineWidth = 5;
    ctx.stroke();

    // Inner dial
    ctx.beginPath();
    ctx.arc(0, 0, sw.radius, 0, Math.PI * 2);

    ctx.fillStyle = "#b8a27d";
    ctx.fill();

    ctx.strokeStyle = "#42352a";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Dial markings
    for (let i = 0; i < 12; i++) {

        const angle = i * Math.PI / 6;

        ctx.beginPath();

        ctx.moveTo(
            Math.cos(angle) * 23,
            Math.sin(angle) * 23
        );

        ctx.lineTo(
            Math.cos(angle) * 30,
            Math.sin(angle) * 30
        );

        ctx.strokeStyle = "#49301e";
        ctx.lineWidth = 3;
        ctx.stroke();

    }

    // Target marker
    ctx.save();
    ctx.rotate(sw.targetAngle);

    ctx.beginPath();
    ctx.arc(0, -25, 5, 0, Math.PI * 2);

    ctx.fillStyle = "#39d878";
    ctx.fill();

    ctx.restore();

    // Relay hand
    ctx.save();
    ctx.rotate(sw.angle);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -25);

    ctx.strokeStyle =
        sw.synchronized ? "#20c96b" : "#8b2525";

    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.restore();

    // Center point
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);

    ctx.fillStyle = "#49301e";
    ctx.fill();

    ctx.restore();

    // Relay label
    ctx.fillStyle = "#fff0c2";
    ctx.font = "bold 13px Arial";
    ctx.textAlign = "center";

    ctx.fillText(sw.name, sw.x, sw.y + 58);

    ctx.textAlign = "left";

}

function drawSwitches() {

    switches.forEach(function(sw) {
        drawSwitch(sw);
    });

}

// ======================================
// 16. PLAYER DESIGN
// ======================================

function drawPlayer() {

    ctx.save();

    const bounce = player.walking
        ? Math.sin(player.frame) * 2
        : 0;

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.3)";

    ctx.beginPath();
    ctx.ellipse(
        player.x + 15,
        player.y + 43,
        17,
        5,
        0,
        0,
        Math.PI * 2
    );
    ctx.fill();

    // Legs
    ctx.fillStyle = "#263d32";

    ctx.fillRect(
        player.x + 5,
        player.y + 25 + bounce,
        8,
        14
    );

    ctx.fillRect(
        player.x + 18,
        player.y + 25 - bounce,
        8,
        14
    );

    // Boots
    ctx.fillStyle = "#30251c";

    ctx.fillRect(
        player.x + 3,
        player.y + 36 + bounce,
        11,
        5
    );

    ctx.fillRect(
        player.x + 17,
        player.y + 36 - bounce,
        11,
        5
    );

    // Body
    ctx.fillStyle = "#365b42";
    ctx.fillRect(player.x + 3, player.y + 12, 25, 20);

    // Safety vest
    ctx.fillStyle = "#e2a83b";
    ctx.fillRect(player.x + 10, player.y + 13, 10, 17);

    // Head
    ctx.fillStyle = "#d9a16d";
    ctx.fillRect(player.x + 8, player.y, 16, 14);

    // Helmet
    ctx.fillStyle = "#e9bd32";
    ctx.fillRect(player.x + 5, player.y - 5, 22, 6);
    ctx.fillRect(player.x + 9, player.y - 10, 14, 6);

    // Eye
    ctx.fillStyle = "#241a12";

    if (player.direction === "right") {
        ctx.fillRect(player.x + 20, player.y + 5, 3, 3);
    } else {
        ctx.fillRect(player.x + 8, player.y + 5, 3, 3);
    }

    ctx.restore();

}

// ======================================
// 17. PLAYER MOVEMENT
// ======================================

function updatePlayer() {

    player.walking = false;

    if (keys["ArrowLeft"] || keys["a"] || keys["A"]) {
        player.x -= player.speed;
        player.direction = "left";
        player.walking = true;
    }

    if (keys["ArrowRight"] || keys["d"] || keys["D"]) {
        player.x += player.speed;
        player.direction = "right";
        player.walking = true;
    }

    if (keys["ArrowUp"] || keys["w"] || keys["W"]) {
        player.y -= player.speed;
        player.walking = true;
    }

    if (keys["ArrowDown"] || keys["s"] || keys["S"]) {
        player.y += player.speed;
        player.walking = true;
    }

    // Animation
    if (player.walking) {

        player.animationTimer++;

        if (player.animationTimer >= 5) {
            player.frame += 0.5;
            player.animationTimer = 0;
        }

    }

    // Screen boundaries
    player.x = Math.max(
        5,
        Math.min(canvas.width - player.width - 5, player.x)
    );

    player.y = Math.max(
        100,
        Math.min(canvas.height - player.height - 60, player.y)
    );

    // Tutorial starts after the player moves right.
    if (tutorialStep === 0 && player.x >= 140) {

        tutorialStep = 1;

        document.getElementById("status").textContent =
            "TUTORIAL STARTED - RELAY 1";

        updateTutorialPanel();

    }

}

// ======================================
// 18. HUD
// ======================================

function updateHUD() {

    document.getElementById("level").textContent =
        "LEVEL: " + currentLevel;

    document.getElementById("score").textContent =
        "SCORE: " + score;

}

// ======================================
// 19. DRAW LEVEL COMPLETION
// ======================================

function drawCompletionMessage() {

    if (!levelCompleted) return;

    ctx.save();

    ctx.fillStyle = "rgba(0,0,0,0.82)";
    ctx.fillRect(160, 190, 580, 150);

    ctx.fillStyle = "#5cff91";
    ctx.font = "bold 30px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "LEVEL 1 COMPLETED!",
        450,
        245
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "18px Arial";

    ctx.fillText(
        "All three relays are synchronized.",
        450,
        280
    );

    ctx.fillText(
        "Final Score: " + score,
        450,
        310
    );

    ctx.restore();

}

// ======================================
// 20. MAIN DRAW FUNCTION
// ======================================

function drawGame() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawBackground();

    drawMasterBeat();

    drawSwitches();

    drawPlayer();

    drawCompletionMessage();

    updateHUD();

}

// ======================================
// 21. GAME LOOP
// ======================================

function gameLoop() {

    if (!levelCompleted) {

        updatePlayer();

        updateMasterBeat();

    }

    drawGame();

    requestAnimationFrame(gameLoop);

}

// ======================================
// 22. START GAME
// ======================================

updateTutorialPanel();

gameLoop();






