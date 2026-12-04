
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// UI elements
const levelText = document.getElementById("level");
const scoreText = document.getElementById("score");
const statusText = document.getElementById("status");
const timerText = document.getElementById("timer");
const tutorialText = document.getElementById("tutorialText");
const restartButton = document.getElementById("restartButton");
const level2Button = document.getElementById("level2Button");

// Game settings
const WIDTH = canvas.width;
const HEIGHT = canvas.height;

let currentLevel = 1;
let score = 0;
let timeLeft = 120;
let timerInterval = null;

let gameOver = false;
let levelCompleted = false;
let gameStarted = false;

let tutorialStep = 0;
let synchronizedRelays = 0;

let masterBeat = 0;
let beatTimer = 0;

// Player
const player = {
    x: 60,
    y: 430,
    width: 35,
    height: 50,
    speed: 4,
    color: "#f4c542"
};

// Level 1 relay positions
const level1SwitchSettings = [
    { x: 285, y: 230, targetAngle: Math.PI / 2 },
    { x: 570, y: 230, targetAngle: Math.PI },
    { x: 800, y: 380, targetAngle: Math.PI * 1.5 }
];

// Level 2 relay positions
const level2SwitchSettings = [
    { x: 200, y: 230, targetAngle: Math.PI * 0.75 },
    { x: 430, y: 230, targetAngle: Math.PI * 1.25 },
    { x: 650, y: 230, targetAngle: Math.PI * 1.75 }
];

let switches = [];

function createSwitches(settings) {
    return settings.map((item, index) => ({
        x: item.x,
        y: item.y,
        radius: 35,
        angle: 0,
        targetAngle: item.targetAngle,
        rotations: 0,
        synchronized: false,
        name: `RELAY ${index + 1}`
    }));
}

function loadLevelSettings() {
    if (currentLevel === 1) {
        switches = createSwitches(level1SwitchSettings);
    } else {
        switches = createSwitches(level2SwitchSettings);
    }
}

// Tutorial instructions
const tutorialInstructions = [
    "Move your player to the right to begin.",
    "Synchronize RELAY 1.",
    "Synchronize RELAY 2.",
    "Synchronize RELAY 3.",
    "All relays synchronized!"
];

function updateTutorialPanel() {
    if (tutorialText) {
        if (currentLevel === 1) {
            tutorialText.textContent =
                tutorialInstructions[Math.min(tutorialStep, 4)];
        } else {
            tutorialText.textContent =
                "Level 2: Synchronize all three relays before time runs out!";
        }
    }
}

// Timer
function startTimer() {
    clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        if (gameOver || levelCompleted) return;

        // Timer begins after the player starts moving in Level 1.
        // Level 2 timer starts immediately.
        if (currentLevel === 2 || tutorialStep > 0) {
            timeLeft--;

            if (timerText) {
                timerText.textContent = `TIME LEFT: ${timeLeft}`;
            }

            if (timeLeft <= 0) {
                endGame(false);
            }
        }
    }, 1000);
}

// Start Level 2
function startLevel2() {
    clearInterval(timerInterval);

    currentLevel = 2;
    score = score;
    timeLeft = 90;

    gameOver = false;
    levelCompleted = false;
    gameStarted = true;

    tutorialStep = 1;
    synchronizedRelays = 0;

    player.x = 60;
    player.y = 430;

    masterBeat = 0;
    beatTimer = 0;

    loadLevelSettings();

    if (levelText) levelText.textContent = "LEVEL: 2";
    if (scoreText) scoreText.textContent = `SCORE: ${score}`;
    if (statusText) statusText.textContent = "Level 2: High Pressure Finale";
    if (timerText) timerText.textContent = "TIME LEFT: 90";

    if (level2Button) level2Button.style.display = "none";
    if (restartButton) restartButton.style.display = "inline-block";

    updateTutorialPanel();
    startTimer();
}

// End game
function endGame(won) {
    clearInterval(timerInterval);

    if (won) {
        levelCompleted = true;
        gameOver = false;

        if (currentLevel === 1) {
            if (statusText) {
                statusText.textContent = "LEVEL 1 COMPLETED!";
            }

            if (tutorialText) {
                tutorialText.textContent =
                    "Excellent! You completed the tutorial. Start Level 2!";
            }

            if (level2Button) {
                level2Button.style.display = "inline-block";
            }
        } else {
            if (statusText) {
                statusText.textContent = "GAME COMPLETED!";
            }

            if (tutorialText) {
                tutorialText.textContent =
                    "Congratulations! You completed both levels!";
            }

            if (level2Button) {
                level2Button.style.display = "none";
            }
        }
    } else {
        gameOver = true;
        levelCompleted = false;

        if (statusText) {
            statusText.textContent = "TIME UP! GAME OVER";
        }

        if (tutorialText) {
            tutorialText.textContent =
                "Time ran out. Press RESTART LEVEL to try again.";
        }

        if (level2Button) {
            level2Button.style.display = "none";
        }
    }
}

// Restart current level
function restartLevel() {
    clearInterval(timerInterval);

    gameOver = false;
    levelCompleted = false;
    gameStarted = false;

    tutorialStep = 0;
    synchronizedRelays = 0;

    timeLeft = currentLevel === 1 ? 120 : 90;

    player.x = 60;
    player.y = 430;

    masterBeat = 0;
    beatTimer = 0;

    loadLevelSettings();

    if (levelText) {
        levelText.textContent = `LEVEL: ${currentLevel}`;
    }

    if (scoreText) {
        scoreText.textContent = `SCORE: ${score}`;
    }

    if (statusText) {
        statusText.textContent =
            currentLevel === 1 ? "Tutorial Level" : "High Pressure Finale";
    }

    if (timerText) {
        timerText.textContent = `TIME LEFT: ${timeLeft}`;
    }

    if (level2Button) {
        level2Button.style.display = "none";
    }

    updateTutorialPanel();
    startTimer();
}

// Player movement
const keys = {};

document.addEventListener("keydown", (event) => {
    keys[event.key.toLowerCase()] = true;

    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(event.key)) {
        event.preventDefault();
    }

    if (event.key === "1") activateSwitch(0);
    if (event.key === "2") activateSwitch(1);
    if (event.key === "3") activateSwitch(2);
});

document.addEventListener("keyup", (event) => {
    keys[event.key.toLowerCase()] = false;
});

function updatePlayer() {
    if (gameOver || levelCompleted) return;

    if (keys["arrowright"] || keys["d"]) {
        player.x += player.speed;
    }

    if (keys["arrowleft"] || keys["a"]) {
        player.x -= player.speed;
    }

    if (keys["arrowup"] || keys["w"]) {
        player.y -= player.speed;
    }

    if (keys["arrowdown"] || keys["s"]) {
        player.y += player.speed;
    }

    player.x = Math.max(0, Math.min(WIDTH - player.width, player.x));
    player.y = Math.max(0, Math.min(HEIGHT - player.height, player.y));

    if (currentLevel === 1 && tutorialStep === 0 && player.x >= 140) {
        tutorialStep = 1;
        gameStarted = true;
        updateTutorialPanel();
    }
}

// Relay activation
function activateSwitch(index) {
    if (gameOver || levelCompleted) return;

    if (currentLevel === 1 && tutorialStep === 0) {
        if (statusText) {
            statusText.textContent = "Move right first to begin the tutorial!";
        }
        return;
    }

    const relay = switches[index];

    if (!relay || relay.synchronized) return;

    // In Level 1, relays must be activated in order.
    if (currentLevel === 1 && index !== tutorialStep - 1) {
        if (statusText) {
            statusText.textContent =
                `Synchronize RELAY ${tutorialStep} first!`;
        }
        return;
    }

    relay.rotations++;
    relay.angle += Math.PI / 4;

    if (relay.angle >= Math.PI * 2) {
        relay.angle -= Math.PI * 2;
    }

    const difference = Math.abs(relay.angle - relay.targetAngle);
    const circularDifference = Math.min(
        difference,
        Math.PI * 2 - difference
    );

    if (circularDifference < 0.01) {
        relay.synchronized = true;
        synchronizedRelays++;
        score += 100;

        if (scoreText) {
            scoreText.textContent = `SCORE: ${score}`;
        }

        if (statusText) {
            statusText.textContent = `${relay.name} SYNCHRONIZED!`;
        }

        if (currentLevel === 1) {
            tutorialStep++;
            updateTutorialPanel();
        }

        if (synchronizedRelays === 3) {
            endGame(true);
        }
    } else {
        if (statusText) {
            statusText.textContent = `${relay.name}: Keep rotating!`;
        }
    }
}

// Mouse controls
canvas.addEventListener("click", (event) => {
    const rect = canvas.getBoundingClientRect();

    const mouseX = (event.clientX - rect.left) * (canvas.width / rect.width);
    const mouseY = (event.clientY - rect.top) * (canvas.height / rect.height);

    switches.forEach((relay, index) => {
        const dx = mouseX - relay.x;
        const dy = mouseY - relay.y;

        if (Math.sqrt(dx * dx + dy * dy) <= relay.radius + 10) {
            activateSwitch(index);
        }
    });
});

// Background
function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);

    if (currentLevel === 1) {
        gradient.addColorStop(0, "#253b35");
        gradient.addColorStop(1, "#9b7846");
    } else {
        gradient.addColorStop(0, "#151c2c");
        gradient.addColorStop(1, "#4b3042");
    }

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Grain elevator walls
    ctx.fillStyle = currentLevel === 1 ? "#755b3e" : "#3a3548";
    ctx.fillRect(0, 350, WIDTH, 200);

    // Floor
    ctx.fillStyle = currentLevel === 1 ? "#b18a50" : "#655064";
    ctx.fillRect(0, 490, WIDTH, 60);

    // Background silo structures
    for (let i = 0; i < 5; i++) {
        const x = 30 + i * 185;

        ctx.fillStyle = currentLevel === 1 ? "#536c5c" : "#383e59";
        ctx.fillRect(x, 90, 110, 260);

        ctx.fillStyle = currentLevel === 1 ? "#81977a" : "#6b587b";
        ctx.fillRect(x + 12, 105, 86, 230);

        ctx.fillStyle = currentLevel === 1 ? "#344c40" : "#242b42";
        ctx.fillRect(x + 25, 125, 60, 210);
    }

    // Decorative floor lines
    ctx.strokeStyle = currentLevel === 1 ? "#d4b16d" : "#98728d";
    ctx.lineWidth = 2;

    for (let x = 0; x < WIDTH; x += 60) {
        ctx.beginPath();
        ctx.moveTo(x, 490);
        ctx.lineTo(x + 30, 550);
        ctx.stroke();
    }

    // Level 2 warning lights
    if (currentLevel === 2) {
        for (let i = 0; i < 6; i++) {
            ctx.fillStyle = "#ff5555";
            ctx.beginPath();
            ctx.arc(70 + i * 150, 65, 5, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

// Player drawing
function drawPlayer() {
    // Body
    ctx.fillStyle = player.color;
    ctx.fillRect(player.x, player.y, player.width, player.height);

    // Head
    ctx.fillStyle = "#f1c7a0";
    ctx.beginPath();
    ctx.arc(player.x + 17, player.y - 8, 14, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = "#222";
    ctx.fillRect(player.x + 10, player.y - 11, 3, 3);
    ctx.fillRect(player.x + 21, player.y - 11, 3, 3);

    // Legs
    ctx.fillStyle = "#292929";
    ctx.fillRect(player.x + 4, player.y + 45, 10, 12);
    ctx.fillRect(player.x + 21, player.y + 45, 10, 12);
}

// Master beat
function drawMasterBeat() {
    ctx.fillStyle = "#f7d65a";
    ctx.font = "bold 18px Arial";
    ctx.fillText("MASTER BEAT", 20, 35);

    const beatX = 170 + masterBeat * 90;

    ctx.fillStyle = "#f7d65a";
    ctx.beginPath();
    ctx.arc(beatX, 29, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#fff1a8";
    ctx.beginPath();
    ctx.moveTo(170, 50);
    ctx.lineTo(800, 50);
    ctx.stroke();
}

// Relay drawing
function drawSwitches() {
    switches.forEach((relay) => {
        // Outer ring
        ctx.beginPath();
        ctx.arc(relay.x, relay.y, relay.radius, 0, Math.PI * 2);
        ctx.fillStyle = relay.synchronized ? "#35c96b" : "#303b46";
        ctx.fill();

        ctx.lineWidth = 5;
        ctx.strokeStyle = relay.synchronized ? "#a7ffc2" : "#e8bd55";
        ctx.stroke();

        // Rotating hand
        ctx.save();
        ctx.translate(relay.x, relay.y);
        ctx.rotate(relay.angle);

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -25);
        ctx.stroke();

        ctx.restore();

        // Center
        ctx.fillStyle = "#f7d65a";
        ctx.beginPath();
        ctx.arc(relay.x, relay.y, 6, 0, Math.PI * 2);
        ctx.fill();

        // Relay label
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 13px Arial";
        ctx.textAlign = "center";
        ctx.fillText(relay.name, relay.x, relay.y + 55);

        if (relay.synchronized) {
            ctx.fillStyle = "#a7ffc2";
            ctx.fillText("READY", relay.x, relay.y + 72);
        }

        ctx.textAlign = "left";
    });
}

// Draw game information
function drawGameTitle() {
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 23px Arial";
    ctx.fillText("GRANARY CHRONOGRAPH", 300, 35);

    ctx.font = "14px Arial";
    ctx.fillStyle = "#f7d65a";
    ctx.fillText(
        currentLevel === 1 ? "TUTORIAL LEVEL" : "HIGH PRESSURE FINALE",
        375,
        65
    );
}

// End screen
function drawEndScreen() {
    if (!gameOver && !levelCompleted) return;

    ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.textAlign = "center";

    if (gameOver) {
        ctx.fillStyle = "#ff6565";
        ctx.font = "bold 42px Arial";
        ctx.fillText("TIME UP!", WIDTH / 2, 235);

        ctx.fillStyle = "#ffffff";
        ctx.font = "22px Arial";
        ctx.fillText("Press RESTART LEVEL to try again", WIDTH / 2, 285);
    } else if (currentLevel === 1) {
        ctx.fillStyle = "#8cffad";
        ctx.font = "bold 36px Arial";
        ctx.fillText("LEVEL 1 COMPLETED!", WIDTH / 2, 235);

        ctx.fillStyle = "#ffffff";
        ctx.font = "20px Arial";
        ctx.fillText("Start Level 2 for the final challenge", WIDTH / 2, 285);
    } else {
        ctx.fillStyle = "#8cffad";
        ctx.font = "bold 38px Arial";
        ctx.fillText("GAME COMPLETED!", WIDTH / 2, 235);

        ctx.fillStyle = "#ffffff";
        ctx.font = "20px Arial";
        ctx.fillText("You completed both levels!", WIDTH / 2, 285);
    }

    ctx.textAlign = "left";
}

// Game update
function update() {
    if (!gameOver && !levelCompleted) {
        updatePlayer();

        beatTimer++;

        if (beatTimer >= 60) {
            beatTimer = 0;
            masterBeat = (masterBeat + 1) % 7;
        }
    }
}

// Main drawing function
function draw() {
    drawBackground();
    drawGameTitle();
    drawMasterBeat();
    drawSwitches();
    drawPlayer();
    drawEndScreen();
}

// Main game loop
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// Initialize game
function initializeGame() {
    loadLevelSettings();

    if (level2Button) {
        level2Button.style.display = "none";
        level2Button.addEventListener("click", startLevel2);
    }

    if (restartButton) {
        restartButton.addEventListener("click", restartLevel);
    }

    if (levelText) levelText.textContent = "LEVEL: 1";
    if (scoreText) scoreText.textContent = "SCORE: 0";
    if (statusText) statusText.textContent = "Tutorial Level";
    if (timerText) timerText.textContent = "TIME LEFT: 120";

    updateTutorialPanel();
    startTimer();
    gameLoop();
}

initializeGame();








