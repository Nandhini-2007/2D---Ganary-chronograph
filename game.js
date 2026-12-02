
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Game variables
let currentLevel = 1;
let score = 0;

// Player
const player = {
    x: 100,
    y: 430,
    width: 30,
    height: 40,
    speed: 4
};

// Keyboard controls
const keys = {};

document.addEventListener("keydown", (e) => {
    keys[e.key] = true;
});

document.addEventListener("keyup", (e) => {
    keys[e.key] = false;
});

// Draw background
function drawBackground() {

    ctx.fillStyle = "#b68a52";
    ctx.fillRect(0, 0, 900, 550);

    // Floor
    ctx.fillStyle = "#654321";
    ctx.fillRect(0, 490, 900, 60);

    // Back wall
    ctx.fillStyle = "#876039";
    ctx.fillRect(0, 0, 900, 120);

    // Grain elevator structures
    drawSilo(120, 100, 120, 350);
    drawSilo(390, 100, 120, 350);
    drawSilo(660, 100, 120, 350);

    // Conveyor belts
    ctx.fillStyle = "#49301c";
    ctx.fillRect(220, 300, 180, 18);
    ctx.fillRect(500, 300, 180, 18);

    // Ground decoration
    ctx.fillStyle = "#d49b45";
    ctx.fillRect(0, 470, 900, 20);
}

// Draw silo
function drawSilo(x, y, width, height) {

    ctx.fillStyle = "#a9a18a";
    ctx.fillRect(x, y, width, height);

    ctx.fillStyle = "#756b57";
    ctx.fillRect(x + 10, y + 10, width - 20, height - 20);

    ctx.fillStyle = "#d6b36c";
    ctx.fillRect(x + 15, y + height - 70,
                 width - 30, 50);

    ctx.strokeStyle = "#473b2b";
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, width, height);
}

// Draw player
function drawPlayer() {

    ctx.fillStyle = "#293b32";
    ctx.fillRect(
        player.x,
        player.y,
        player.width,
        player.height
    );

    ctx.fillStyle = "#f1c27d";
    ctx.fillRect(
        player.x + 6,
        player.y - 12,
        18,
        15
    );
}

// Player movement
function updatePlayer() {

    if (keys["ArrowLeft"]) {
        player.x -= player.speed;
    }

    if (keys["ArrowRight"]) {
        player.x += player.speed;
    }

    if (keys["ArrowUp"]) {
        player.y -= player.speed;
    }

    if (keys["ArrowDown"]) {
        player.y += player.speed;
    }

    // Screen boundaries
    player.x = Math.max(
        0,
        Math.min(900 - player.width, player.x)
    );

    player.y = Math.max(
        0,
        Math.min(490 - player.height, player.y)
    );
}

// Update HUD
function updateHUD() {

    document.getElementById("level").textContent =
        "LEVEL: " + currentLevel;

    document.getElementById("score").textContent =
        "SCORE: " + score;

    document.getElementById("status").textContent =
        "STATUS: PLAYING";
}

// Main game drawing
function drawGame() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawBackground();
    drawPlayer();
    updateHUD();
}

// Game loop
function gameLoop() {

    updatePlayer();
    drawGame();

    requestAnimationFrame(gameLoop);
}

// Start game
gameLoop();

