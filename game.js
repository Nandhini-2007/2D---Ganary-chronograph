
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// HTML elements
const levelText = document.getElementById("level");
const scoreText = document.getElementById("score");
const statusText = document.getElementById("status");
const timerText = document.getElementById("timer");

const tutorialTitle = document.getElementById("tutorialTitle");
const tutorialText = document.getElementById("tutorialText");
const tutorialProgress = document.getElementById("tutorialProgress");

const restartButton = document.getElementById("restartButton");
const level2Button = document.getElementById("level2Button");

// Game state
let currentLevel = 1;
let score = 0;
let timeLeft = 120;
let gameRunning = true;
let gameWon = false;
let gameOver = false;

let tutorialStarted = false;
let tutorialStep = 0;

let selectedRelay = -1;
let lastUsedSwitch = -1;

// Player
const player = {
    x: 60,
    y: 430,
    width: 30,
    height: 38,
    speed: 4
};

// Keyboard controls
const keys = {
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false,
    w: false,
    a: false,
    s: false,
    d: false
};

// Relays
let switches = [];

// Obstacles
let obstacles = [];

// EMP system
let empWarning = false;
let empActive = false;
let empWarningTimer = 0;
let empTimer = 0;
let empCooldown = 12;

// Mouse
let mouseX = 0;
let mouseY = 0;

// --------------------------------------------------
// INITIALIZATION
// --------------------------------------------------

function initializeGame() {
    createLevel1();

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("mouseleave", handleMouseLeave);
    canvas.addEventListener("click", handleMouseClick);

    restartButton.addEventListener("click", restartLevel);
    level2Button.addEventListener("click", startLevel2);

    updateUI();
    requestAnimationFrame(gameLoop);
}

// --------------------------------------------------
// LEVEL 1
// --------------------------------------------------

function createLevel1() {
    currentLevel = 1;
    score = 0;
    timeLeft = 120;

    gameRunning = true;
    gameWon = false;
    gameOver = false;

    tutorialStarted = false;
    tutorialStep = 0;

    player.x = 60;
    player.y = 430;

    switches = [
        { x: 285, y: 230, angle: 0, targetAngle: Math.PI / 2, synchronized: false, locked: false },
        { x: 570, y: 230, angle: 0, targetAngle: Math.PI, synchronized: false, locked: false },
        { x: 800, y: 380, angle: 0, targetAngle: Math.PI * 1.5, synchronized: false, locked: false }
    ];

    obstacles = [];

    resetEMP();

    selectedRelay = -1;
    lastUsedSwitch = -1;

    level2Button.hidden = true;

    tutorialTitle.textContent = "LEVEL 1 - TUTORIAL ROOM";
    tutorialText.textContent = "Move your worker to the right to begin.";
    tutorialProgress.textContent = "Tutorial Progress: 0 / 3";

    statusText.textContent = "STATUS: READY";

    updateUI();
}

// --------------------------------------------------
// LEVEL 2
// --------------------------------------------------

function startLevel2() {
    currentLevel = 2;

    score = 0;
    timeLeft = 90;

    gameRunning = true;
    gameWon = false;
    gameOver = false;

    tutorialStarted = true;
    tutorialStep = 0;

    player.x = 60;
    player.y = 430;

    switches = [
        { x: 200, y: 230, angle: 0, targetAngle: Math.PI * 0.75, synchronized: false, locked: false },
        { x: 430, y: 230, angle: 0, targetAngle: Math.PI * 1.25, synchronized: false, locked: false },
        { x: 650, y: 230, angle: 0, targetAngle: Math.PI * 1.75, synchronized: false, locked: false }
    ];

    obstacles = [
        { x: 320, y: 330, width: 65, height: 65, speed: 2, direction: 1 },
        { x: 700, y: 120, width: 65, height: 65, speed: 2.5, direction: -1 }
    ];

    resetEMP();

    selectedRelay = -1;
    lastUsedSwitch = -1;

    level2Button.hidden = true;

    tutorialTitle.textContent = "LEVEL 2 - HIGH PRESSURE FINALE";
    tutorialText.textContent = "Synchronize all three relays. Avoid the moving hoppers and EMP pulses.";
    tutorialProgress.textContent = "Relays synchronized: 0 / 3";

    statusText.textContent = "STATUS: LEVEL 2 STARTED";

    updateUI();
}

// --------------------------------------------------
// RESET EMP
// --------------------------------------------------

function resetEMP() {
    empWarning = false;
    empActive = false;
    empWarningTimer = 0;
    empTimer = 0;
    empCooldown = 12;

    switches.forEach(relay => {
        relay.locked = false;
    });
}

// --------------------------------------------------
// KEYBOARD CONTROLS
// --------------------------------------------------

function handleKeyDown(event) {
    const key = event.key.toLowerCase();

    if (key in keys) {
        keys[key] = true;
        event.preventDefault();
    }

    if (key === " ") {
        event.preventDefault();

        if (!event.repeat) {
            activateNearestRelay();
        }
    }

    if (key === "1") selectRelay(0);
    if (key === "2") selectRelay(1);
    if (key === "3") selectRelay(2);

    if (key === "enter" && (gameOver || gameWon)) {
        restartLevel();
    }
}

function handleKeyUp(event) {
    const key = event.key.toLowerCase();

    if (key in keys) {
        keys[key] = false;
    }
}

// --------------------------------------------------
// PLAYER MOVEMENT
// --------------------------------------------------

function updatePlayer() {
    if (!gameRunning) return;

    let dx = 0;
    let dy = 0;

    if (keys.ArrowUp || keys.w) dy--;
    if (keys.ArrowDown || keys.s) dy++;
    if (keys.ArrowLeft || keys.a) dx--;
    if (keys.ArrowRight || keys.d) dx++;

    // Normalize diagonal movement
    if (dx !== 0 && dy !== 0) {
        dx *= Math.SQRT1_2;
        dy *= Math.SQRT1_2;
    }

    player.x += dx * player.speed;
    player.y += dy * player.speed;

    // Keep player inside canvas
    player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));
    player.y = Math.max(0, Math.min(canvas.height - player.height, player.y));

    // Start Level 1 tutorial
    if (currentLevel === 1 && !tutorialStarted && player.x >= 140) {
        tutorialStarted = true;

        tutorialText.textContent =
            "Great! Go to Relay 1 and activate it until synchronized.";

        statusText.textContent = "STATUS: TUTORIAL STARTED";
    }
}

// --------------------------------------------------
// RELAY SELECTION
// --------------------------------------------------

function selectRelay(index) {
    if (!gameRunning || !switches[index]) return;

    if (switches[index].synchronized || switches[index].locked) {
        statusText.textContent = "STATUS: RELAY UNAVAILABLE";
        return;
    }

    selectedRelay = index;
    statusText.textContent = "STATUS: RELAY " + (index + 1) + " SELECTED";
}

function findNearestRelay() {
    let nearest = -1;
    let shortestDistance = 100;

    switches.forEach((relay, index) => {
        if (relay.synchronized || relay.locked) return;

        const centerX = relay.x;
        const centerY = relay.y;

        const distance = Math.hypot(
            player.x + player.width / 2 - centerX,
            player.y + player.height / 2 - centerY
        );

        if (distance < shortestDistance) {
            shortestDistance = distance;
            nearest = index;
        }
    });

    return nearest;
}

function activateNearestRelay() {
    if (!gameRunning) return;

    let index = selectedRelay;

    if (
        index < 0 ||
        !switches[index] ||
        switches[index].synchronized ||
        switches[index].locked
    ) {
        index = findNearestRelay();
    }

    if (index !== -1) {
        activateSwitch(index);
    } else {
        statusText.textContent = "STATUS: SELECT A RELAY";
    }
}

// --------------------------------------------------
// RELAY ACTIVATION
// --------------------------------------------------

function activateSwitch(index) {
    if (!gameRunning) return;

    const relay = switches[index];

    if (!relay || relay.synchronized) return;

    if (relay.locked) {
        statusText.textContent = "STATUS: RELAY LOCKED BY EMP";
        return;
    }

    // Level 1 tutorial order
    if (currentLevel === 1) {
        if (!tutorialStarted) {
            statusText.textContent = "STATUS: MOVE RIGHT FIRST";
            return;
        }

        if (index !== tutorialStep) {
            statusText.textContent = "STATUS: FOLLOW THE RELAY ORDER";
            return;
        }
    }

    selectedRelay = index;

    // Store most recently used relay for EMP
    lastUsedSwitch = index;

    // Rotate relay hand
    relay.angle += Math.PI / 4;

    score += 10;

    statusText.textContent = "STATUS: RELAY " + (index + 1) + " ACTIVATED";

    // Check synchronization
    if (isRelaySynchronized(relay)) {
        relay.synchronized = true;

        score += 50;

        if (currentLevel === 1) {
            tutorialStep++;

            tutorialText.textContent =
                "Relay " + index + " synchronized! Move to the next relay.";

            tutorialProgress.textContent =
                "Tutorial Progress: " + tutorialStep + " / 3";
        }

        if (currentLevel === 2) {
            tutorialProgress.textContent =
                "Relays synchronized: " + getCompletedRelays() + " / 3";
        }

        statusText.textContent = "STATUS: RELAY SYNCHRONIZED!";
    }

    updateUI();

    if (getCompletedRelays() === 3) {
        endGame(true);
    }
}

function isRelaySynchronized(relay) {
    const difference = Math.abs(relay.angle - relay.targetAngle);
    const normalizedDifference = Math.min(
        difference % (Math.PI * 2),
        (Math.PI * 2) - (difference % (Math.PI * 2))
    );

    return normalizedDifference < 0.01;
}

function getCompletedRelays() {
    return switches.filter(relay => relay.synchronized).length;
}

// --------------------------------------------------
// MOUSE CONTROLS
// --------------------------------------------------

function handleMouseMove(event) {
    const rect = canvas.getBoundingClientRect();

    mouseX = (event.clientX - rect.left) * (canvas.width / rect.width);
    mouseY = (event.clientY - rect.top) * (canvas.height / rect.height);

    selectedRelay = -1;

    switches.forEach((relay, index) => {
        const distance = Math.hypot(
            mouseX - relay.x,
            mouseY - relay.y
        );

        if (distance < 40 && !relay.synchronized && !relay.locked) {
            selectedRelay = index;
        }
    });
}

function handleMouseLeave() {
    selectedRelay = -1;
}

function handleMouseClick() {
    if (!gameRunning) return;

    if (selectedRelay !== -1) {
        activateSwitch(selectedRelay);
    }
}

// --------------------------------------------------
// OBSTACLE SYSTEM
// --------------------------------------------------

function updateObstacles() {
    if (currentLevel !== 2 || !gameRunning) return;

    obstacles.forEach(obstacle => {
        obstacle.x += obstacle.speed * obstacle.direction;

        if (obstacle.x < 100 || obstacle.x + obstacle.width > 850) {
            obstacle.direction *= -1;
        }

        // Collision detection
        if (
            player.x < obstacle.x + obstacle.width &&
            player.x + player.width > obstacle.x &&
            player.y < obstacle.y + obstacle.height &&
            player.y + player.height > obstacle.y
        ) {
            endGame(false, "You collided with a clogged auger hopper!");
        }
    });
}

// --------------------------------------------------
// EMP SYSTEM
// --------------------------------------------------

function updateEMP() {
    if (currentLevel !== 2 || !gameRunning) return;

    empCooldown -= 1 / 60;

    if (empCooldown <= 0 && !empWarning && !empActive) {
        empWarning = true;
        empWarningTimer = 3;

        statusText.textContent = "WARNING: EMP PULSE INCOMING!";
    }

    if (empWarning) {
        empWarningTimer -= 1 / 60;

        if (empWarningTimer <= 0) {
            empWarning = false;
            empActive = true;
            empTimer = 4;

            if (lastUsedSwitch !== -1) {
                const relay = switches[lastUsedSwitch];

                if (relay && !relay.synchronized) {
                    relay.locked = true;
                }
            }

            statusText.textContent = "STATUS: EMP PULSE ACTIVE";
        }
    }

    if (empActive) {
        empTimer -= 1 / 60;

        if (empTimer <= 0) {
            empActive = false;

            switches.forEach(relay => {
                relay.locked = false;
            });

            empCooldown = 12;

            statusText.textContent = "STATUS: EMP DEACTIVATED";
        }
    }
}

// --------------------------------------------------
// TIMER
// --------------------------------------------------

let timerAccumulator = 0;

function updateTimer() {
    if (!gameRunning) return;

    if (currentLevel === 1 && !tutorialStarted) return;

    timerAccumulator += 1 / 60;

    if (timerAccumulator >= 1) {
        timeLeft--;
        timerAccumulator = 0;

        timerText.textContent = "TIME LEFT: " + timeLeft;

        if (timeLeft <= 0) {
            endGame(false, "Time is up!");
        }
    }
}

// --------------------------------------------------
// GAME WIN / LOSE
// --------------------------------------------------

function endGame(won, message = "") {
    gameRunning = false;

    if (won) {
        gameWon = true;

        statusText.textContent = "STATUS: LEVEL COMPLETED!";
        tutorialText.textContent = "Excellent! All relays are synchronized.";

        if (currentLevel === 1) {
            level2Button.hidden = false;
            tutorialTitle.textContent = "LEVEL 1 COMPLETED!";
            tutorialText.textContent =
                "Congratulations! You unlocked Level 2.";
        } else {
            tutorialTitle.textContent = "GAME COMPLETED!";
            tutorialText.textContent =
                "You successfully completed both levels!";
        }
    } else {
        gameOver = true;

        statusText.textContent = "STATUS: GAME OVER";
        tutorialTitle.textContent = "MISSION FAILED";
        tutorialText.textContent =
            message || "You failed to synchronize all relays.";
    }

    updateUI();
}

// --------------------------------------------------
// RESTART
// --------------------------------------------------

function restartLevel() {
    if (currentLevel === 2) {
        startLevel2();
    } else {
        createLevel1();
    }
}

// --------------------------------------------------
// GAME UPDATE
// --------------------------------------------------

function update() {
    if (!gameRunning) return;

    updatePlayer();
    updateObstacles();
    updateEMP();
    updateTimer();
}

// --------------------------------------------------
// DRAW BACKGROUND
// --------------------------------------------------

function drawBackground() {
    if (currentLevel === 1) {
        ctx.fillStyle = "#b58a51";
    } else {
        ctx.fillStyle = "#242b32";
    }

    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Ground
    ctx.fillStyle = currentLevel === 1 ? "#76502d" : "#161c22";
    ctx.fillRect(0, 480, canvas.width, 70);

    // Grain storage structures
    for (let i = 0; i < 4; i++) {
        const x = 100 + i * 210;

        ctx.fillStyle = currentLevel === 1 ? "#d6a45d" : "#59636c";
        ctx.fillRect(x, 80, 120, 400);

        ctx.fillStyle = currentLevel === 1 ? "#93602e" : "#303a43";
        ctx.fillRect(x + 15, 100, 90, 360);

        ctx.fillStyle = "#e3bd78";
        ctx.fillRect(x + 25, 120, 70, 8);
    }

    // Floor line
    ctx.strokeStyle = "#e2c28c";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 480);
    ctx.lineTo(canvas.width, 480);
    ctx.stroke();
}

// --------------------------------------------------
// DRAW PLAYER
// --------------------------------------------------

function drawPlayer() {
    // Body
    ctx.fillStyle = "#2474a6";
    ctx.fillRect(player.x, player.y + 12, player.width, 26);

    // Head
    ctx.fillStyle = "#f1c27d";
    ctx.beginPath();
    ctx.arc(player.x + 15, player.y + 8, 11, 0, Math.PI * 2);
    ctx.fill();

    // Safety helmet
    ctx.fillStyle = "#f5d442";
    ctx.fillRect(player.x + 3, player.y - 3, 24, 6);

    // Legs
    ctx.fillStyle = "#222";
    ctx.fillRect(player.x + 4, player.y + 35, 8, 7);
    ctx.fillRect(player.x + 19, player.y + 35, 8, 7);
}

// --------------------------------------------------
// DRAW RELAYS
// --------------------------------------------------

function drawSwitches() {
    switches.forEach((relay, index) => {
        // Relay base
        ctx.fillStyle = "#333";
        ctx.beginPath();
        ctx.arc(relay.x, relay.y, 32, 0, Math.PI * 2);
        ctx.fill();

        // Outer ring
        ctx.strokeStyle = relay.synchronized ? "#39e75f" : "#f3c34f";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(relay.x, relay.y, 28, 0, Math.PI * 2);
        ctx.stroke();

        // Selected relay highlight
        if (selectedRelay === index) {
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(relay.x, relay.y, 39, 0, Math.PI * 2);
            ctx.stroke();
        }

        // Relay hand
        ctx.save();
        ctx.translate(relay.x, relay.y);
        ctx.rotate(relay.angle);

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -22);
        ctx.stroke();

        ctx.restore();

        // Center
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(relay.x, relay.y, 5, 0, Math.PI * 2);
        ctx.fill();

        // Relay label
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 14px Arial";
        ctx.textAlign = "center";
        ctx.fillText("RELAY " + (index + 1), relay.x, relay.y + 55);

        // Status
        if (relay.synchronized) {
            ctx.fillStyle = "#39e75f";
            ctx.fillText("SYNCED", relay.x, relay.y + 72);
        }

        if (relay.locked) {
            ctx.fillStyle = "#ff4040";
            ctx.fillText("LOCKED", relay.x, relay.y + 72);
        }
    });
}

// --------------------------------------------------
// DRAW OBSTACLES
// --------------------------------------------------

function drawObstacles() {
    obstacles.forEach(obstacle => {
        ctx.fillStyle = "#545454";
        ctx.fillRect(
            obstacle.x,
            obstacle.y,
            obstacle.width,
            obstacle.height
        );

        ctx.fillStyle = "#e36c32";
        ctx.fillRect(
            obstacle.x + 10,
            obstacle.y + 10,
            obstacle.width - 20,
            12
        );

        ctx.fillStyle = "#222";
        ctx.font = "bold 11px Arial";
        ctx.textAlign = "center";
        ctx.fillText(
            "HOPPER",
            obstacle.x + obstacle.width / 2,
            obstacle.y + 43
        );
    });
}

// --------------------------------------------------
// DRAW EMP
// --------------------------------------------------

function drawEMP() {
    if (empWarning) {
        ctx.fillStyle = "rgba(255, 0, 0, 0.2)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "#ff3333";
        ctx.font = "bold 28px Arial";
        ctx.textAlign = "center";
        ctx.fillText("⚠ EMP WARNING ⚠", canvas.width / 2, 45);
    }

    if (empActive) {
        ctx.fillStyle = "rgba(0, 180, 255, 0.2)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "#00cfff";
        ctx.font = "bold 28px Arial";
        ctx.textAlign = "center";
        ctx.fillText("EMP PULSE ACTIVE!", canvas.width / 2, 45);
    }
}

// --------------------------------------------------
// DRAW GAME OVER / WIN
// --------------------------------------------------

function drawGameMessage() {
    if (gameRunning) return;

    ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.textAlign = "center";
    ctx.fillStyle = gameWon ? "#39e75f" : "#ff5555";
    ctx.font = "bold 42px Arial";

    if (gameWon) {
        ctx.fillText(
            currentLevel === 1 ? "LEVEL 1 COMPLETED!" : "YOU WIN!",
            canvas.width / 2,
            250
        );
    } else {
        ctx.fillText("GAME OVER", canvas.width / 2, 250);
    }

    ctx.fillStyle = "#ffffff";
    ctx.font = "20px Arial";
    ctx.fillText(
        "Press Restart to play again",
        canvas.width / 2,
        295
    );
}

// --------------------------------------------------
// DRAW EVERYTHING
// --------------------------------------------------

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawBackground();
    drawSwitches();
    drawObstacles();
    drawPlayer();
    drawEMP();
    drawGameMessage();
}

// --------------------------------------------------
// UPDATE UI
// --------------------------------------------------

function updateUI() {
    levelText.textContent = "LEVEL: " + currentLevel;
    scoreText.textContent = "SCORE: " + score;
    timerText.textContent = "TIME LEFT: " + timeLeft;
}

// --------------------------------------------------
// MAIN GAME LOOP
// --------------------------------------------------

function gameLoop() {
    update();
    draw();
    updateUI();

    requestAnimationFrame(gameLoop);
}

// Start game
initializeGame();











