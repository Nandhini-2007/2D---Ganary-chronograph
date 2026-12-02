
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// ==================================
// GAME VARIABLES
// ==================================

let currentLevel = 1;
let score = 0;

const keys = {};

// ==================================
// PLAYER
// ==================================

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

// ==================================
// CHRONOGRAPH SWITCHES
// ==================================

const switches = [
    {
        x: 285,
        y: 230,
        radius: 35,
        angle: 0,
        speed: 0.04,
        rotations: 0,
        active: false,
        name: "RELAY 1"
    },
    {
        x: 570,
        y: 230,
        radius: 35,
        angle: 0,
        speed: 0.06,
        rotations: 0,
        active: false,
        name: "RELAY 2"
    },
    {
        x: 800,
        y: 380,
        radius: 35,
        angle: 0,
        speed: 0.08,
        rotations: 0,
        active: false,
        name: "RELAY 3"
    }
];

// ==================================
// KEYBOARD CONTROLS
// ==================================

document.addEventListener("keydown", (e) => {

    keys[e.key] = true;

    if (
        ["ArrowUp", "ArrowDown",
         "ArrowLeft", "ArrowRight"].includes(e.key)
    ) {
        e.preventDefault();
    }

    if (e.key === "1") activateSwitch(0);
    if (e.key === "2") activateSwitch(1);
    if (e.key === "3") activateSwitch(2);

});

document.addEventListener("keyup", (e) => {
    keys[e.key] = false;
});

// ==================================
// MOUSE CONTROLS
// ==================================

canvas.addEventListener("click", (event) => {

    const rect = canvas.getBoundingClientRect();

    const mouseX =
        (event.clientX - rect.left) *
        (canvas.width / rect.width);

    const mouseY =
        (event.clientY - rect.top) *
        (canvas.height / rect.height);

    switches.forEach((sw, index) => {

        const dx = mouseX - sw.x;
        const dy = mouseY - sw.y;

        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance <= sw.radius + 10) {
            activateSwitch(index);
        }

    });

});

// ==================================
// ACTIVATE SWITCH
// ==================================

function activateSwitch(index) {

    const sw = switches[index];

    if (!sw.active) {

        sw.active = true;
        score += 10;

    }

    sw.rotations++;
    sw.angle += Math.PI / 4;

    document.getElementById("status").textContent =
        sw.name + " ACTIVATED";

}

// ==================================
// BACKGROUND
// ==================================

function drawBackground() {

    const gradient = ctx.createLinearGradient(
        0, 0, 0, 550
    );

    gradient.addColorStop(0, "#75502f");
    gradient.addColorStop(1, "#b68a52");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 900, 550);

    ctx.fillStyle = "#63452b";

    for (let x = 0; x < 900; x += 150) {
        ctx.fillRect(x, 0, 5, 490);
    }

    ctx.fillStyle = "#392719";
    ctx.fillRect(0, 55, 900, 14);
    ctx.fillRect(0, 90, 900, 8);

    drawSilo(100, 120, 125, 330);
    drawSilo(385, 120, 125, 330);
    drawSilo(670, 120, 125, 330);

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

    drawWarning(35, 140);
    drawWarning(835, 140);

    // Floor
    ctx.fillStyle = "#49301e";
    ctx.fillRect(0, 490, 900, 60);

    ctx.fillStyle = "#d49b45";
    ctx.fillRect(0, 480, 900, 10);

    ctx.strokeStyle = "#e5bd72";
    ctx.lineWidth = 3;

    for (let x = 30; x < 900; x += 100) {
        ctx.beginPath();
        ctx.moveTo(x, 520);
        ctx.lineTo(x + 35, 520);
        ctx.stroke();
    }

}

// ==================================
// SILO
// ==================================

function drawSilo(x, y, width, height) {

    const gradient = ctx.createLinearGradient(
        x, 0, x + width, 0
    );

    gradient.addColorStop(0, "#625b4b");
    gradient.addColorStop(0.5, "#c0b59a");
    gradient.addColorStop(1, "#6b6251");

    ctx.fillStyle = gradient;
    ctx.fillRect(x, y, width, height);

    ctx.fillStyle = "#40382d";

    ctx.beginPath();
    ctx.ellipse(
        x + width / 2, y,
        width / 2, 22,
        0, 0, Math.PI * 2
    );
    ctx.fill();

    ctx.fillStyle = "#d4a348";

    ctx.fillRect(
        x + 12,
        y + height - 80,
        width - 24,
        65
    );

    ctx.strokeStyle = "#40382d";
    ctx.lineWidth = 4;

    for (let i = 60; i < height; i += 70) {

        ctx.beginPath();
        ctx.moveTo(x, y + i);
        ctx.lineTo(x + width, y + i);
        ctx.stroke();

    }

    ctx.strokeStyle = "#30271d";
    ctx.strokeRect(x, y, width, height);

}

// ==================================
// PLATFORM
// ==================================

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

// ==================================
// PIPE
// ==================================

function drawPipe(x, y, width) {

    ctx.fillStyle = "#5d625e";
    ctx.fillRect(x, y, width, 15);

    ctx.fillStyle = "#b8b8a9";
    ctx.fillRect(x, y, width, 4);

    ctx.strokeStyle = "#282a27";
    ctx.strokeRect(x, y, width, 15);

}

// ==================================
// WARNING SIGN
// ==================================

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

// ==================================
// CHRONOGRAPH DIAL
// ==================================

function drawSwitch(sw) {

    ctx.save();

    // Outer metal circle
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, sw.radius + 7, 0, Math.PI * 2);

    ctx.fillStyle = "#49301e";
    ctx.fill();

    ctx.strokeStyle = "#d6a653";
    ctx.lineWidth = 5;
    ctx.stroke();

    // Inner dial
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);

    ctx.fillStyle = "#b8a27d";
    ctx.fill();

    ctx.strokeStyle = "#42352a";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Dial markings
    for (let i = 0; i < 12; i++) {

        const angle = (i / 12) * Math.PI * 2;

        const x1 = sw.x + Math.cos(angle) * 23;
        const y1 = sw.y + Math.sin(angle) * 23;

        const x2 = sw.x + Math.cos(angle) * 30;
        const y2 = sw.y + Math.sin(angle) * 30;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);

        ctx.strokeStyle = "#49301e";
        ctx.lineWidth = 3;
        ctx.stroke();

    }

    // Rotating lap-hand
    ctx.translate(sw.x, sw.y);
    ctx.rotate(sw.angle);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -25);

    ctx.strokeStyle = sw.active ? "#2e8b57" : "#8b2525";
    ctx.lineWidth = 4;
    ctx.stroke();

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

    ctx.fillText(
        sw.name,
        sw.x,
        sw.y + 58
    );

    ctx.textAlign = "left";

}

// ==================================
// DRAW ALL SWITCHES
// ==================================

function drawSwitches() {

    switches.forEach(sw => {
        drawSwitch(sw);
    });

}

// ==================================
// PLAYER
// ==================================

function drawPlayer() {

    ctx.save();

    let bounce = player.walking
        ? Math.sin(player.frame) * 2
        : 0;

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.3)";

    ctx.beginPath();
    ctx.ellipse(
        player.x + 15,
        player.y + 43,
        17, 5, 0, 0, Math.PI * 2
    );
    ctx.fill();

    // Legs
    ctx.fillStyle = "#263d32";

    ctx.fillRect(
        player.x + 5,
        player.y + 25 + bounce,
        8, 14
    );

    ctx.fillRect(
        player.x + 18,
        player.y + 25 - bounce,
        8, 14
    );

    // Boots
    ctx.fillStyle = "#30251c";

    ctx.fillRect(
        player.x + 3,
        player.y + 36 + bounce,
        11, 5
    );

    ctx.fillRect(
        player.x + 17,
        player.y + 36 - bounce,
        11, 5
    );

    // Body
    ctx.fillStyle = "#365b42";
    ctx.fillRect(
        player.x + 3,
        player.y + 12,
        25, 20
    );

    // Vest
    ctx.fillStyle = "#e2a83b";
    ctx.fillRect(
        player.x + 10,
        player.y + 13,
        10, 17
    );

    // Head
    ctx.fillStyle = "#d9a16d";
    ctx.fillRect(
        player.x + 8,
        player.y,
        16, 14
    );

    // Helmet
    ctx.fillStyle = "#e9bd32";

    ctx.fillRect(
        player.x + 5,
        player.y - 5,
        22, 6
    );

    ctx.fillRect(
        player.x + 9,
        player.y - 10,
        14, 6
    );

    // Eyes
    ctx.fillStyle = "#241a12";

    if (player.direction === "right") {
        ctx.fillRect(player.x + 20, player.y + 5, 3, 3);
    } else {
        ctx.fillRect(player.x + 8, player.y + 5, 3, 3);
    }

    ctx.restore();

}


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

    if (player.walking) {

        player.animationTimer++;

        if (player.animationTimer >= 5) {
            player.frame += 0.5;
            player.animationTimer = 0;
        }

    }

    player.x = Math.max(
        5,
        Math.min(canvas.width - player.width - 5, player.x)
    );

    player.y = Math.max(
        100,
        Math.min(canvas.height - player.height - 60, player.y)
    );

}


function updateHUD() {

    document.getElementById("level").textContent =
        "LEVEL: " + currentLevel;

    document.getElementById("score").textContent =
        "SCORE: " + score;

}


function drawGame() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawBackground();

    drawSwitches();

    drawPlayer();

    updateHUD();

}


function gameLoop() {

    updatePlayer();

    drawGame();

    requestAnimationFrame(gameLoop);

}

gameLoop();




