
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// HTML elements
const levelText = document.getElementById("level");
const scoreText = document.getElementById("score");
const statusText = document.getElementById("status");
const timerText = document.getElementById("timer");
const tutorialText = document.getElementById("tutorialText");
const tutorialProgress = document.getElementById("tutorialProgress");
const tutorialTitle = document.getElementById("tutorialTitle");
const restartButton = document.getElementById("restartButton");
const level2Button = document.getElementById("level2Button");

// Canvas settings
const WIDTH = canvas.width;
const HEIGHT = canvas.height;

// Game variables
let currentLevel = 1;
let score = 0;
let timeLeft = 120;
let timerInterval = null;

let gameOver = false;
let levelCompleted = false;

let tutorialStep = 0;
let synchronizedRelays = 0;

let masterBeat = 0;
let beatTimer = 0;

let endMessage = "";

// Player
const player = {
    x: 60,
    y: 430,
    width: 35,
    height: 50,
    speed: 4,
    color: "#f4c542"
};

// Level 1 relay settings
const level1SwitchSettings = [
    { x: 285, y: 230, targetAngle: Math.PI / 2 },
    { x: 570, y: 230, targetAngle: Math.PI },
    { x: 800, y: 380, targetAngle: Math.PI * 1.5 }
];

// Level 2 relay settings
const level2SwitchSettings = [
    { x: 200, y: 230, targetAngle: Math.PI * 0.75 },
    { x: 430, y: 230, targetAngle: Math.PI * 1.25 },
    { x: 650, y: 230, targetAngle: Math.PI * 1.75 }
];

let switches = [];

// Create relay switches
function createSwitches(settings) {
    return settings.map((item, index) => ({
        x: item.x,
        y: item.y,
        radius: 35,
        angle: 0,
        targetAngle: item.targetAngle,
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

// =================================
// PHASE 10: MOVING AUGER OBSTACLES
// =================================

let obstacles = [];

function createObstacles() {
    obstacles = [
        {
            x: 250,
            y: 445,
            width: 65,
            height: 45,
            speed: 2.5,
            direction: 1
        },
        {
            x: 520,
            y: 385,
            width: 65,
            height: 45,
            speed: 3,
            direction: -1
        },
        {
            x: 760,
            y: 445,
            width: 65,
            height: 45,
            speed: 2,
            direction: -1
        }
    ];
}

// Move obstacles
function updateObstacles() {
    if (currentLevel !== 2 || gameOver || levelCompleted) {
        return;
    }

    obstacles.forEach((obstacle) => {
        obstacle.x += obstacle.speed * obstacle.direction;

        // Reverse direction at screen edges
        if (obstacle.x <= 0) {
            obstacle.direction = 1;
        }

        if (obstacle.x + obstacle.width >= WIDTH) {
            obstacle.direction = -1;
        }
    });

    checkObstacleCollision();
}

// Collision detection
function checkObstacleCollision() {
    for (const obstacle of obstacles) {
        const collision =
            player.x < obstacle.x + obstacle.width &&
            player.x + player.width > obstacle.x &&
            player.y < obstacle.y + obstacle.height &&
            player.y + player.height > obstacle.y;

        if (collision) {
            endGame(false, "collision");
            return;
        }
    }
}

// Draw auger hopper obstacle
function drawObstacles() {
    if (currentLevel !== 2) return;

    obstacles.forEach((obstacle) => {
        // Hopper body
        ctx.fillStyle = "#555b63";
        ctx.fillRect(
            obstacle.x,
            obstacle.y,
            obstacle.width,
            obstacle.height
        );

        // Top section
        ctx.fillStyle = "#8c9299";
        ctx.fillRect(
            obstacle.x - 5,
            obstacle.y,
            obstacle.width + 10,
            10
        );

        // Warning stripes
        ctx.fillStyle = "#f5c542";

        for (let i = 0; i < 3; i++) {
            ctx.save();

            ctx.translate(
                obstacle.x + 12 + i * 22,
                obstacle.y + 13
            );

            ctx.rotate(-0.5);

            ctx.fillRect(0, 0, 8, 27);

            ctx.restore();
        }

        // Auger wheel
        ctx.fillStyle = "#252b32";
        ctx.beginPath();

        ctx.arc(
            obstacle.x + obstacle.width / 2,
            obstacle.y + obstacle.height,
            13,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.strokeStyle = "#e5b84c";
        ctx.lineWidth = 3;

        ctx.beginPath();

        ctx.arc(
            obstacle.x + obstacle.width / 2,
            obstacle.y + obstacle.height,
            9,
            0,
            Math.PI * 2
        );

        ctx.stroke();

        // Danger label
        ctx.fillStyle = "#ff6868";
        ctx.font = "bold 10px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            "DANGER",
            obstacle.x + obstacle.width / 2,
            obstacle.y - 7
        );

        ctx.textAlign = "left";
    });
}

// =================================
// TUTORIAL
// =================================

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
                "Avoid moving auger hoppers and synchronize all relays!";
        }
    }

    if (tutorialTitle) {
        tutorialTitle.textContent =
            currentLevel === 1
                ? "LEVEL 1 - TUTORIAL ROOM"
                : "LEVEL 2 - HIGH PRESSURE FINALE";
    }

    if (tutorialProgress) {
        tutorialProgress.textContent =
            `Tutorial Progress: ${synchronizedRelays} / 3`;
    }
}

// =================================
// TIMER
// =================================

function startTimer() {
    clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        if (gameOver || levelCompleted) return;

        if (currentLevel === 2 || tutorialStep > 0) {
            timeLeft--;

            if (timerText) {
                timerText.textContent = `TIME LEFT: ${timeLeft}`;
            }

            if (timeLeft <= 0) {
                endGame(false, "time");
            }
        }
    }, 1000);
}

// =================================
// LEVEL 2
// =================================

function startLevel2() {
    clearInterval(timerInterval);

    currentLevel = 2;
    timeLeft = 90;

    gameOver = false;
    levelCompleted = false;

    tutorialStep = 1;
    synchronizedRelays = 0;

    player.x = 60;
    player.y = 430;

    masterBeat = 0;
    beatTimer = 0;

    loadLevelSettings();
    createObstacles();

    if (levelText) levelText.textContent = "LEVEL: 2";
    if (scoreText) scoreText.textContent = `SCORE: ${score}`;
    if (statusText) statusText.textContent = "Avoid the moving hoppers!";
    if (timerText) timerText.textContent = "TIME LEFT: 90";

    if (level2Button) {
        level2Button.style.display = "none";
    }

    updateTutorialPanel();
    startTimer();
}

// =================================
// WIN AND LOSE
// =================================

function endGame(won, reason = "time") {
    clearInterval(timerInterval);

    if (won) {
        levelCompleted = true;
        gameOver = false;

        if (currentLevel === 1) {
            endMessage = "LEVEL 1 COMPLETED!";

            if (statusText) {
                statusText.textContent = "LEVEL 1 COMPLETED!";
            }

            if (tutorialText) {
                tutorialText.textContent =
                    "Great work! Start Level 2 for the final challenge.";
            }

            if (level2Button) {
                level2Button.style.display = "inline-block";
            }
        } else {
            endMessage = "GAME COMPLETED!";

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

        if (reason === "collision") {
            endMessage = "YOU HIT AN AUGER HOPPER!";

            if (statusText) {
                statusText.textContent = "OBSTACLE COLLISION!";
            }

            if (tutorialText) {
                tutorialText.textContent =
                    "You hit a moving hopper! Restart and avoid it.";
            }
        } else {
            endMessage = "TIME UP!";

            if (statusText) {
                statusText.textContent = "TIME UP! GAME OVER";
            }

            if (tutorialText) {
                tutorialText.textContent =
                    "Time ran out. Press RESTART LEVEL to try again.";
            }
        }

        if (level2Button) {
            level2Button.style.display = "none";
        }
    }
}

// =================================
// RESTART LEVEL
// =================================

function restartLevel() {
    clearInterval(timerInterval);

    gameOver = false;
    levelCompleted = false;

    tutorialStep = 0;
    synchronizedRelays = 0;

    timeLeft = currentLevel === 1 ? 120 : 90;

    player.x = 60;
    player.y = 430;

    masterBeat = 0;
    beatTimer = 0;

    loadLevelSettings();

    if (currentLevel === 2) {
        createObstacles();
    } else {
        obstacles = [];
    }

    if (levelText) {
        levelText.textContent = `LEVEL: ${currentLevel}`;
    }

    if (scoreText) {
        scoreText.textContent = `SCORE: ${score}`;
    }

    if (statusText) {
        statusText.textContent =
            currentLevel === 1 ? "Tutorial Level" : "Avoid the moving hoppers!";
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

// =================================
// PLAYER CONTROLS
// =================================

const keys = {};

document.addEventListener("keydown", (event) => {
    keys[event.key.toLowerCase()] = true;

    if (
        ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "]
        .includes(event.key)
    ) {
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

    player.x = Math.max(
        0,
        Math.min(WIDTH - player.width, player.x)
    );

    player.y = Math.max(
        0,
        Math.min(HEIGHT - player.height, player.y)
    );

    if (currentLevel === 1 && tutorialStep === 0 && player.x >= 140) {
        tutorialStep = 1;
        updateTutorialPanel();
    }
}

// =================================
// RELAY ACTIVATION
// =================================

function activateSwitch(index) {
    if (gameOver || levelCompleted) return;

    if (currentLevel === 1 && tutorialStep === 0) {
        if (statusText) {
            statusText.textContent = "Move right first to begin!";
        }
        return;
    }

    const relay = switches[index];

    if (!relay || relay.synchronized) return;

    // Level 1 requires relay order
    if (currentLevel === 1 && index !== tutorialStep - 1) {
        if (statusText) {
            statusText.textContent =
                `Synchronize RELAY ${tutorialStep} first!`;
        }
        return;
    }

    // Rotate relay by 45 degrees
    relay.angle += Math.PI / 4;

    if (relay.angle >= Math.PI * 2) {
        relay.angle -= Math.PI * 2;
    }

    const difference = Math.abs(
        relay.angle - relay.targetAngle
    );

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
        }

        updateTutorialPanel();

        if (synchronizedRelays === 3) {
            endGame(true);
        }
    } else {
        if (statusText) {
            statusText.textContent =
                `${relay.name}: Keep rotating!`;
        }
    }
}

// =================================
// MOUSE CONTROLS
// =================================

canvas.addEventListener("click", (event) => {
    const rect = canvas.getBoundingClientRect();

    const mouseX =
        (event.clientX - rect.left) * (canvas.width / rect.width);

    const mouseY =
        (event.clientY - rect.top) * (canvas.height / rect.height);

    switches.forEach((relay, index) => {
        const dx = mouseX - relay.x;
        const dy = mouseY - relay.y;

        if (
            Math.sqrt(dx * dx + dy * dy) <= relay.radius + 10
        ) {
            activateSwitch(index);
        }
    });
});

// =================================
// BACKGROUND
// =================================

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

    // Walls
    ctx.fillStyle = currentLevel === 1 ? "#755b3e" : "#3a3548";
    ctx.fillRect(0, 350, WIDTH, 200);

    // Floor
    ctx.fillStyle = currentLevel === 1 ? "#b18a50" : "#655064";
    ctx.fillRect(0, 490, WIDTH, 60);

    // Silos
    for (let i = 0; i < 5; i++) {
        const x = 30 + i * 185;

        ctx.fillStyle = currentLevel === 1 ? "#536c5c" : "#383e59";
        ctx.fillRect(x, 90, 110, 260);

        ctx.fillStyle = currentLevel === 1 ? "#81977a" : "#6b587b";
        ctx.fillRect(x + 12, 105, 86, 230);

        ctx.fillStyle = currentLevel === 1 ? "#344c40" : "#242b42";
        ctx.fillRect(x + 25, 125, 60, 210);
    }

    // Floor lines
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

// =================================
// PLAYER DRAWING
// =================================

function drawPlayer() {
    // Body
    ctx.fillStyle = player.color;
    ctx.fillRect(
        player.x,
        player.y,
        player.width,
        player.height
    );

    // Head
    ctx.fillStyle = "#f1c7a0";

    ctx.beginPath();
    ctx.arc(
        player.x + 17,
        player.y - 8,
        14,
        0,
        Math.PI * 2
    );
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

// =================================
// MASTER BEAT
// =================================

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

// =================================
// RELAY DRAWING
// =================================

function drawSwitches() {
    switches.forEach((relay) => {
        // Outer ring
        ctx.beginPath();
        ctx.arc(
            relay.x,
            relay.y,
            relay.radius,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = relay.synchronized ? "#35c96b" : "#303b46";
        ctx.fill();

        ctx.lineWidth = 5;
        ctx.strokeStyle = relay.synchronized ? "#a7ffc2" : "#e8bd55";
        ctx.stroke();

        // Target marker
        ctx.save();
        ctx.translate(relay.x, relay.y);
        ctx.rotate(relay.targetAngle);

        ctx.strokeStyle = "#46ef88";
        ctx.lineWidth = 3;
        ctx.setLineDash([4, 4]);

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -29);
        ctx.stroke();

        ctx.setLineDash([]);
        ctx.restore();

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

        // Label
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 13px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            relay.name,
            relay.x,
            relay.y + 55
        );

        if (relay.synchronized) {
            ctx.fillStyle = "#a7ffc2";
            ctx.fillText(
                "READY",
                relay.x,
                relay.y + 72
            );
        }

        ctx.textAlign = "left";
    });
}

// =================================
// GAME TITLE
// =================================

function drawGameTitle() {
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 23px Arial";
    ctx.fillText("GRANARY CHRONOGRAPH", 300, 35);

    ctx.font = "14px Arial";
    ctx.fillStyle = "#f7d65a";

    ctx.fillText(
        currentLevel === 1
            ? "TUTORIAL LEVEL"
            : "HIGH PRESSURE FINALE",
        375,
        65
    );
}

// =================================
// END SCREEN
// =================================

function drawEndScreen() {
    if (!gameOver && !levelCompleted) return;

    ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.textAlign = "center";

    if (gameOver) {
        ctx.fillStyle = "#ff6565";
        ctx.font = "bold 34px Arial";

        ctx.fillText(
            endMessage,
            WIDTH / 2,
            235
        );

        ctx.fillStyle = "#ffffff";
        ctx.font = "20px Arial";
        ctx.fillText(
            "Press RESTART LEVEL to try again",
            WIDTH / 2,
            285
        );
    } else if (currentLevel === 1) {
        ctx.fillStyle = "#8cffad";
        ctx.font = "bold 36px Arial";
        ctx.fillText(
            "LEVEL 1 COMPLETED!",
            WIDTH / 2,
            235
        );

        ctx.fillStyle = "#ffffff";
        ctx.font = "20px Arial";
        ctx.fillText(
            "Start Level 2 for the final challenge",
            WIDTH / 2,
            285
        );
    } else {
        ctx.fillStyle = "#8cffad";
        ctx.font = "bold 38px Arial";
        ctx.fillText(
            "GAME COMPLETED!",
            WIDTH / 2,
            235
        );

        ctx.fillStyle = "#ffffff";
        ctx.font = "20px Arial";
        ctx.fillText(
            "You completed both levels!",
            WIDTH / 2,
            285
        );
    }

    ctx.textAlign = "left";
}

// =================================
// UPDATE GAME
// =================================

function update() {
    if (gameOver || levelCompleted) return;

    updatePlayer();
    updateObstacles();

    beatTimer++;

    if (beatTimer >= 60) {
        beatTimer = 0;
        masterBeat = (masterBeat + 1) % 7;
    }
}

// =================================
// DRAW GAME
// =================================

function draw() {
    drawBackground();
    drawGameTitle();
    drawMasterBeat();
    drawObstacles();
    drawSwitches();
    drawPlayer();
    drawEndScreen();
}

// =================================
// GAME LOOP
// =================================

function gameLoop() {
    update();
    draw();

    requestAnimationFrame(gameLoop);
}

// =================================
// INITIALIZE GAME
// =================================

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
    if (statusText) statusText.textContent = "STATUS: READY";
    if (timerText) timerText.textContent = "TIME LEFT: 120";

    updateTutorialPanel();

    startTimer();
    gameLoop();
}

initializeGame();









