
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// ===============================
// GAME VARIABLES
// ===============================

let currentLevel = 1;
let score = 0;

const keys = {};

// ===============================
// PLAYER DETAILS
// ===============================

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

// ===============================
// KEYBOARD CONTROLS
// ===============================

document.addEventListener("keydown", (e) => {

    keys[e.key] = true;

    if (
        ["ArrowUp", "ArrowDown",
         "ArrowLeft", "ArrowRight"].includes(e.key)
    ) {
        e.preventDefault();
    }

});

document.addEventListener("keyup", (e) => {

    keys[e.key] = false;

});

// ===============================
// BACKGROUND DESIGN
// ===============================

function drawBackground() {

    // Main wall
    const gradient = ctx.createLinearGradient(
        0, 0, 0, 550
    );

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

    // Grain silos
    drawSilo(100, 120, 125, 330);
    drawSilo(385, 120, 125, 330);
    drawSilo(670, 120, 125, 330);

    // Metal platforms
    drawPlatform(230, 310, 155);
    drawPlatform(510, 310, 160);

    // Connecting pipes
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

// ===============================
// SILO DESIGN
// ===============================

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

    ctx.ellipse(
        x + width / 2,
        y,
        width / 2,
        22,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Grain section
    ctx.fillStyle = "#d4a348";

    ctx.fillRect(
        x + 12,
        y + height - 80,
        width - 24,
        65
    );

    // Horizontal metal divisions
    ctx.strokeStyle = "#40382d";
    ctx.lineWidth = 4;

    for (let i = 60; i < height; i += 70) {

        ctx.beginPath();

        ctx.moveTo(x, y + i);
        ctx.lineTo(x + width, y + i);

        ctx.stroke();

    }

    // Silo outline
    ctx.strokeStyle = "#30271d";
    ctx.lineWidth = 4;

    ctx.strokeRect(x, y, width, height);

}

// ===============================
// PLATFORM DESIGN
// ===============================

function drawPlatform(x, y, width) {

    ctx.fillStyle = "#514638";

    ctx.fillRect(x, y, width, 14);

    ctx.fillStyle = "#b2a18a";

    ctx.fillRect(x, y, width, 5);

    ctx.strokeStyle = "#29241e";
    ctx.lineWidth = 2;

    for (let i = 0; i < width; i += 20) {

        ctx.strokeRect(x + i, y, 10, 14);

    }

}

// ===============================
// PIPE DESIGN
// ===============================

function drawPipe(x, y, width) {

    ctx.fillStyle = "#5d625e";

    ctx.fillRect(x, y, width, 15);

    ctx.fillStyle = "#b8b8a9";

    ctx.fillRect(x, y, width, 4);

    ctx.strokeStyle = "#282a27";
    ctx.lineWidth = 2;

    ctx.strokeRect(x, y, width, 15);

}

// ===============================
// WARNING SIGN
// ===============================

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

// ===============================
// PLAYER CHARACTER
// ===============================

function drawPlayer() {

    ctx.save();

    // Character shadow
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

    // Walking animation
    let bounce = player.walking
        ? Math.sin(player.frame) * 2
        : 0;

    // Character legs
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

    // Safety boots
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

    ctx.fillRect(
        player.x + 3,
        player.y + 12,
        25,
        20
    );

    // Safety vest
    ctx.fillStyle = "#e2a83b";

    ctx.fillRect(
        player.x + 10,
        player.y + 13,
        10,
        17
    );

    // Head
    ctx.fillStyle = "#d9a16d";

    ctx.fillRect(
        player.x + 8,
        player.y,
        16,
        14
    );

    // Safety helmet
    ctx.fillStyle = "#e9bd32";

    ctx.fillRect(
        player.x + 5,
        player.y - 5,
        22,
        6
    );

    ctx.fillRect(
        player.x + 9,
        player.y - 10,
        14,
        6
    );

    // Face direction
    ctx.fillStyle = "#241a12";

    if (player.direction === "right") {

        ctx.fillRect(
            player.x + 20,
            player.y + 5,
            3,
            3
        );

    } else {

        ctx.fillRect(
            player.x + 8,
            player.y + 5,
            3,
            3
        );

    }

    ctx.restore();

}

// ===============================
// PLAYER MOVEMENT
// ===============================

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

    // Animation speed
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

}

// ===============================
// GAME HUD
// ===============================

function updateHUD() {

    document.getElementById("level").textContent =
        "LEVEL: " + currentLevel;

    document.getElementById("score").textContent =
        "SCORE: " + score;

    document.getElementById("status").textContent =
        "STATUS: PLAYING";

}

// ===============================
// MAIN GAME DRAWING
// ===============================

function drawGame() {

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    drawBackground();

    drawPlayer();

    updateHUD();

}

// ===============================
// GAME LOOP
// ===============================

function gameLoop() {

    updatePlayer();

    drawGame();

    requestAnimationFrame(gameLoop);

}

// ===============================
// START GAME
// ===============================

gameLoop();



