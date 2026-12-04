
// ======================================================
// GRANARY CHRONOGRAPH
// PHASE 14 - TESTING AND POLISH
// ======================================================

// CANVAS
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// HUD ELEMENTS
const levelText = document.getElementById("level");
const scoreText = document.getElementById("score");
const statusText = document.getElementById("status");
const timerText = document.getElementById("timer");

const timerBar = document.getElementById("timerBar");
const relayCount = document.getElementById("relayCount");
const relayBar = document.getElementById("relayBar");
const empStatus = document.getElementById("empStatus");

// TUTORIAL ELEMENTS
const tutorialTitle = document.getElementById("tutorialTitle");
const tutorialText = document.getElementById("tutorialText");
const tutorialProgress = document.getElementById("tutorialProgress");

// BUTTONS
const pauseButton = document.getElementById("pauseButton");
const restartButton = document.getElementById("restartButton");
const level2Button = document.getElementById("level2Button");

// ======================================================
// GAME VARIABLES
// ======================================================

let currentLevel = 1;
let score = 0;
let timeLeft = 120;

let gameRunning = true;
let gameWon = false;
let gameOver = false;
let isPaused = false;

let tutorialStarted = false;
let tutorialStep = 0;

let selectedRelay = -1;
let lastUsedSwitch = -1;
let empLockedRelay = -1;

let timerAccumulator = 0;
let previousFrameTime = 0;
let invulnerabilityTime = 0;

let mouseX = 0;
let mouseY = 0;

// ======================================================
// PLAYER
// ======================================================

const player = {
    x: 60,
    y: 430,
    width: 30,
    height: 38,
    speed: 240
};

// ======================================================
// KEYBOARD CONTROLS
// ======================================================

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

// ======================================================
// RELAYS AND OBSTACLES
// ======================================================

let switches = [];
let obstacles = [];

// ======================================================
// EMP VARIABLES
// ======================================================

let empWarning = false;
let empActive = false;

let empWarningTimer = 0;
let empTimer = 0;
let empCooldown = 12;

// ======================================================
// INITIALIZE GAME
// ======================================================

function initializeGame() {

    createLevel1();

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("mouseleave", handleMouseLeave);
    canvas.addEventListener("click", handleMouseClick);

    pauseButton.addEventListener("click", togglePause);
    restartButton.addEventListener("click", restartLevel);
    level2Button.addEventListener("click", startLevel2);

    updateUI();

    requestAnimationFrame(gameLoop);
}

// ======================================================
// RESET KEYBOARD
// ======================================================

function resetKeys() {

    Object.keys(keys).forEach(key => {
        keys[key] = false;
    });

}

// ======================================================
// LEVEL 1
// ======================================================

function createLevel1() {

    currentLevel = 1;

    score = 0;
    timeLeft = 120;
    timerAccumulator = 0;

    gameRunning = true;
    gameWon = false;
    gameOver = false;
    isPaused = false;

    tutorialStarted = false;
    tutorialStep = 0;

    player.x = 60;
    player.y = 430;

    switches = [

        {
            x: 285,
            y: 230,
            angle: 0,
            targetAngle: Math.PI / 2,
            synchronized: false,
            locked: false
        },

        {
            x: 570,
            y: 230,
            angle: 0,
            targetAngle: Math.PI,
            synchronized: false,
            locked: false
        },

        {
            x: 800,
            y: 380,
            angle: 0,
            targetAngle: Math.PI * 1.5,
            synchronized: false,
            locked: false
        }

    ];

    obstacles = [];

    resetEMP();

    selectedRelay = -1;
    lastUsedSwitch = -1;
    invulnerabilityTime = 0;

    resetKeys();

    level2Button.hidden = true;
    pauseButton.disabled = false;
    pauseButton.textContent = "PAUSE GAME";

    tutorialTitle.textContent =
        "LEVEL 1 - TUTORIAL ROOM";

    tutorialText.textContent =
        "Move your worker to the right to begin.";

    tutorialProgress.textContent =
        "Tutorial Progress: 0 / 3";

    statusText.textContent = "STATUS: READY";

    updateUI();

}

// ======================================================
// LEVEL 2
// ======================================================

function startLevel2() {

    currentLevel = 2;

    score = 0;
    timeLeft = 90;
    timerAccumulator = 0;

    gameRunning = true;
    gameWon = false;
    gameOver = false;
    isPaused = false;

    tutorialStarted = true;
    tutorialStep = 0;

    player.x = 60;
    player.y = 430;

    switches = [

        {
            x: 200,
            y: 230,
            angle: 0,
            targetAngle: Math.PI * 0.75,
            synchronized: false,
            locked: false
        },

        {
            x: 430,
            y: 230,
            angle: 0,
            targetAngle: Math.PI * 1.25,
            synchronized: false,
            locked: false
        },

        {
            x: 650,
            y: 230,
            angle: 0,
            targetAngle: Math.PI * 1.75,
            synchronized: false,
            locked: false
        }

    ];

    obstacles = [

        {
            x: 320,
            y: 330,
            width: 65,
            height: 65,
            speed: 120,
            direction: 1
        },

        {
            x: 700,
            y: 120,
            width: 65,
            height: 65,
            speed: 150,
            direction: -1
        }

    ];

    resetEMP();

    selectedRelay = -1;
    lastUsedSwitch = -1;
    invulnerabilityTime = 1.5;

    resetKeys();

    level2Button.hidden = true;
    pauseButton.disabled = false;
    pauseButton.textContent = "PAUSE GAME";

    tutorialTitle.textContent =
        "LEVEL 2 - HIGH PRESSURE FINALE";

    tutorialText.textContent =
        "Synchronize all relays. Avoid moving hoppers and EMP pulses.";

    tutorialProgress.textContent =
        "Relays synchronized: 0 / 3";

    statusText.textContent =
        "STATUS: LEVEL 2 STARTED";

    updateUI();

}

// ======================================================
// RESET EMP
// ======================================================

function resetEMP() {

    empWarning = false;
    empActive = false;

    empWarningTimer = 0;
    empTimer = 0;
    empCooldown = 12;

    empLockedRelay = -1;

    switches.forEach(relay => {
        relay.locked = false;
    });

}

function handleKeyDown(event) {

    const key = event.key;
    const lowerKey = key.toLowerCase();

    if (key in keys) {
        keys[key] = true;
        event.preventDefault();
    }

    if (["w", "a", "s", "d"].includes(lowerKey)) {
        keys[lowerKey] = true;
    }

    if (lowerKey === "p" && !event.repeat) {
        event.preventDefault();
        togglePause();
        return;
    }

    if (key === " ") {
        event.preventDefault();

        if (!event.repeat) {
            activateNearestRelay();
        }
    }

    if (lowerKey === "1") selectRelay(0);
    if (lowerKey === "2") selectRelay(1);
    if (lowerKey === "3") selectRelay(2);

    if (
        lowerKey === "enter" &&
        (gameOver || gameWon)
    ) {
        restartLevel();
    }
}

function handleKeyUp(event) {

    const key = event.key;
    const lowerKey = key.toLowerCase();

    if (key in keys) {
        keys[key] = false;
    }

    if (["w", "a", "s", "d"].includes(lowerKey)) {
        keys[lowerKey] = false;
    }
}

function handleKeyUp(event) {

    const key = event.key.toLowerCase();

    if (key in keys) {
        keys[key] = false;
    }

}

// ======================================================
// PAUSE AND RESUME
// ======================================================

function togglePause() {

    if (!gameRunning || gameWon || gameOver) return;

    isPaused = !isPaused;

    resetKeys();

    if (isPaused) {

        pauseButton.textContent = "RESUME GAME";
        statusText.textContent = "STATUS: GAME PAUSED";

    } else {

        pauseButton.textContent = "PAUSE GAME";
        statusText.textContent = "STATUS: GAME RESUMED";

        // Avoid a large time jump after resuming
        previousFrameTime = 0;

    }

}

// ======================================================
// PLAYER MOVEMENT
// ======================================================

function updatePlayer(deltaTime) {

    if (!gameRunning || isPaused) return;

    let dx = 0;
    let dy = 0;

    if (keys.ArrowUp || keys.w) dy--;
    if (keys.ArrowDown || keys.s) dy++;

    if (keys.ArrowLeft || keys.a) dx--;
    if (keys.ArrowRight || keys.d) dx++;

    // NORMALIZE DIAGONAL MOVEMENT
    if (dx !== 0 && dy !== 0) {

        dx *= Math.SQRT1_2;
        dy *= Math.SQRT1_2;

    }

    player.x += dx * player.speed * deltaTime;
    player.y += dy * player.speed * deltaTime;

    // CANVAS BOUNDARIES
    player.x = Math.max(
        0,
        Math.min(canvas.width - player.width, player.x)
    );

    player.y = Math.max(
        0,
        Math.min(canvas.height - player.height, player.y)
    );

    // START LEVEL 1 TUTORIAL
    if (
        currentLevel === 1 &&
        !tutorialStarted &&
        player.x >= 140
    ) {

        tutorialStarted = true;

        tutorialText.textContent =
            "Great! Go to Relay 1 and activate it until synchronized.";

        statusText.textContent =
            "STATUS: TUTORIAL STARTED";

    }

}

// ======================================================
// SELECT RELAY
// ======================================================

function selectRelay(index) {

    if (!gameRunning || isPaused || !switches[index]) return;

    if (
        switches[index].synchronized ||
        switches[index].locked
    ) {

        statusText.textContent =
            "STATUS: RELAY UNAVAILABLE";

        return;

    }

    selectedRelay = index;

    statusText.textContent =
        "STATUS: RELAY " + (index + 1) + " SELECTED";

}

// ======================================================
// FIND NEAREST RELAY
// ======================================================

function findNearestRelay() {

    let nearest = -1;
    let shortestDistance = 100;

    switches.forEach((relay, index) => {

        if (relay.synchronized || relay.locked) return;

        const distance = Math.hypot(
            player.x + player.width / 2 - relay.x,
            player.y + player.height / 2 - relay.y
        );

        if (distance < shortestDistance) {

            shortestDistance = distance;
            nearest = index;

        }

    });

    return nearest;

}

// ======================================================
// SPACEBAR RELAY ACTIVATION
// ======================================================

function activateNearestRelay() {

    if (!gameRunning || isPaused) return;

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

        statusText.textContent =
            "STATUS: SELECT A RELAY";

    }

}

// ======================================================
// ACTIVATE RELAY
// ======================================================

function activateSwitch(index) {

    if (!gameRunning || isPaused) return;

    const relay = switches[index];

    if (!relay || relay.synchronized) return;

    if (relay.locked) {

        statusText.textContent =
            "STATUS: RELAY LOCKED BY EMP";

        return;

    }

    // LEVEL 1 ORDER CHECK
    if (currentLevel === 1) {

        if (!tutorialStarted) {

            statusText.textContent =
                "STATUS: MOVE RIGHT FIRST";

            return;

        }

        if (index !== tutorialStep) {

            statusText.textContent =
                "STATUS: FOLLOW THE RELAY ORDER";

            return;

        }

    }

    selectedRelay = index;
    lastUsedSwitch = index;

    // ROTATE HAND BY 45 DEGREES
    relay.angle = (relay.angle + Math.PI / 4) % (Math.PI * 2);

    score += 10;

    statusText.textContent =
        "STATUS: ACTIVATING RELAY " + (index + 1);

    // CHECK SYNCHRONIZATION
    if (isRelaySynchronized(relay)) {

        relay.synchronized = true;

        score += 50;

        if (currentLevel === 1) {

            tutorialStep++;

            tutorialText.textContent =
                "Relay " + (index + 1) +
                " synchronized! Move to the next relay.";

            tutorialProgress.textContent =
                "Tutorial Progress: " + tutorialStep + " / 3";

        } else {

            tutorialProgress.textContent =
                "Relays synchronized: " +
                getCompletedRelays() + " / 3";

        }

        statusText.textContent =
            "STATUS: RELAY SYNCHRONIZED!";

    }

    updateUI();

    // WIN CONDITION
    if (getCompletedRelays() === 3) {
        endGame(true);
    }

}

// ======================================================
// CHECK RELAY SYNCHRONIZATION
// ======================================================

function isRelaySynchronized(relay) {

    const fullCircle = Math.PI * 2;

    const difference = Math.abs(
        relay.angle - relay.targetAngle
    );

    const normalizedDifference =
        Math.min(
            difference % fullCircle,
            fullCircle - (difference % fullCircle)
        );

    return normalizedDifference < 0.01;

}

// ======================================================
// COMPLETED RELAYS
// ======================================================

function getCompletedRelays() {

    return switches.filter(
        relay => relay.synchronized
    ).length;

}

// ======================================================
// MOUSE CONTROLS
// ======================================================

function handleMouseMove(event) {

    const rect = canvas.getBoundingClientRect();

    mouseX =
        (event.clientX - rect.left) *
        (canvas.width / rect.width);

    mouseY =
        (event.clientY - rect.top) *
        (canvas.height / rect.height);

    if (!gameRunning || isPaused) return;

    selectedRelay = -1;

    switches.forEach((relay, index) => {

        const distance = Math.hypot(
            mouseX - relay.x,
            mouseY - relay.y
        );

        if (
            distance < 40 &&
            !relay.synchronized &&
            !relay.locked
        ) {

            selectedRelay = index;

        }

    });

}

function handleMouseLeave() {

    selectedRelay = -1;

}

function handleMouseClick() {

    if (!gameRunning || isPaused) return;

    if (selectedRelay !== -1) {
        activateSwitch(selectedRelay);
    }

}

// ======================================================
// MOVING OBSTACLES
// ======================================================

function updateObstacles(deltaTime) {

    if (currentLevel !== 2 || !gameRunning || isPaused) return;

    obstacles.forEach(obstacle => {

        obstacle.x +=
            obstacle.speed *
            obstacle.direction *
            deltaTime;

        // REVERSE AT BOUNDARIES
        if (
            obstacle.x < 100 ||
            obstacle.x + obstacle.width > 850
        ) {

            obstacle.direction *= -1;

            obstacle.x = Math.max(
                100,
                Math.min(
                    850 - obstacle.width,
                    obstacle.x
                )
            );

        }

        // SMALLER PLAYER COLLISION BOX
        const playerLeft = player.x + 5;
        const playerRight = player.x + player.width - 5;
        const playerTop = player.y + 5;
        const playerBottom = player.y + player.height - 3;

        const obstacleLeft = obstacle.x + 5;
        const obstacleRight = obstacle.x + obstacle.width - 5;
        const obstacleTop = obstacle.y + 5;
        const obstacleBottom = obstacle.y + obstacle.height - 5;

        const collision = (
            playerLeft < obstacleRight &&
            playerRight > obstacleLeft &&
            playerTop < obstacleBottom &&
            playerBottom > obstacleTop
        );

        if (collision && invulnerabilityTime <= 0) {

            endGame(
                false,
                "You collided with a clogged auger hopper!"
            );

        }

    });

}

// ======================================================
// EMP SYSTEM
// ======================================================

function updateEMP(deltaTime) {

    if (currentLevel !== 2 || !gameRunning || isPaused) return;

    empCooldown -= deltaTime;

    // WARNING
    if (
        empCooldown <= 0 &&
        !empWarning &&
        !empActive
    ) {

        empWarning = true;
        empWarningTimer = 3;

        statusText.textContent =
            "WARNING: EMP PULSE INCOMING!";

    }

    // WARNING COUNTDOWN
    if (empWarning) {

        empWarningTimer -= deltaTime;

        if (empWarningTimer <= 0) {

            empWarning = false;
            empActive = true;
            empTimer = 4;

            // LOCK MOST RECENTLY USED RELAY
            if (lastUsedSwitch !== -1) {

                const relay = switches[lastUsedSwitch];

                if (relay && !relay.synchronized) {

                    relay.locked = true;
                    empLockedRelay = lastUsedSwitch;

                }

            }

            statusText.textContent =
                "STATUS: EMP PULSE ACTIVE";

        }

    }

    // EMP ACTIVE COUNTDOWN
    if (empActive) {

        empTimer -= deltaTime;

        if (empTimer <= 0) {

            empActive = false;

            // UNLOCK ONLY THE EMP-LOCKED RELAY
            if (empLockedRelay !== -1) {

                const relay = switches[empLockedRelay];

                if (relay && !relay.synchronized) {
                    relay.locked = false;
                }

            }

            empLockedRelay = -1;
            empCooldown = 12;

            statusText.textContent =
                "STATUS: EMP DEACTIVATED";

        }

    }

}

// ======================================================
// TIMER
// ======================================================

function updateTimer(deltaTime) {

    if (!gameRunning || isPaused) return;

    // LEVEL 1 TIMER STARTS AFTER PLAYER MOVES
    if (currentLevel === 1 && !tutorialStarted) {
        return;
    }

    timerAccumulator += deltaTime;

    while (timerAccumulator >= 1) {

        timeLeft--;
        timerAccumulator--;

        if (timeLeft <= 0) {

            timeLeft = 0;

            endGame(false, "Time is up!");

            break;

        }

    }

}

// ======================================================
// WIN AND LOSE
// ======================================================

function endGame(won, message = "") {

    if (!gameRunning) return;

    gameRunning = false;

    isPaused = false;
    resetKeys();

    pauseButton.disabled = true;
    pauseButton.textContent = "GAME FINISHED";

    if (won) {

        gameWon = true;

        statusText.textContent =
            "STATUS: LEVEL COMPLETED!";

        if (currentLevel === 1) {

            tutorialTitle.textContent =
                "LEVEL 1 COMPLETED!";

            tutorialText.textContent =
                "Congratulations! You unlocked Level 2.";

            level2Button.hidden = false;

        } else {

            tutorialTitle.textContent =
                "GAME COMPLETED!";

            tutorialText.textContent =
                "You successfully completed both levels!";

        }

    } else {

        gameOver = true;

        statusText.textContent =
            "STATUS: GAME OVER";

        tutorialTitle.textContent =
            "MISSION FAILED";

        tutorialText.textContent =
            message || "You failed to synchronize all relays.";

    }

    updateUI();

}

// ======================================================
// RESTART
// ======================================================

function restartLevel() {

    if (currentLevel === 2) {

        startLevel2();

    } else {

        createLevel1();

    }

    previousFrameTime = 0;

    statusText.textContent =
        "STATUS: LEVEL RESTARTED";

}

// ======================================================
// MAIN UPDATE
// ======================================================

function update(deltaTime) {

    if (!gameRunning || isPaused) return;

    if (invulnerabilityTime > 0) {
        invulnerabilityTime -= deltaTime;
    }

    updatePlayer(deltaTime);

    updateObstacles(deltaTime);

    updateEMP(deltaTime);

    updateTimer(deltaTime);

}

// ======================================================
// DRAW BACKGROUND
// ======================================================

function drawBackground() {

    // SKY / ROOM BACKGROUND
    ctx.fillStyle =
        currentLevel === 1 ? "#b58a51" : "#242b32";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    // TERRACED GRAIN STRUCTURES
    for (let i = 0; i < 4; i++) {

        const x = 100 + i * 210;

        ctx.fillStyle =
            currentLevel === 1 ? "#d6a45d" : "#59636c";

        ctx.fillRect(x, 80, 120, 400);

        ctx.fillStyle =
            currentLevel === 1 ? "#93602e" : "#303a43";

        ctx.fillRect(x + 15, 100, 90, 360);

        ctx.fillStyle = "#e3bd78";

        ctx.fillRect(x + 25, 120, 70, 8);

    }

    // GROUND
    ctx.fillStyle =
        currentLevel === 1 ? "#76502d" : "#161c22";

    ctx.fillRect(
        0,
        480,
        canvas.width,
        70
    );

    // FLOOR LINE
    ctx.strokeStyle = "#e2c28c";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(0, 480);
    ctx.lineTo(canvas.width, 480);
    ctx.stroke();

}

// ======================================================
// DRAW PLAYER
// ======================================================

function drawPlayer() {

    // BLINK DURING PROTECTION
    if (
        invulnerabilityTime > 0 &&
        Math.floor(invulnerabilityTime * 10) % 2 === 0
    ) {
        return;
    }

    // BODY
    ctx.fillStyle = "#2474a6";

    ctx.fillRect(
        player.x,
        player.y + 12,
        player.width,
        26
    );

    // HEAD
    ctx.fillStyle = "#f1c27d";

    ctx.beginPath();

    ctx.arc(
        player.x + 15,
        player.y + 8,
        11,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // HELMET
    ctx.fillStyle = "#f5d442";

    ctx.fillRect(
        player.x + 3,
        player.y - 3,
        24,
        6
    );

    // LEGS
    ctx.fillStyle = "#222";

    ctx.fillRect(
        player.x + 4,
        player.y + 35,
        8,
        7
    );

    ctx.fillRect(
        player.x + 19,
        player.y + 35,
        8,
        7
    );

}

// ======================================================
// DRAW RELAYS
// ======================================================

function drawSwitches() {

    switches.forEach((relay, index) => {

        // BASE
        ctx.fillStyle = "#333";

        ctx.beginPath();

        ctx.arc(
            relay.x,
            relay.y,
            32,
            0,
            Math.PI * 2
        );

        ctx.fill();

        // OUTER RING
        ctx.strokeStyle =
            relay.synchronized ? "#39e75f" : "#f3c34f";

        ctx.lineWidth = 5;

        ctx.beginPath();

        ctx.arc(
            relay.x,
            relay.y,
            28,
            0,
            Math.PI * 2
        );

        ctx.stroke();

        // SELECTED RELAY
        if (selectedRelay === index) {

            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 3;

            ctx.beginPath();

            ctx.arc(
                relay.x,
                relay.y,
                39,
                0,
                Math.PI * 2
            );

            ctx.stroke();

        }

        // ROTATING HAND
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

        // CENTER
        ctx.fillStyle = "#ffffff";

        ctx.beginPath();

        ctx.arc(
            relay.x,
            relay.y,
            5,
            0,
            Math.PI * 2
        );

        ctx.fill();

        // LABEL
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 14px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            "RELAY " + (index + 1),
            relay.x,
            relay.y + 55
        );

        if (relay.synchronized) {

            ctx.fillStyle = "#39e75f";

            ctx.fillText(
                "SYNCED",
                relay.x,
                relay.y + 72
            );

        }

        if (relay.locked) {

            ctx.fillStyle = "#ff4040";

            ctx.fillText(
                "LOCKED",
                relay.x,
                relay.y + 72
            );

        }

    });

}

// ======================================================
// DRAW OBSTACLES
// ======================================================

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

// ======================================================
// DRAW EMP EFFECT
// ======================================================

function drawEMP() {

    if (empWarning) {

        ctx.fillStyle = "rgba(255, 0, 0, 0.2)";

        ctx.fillRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        ctx.fillStyle = "#ff3333";
        ctx.font = "bold 28px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            "EMP WARNING!",
            canvas.width / 2,
            45
        );

    }

    if (empActive) {

        ctx.fillStyle = "rgba(0, 180, 255, 0.2)";

        ctx.fillRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        ctx.fillStyle = "#00cfff";
        ctx.font = "bold 28px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            "EMP PULSE ACTIVE!",
            canvas.width / 2,
            45
        );

    }

}

// ======================================================
// DRAW GAME OVER / WIN
// ======================================================

function drawGameMessage() {

    if (gameRunning) return;

    ctx.fillStyle = "rgba(0, 0, 0, 0.75)";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    ctx.textAlign = "center";

    ctx.fillStyle =
        gameWon ? "#39e75f" : "#ff5555";

    ctx.font = "bold 42px Arial";

    if (gameWon) {

        ctx.fillText(
            currentLevel === 1
                ? "LEVEL 1 COMPLETED!"
                : "YOU WIN!",
            canvas.width / 2,
            250
        );

    } else {

        ctx.fillText(
            "GAME OVER",
            canvas.width / 2,
            250
        );

    }

    ctx.fillStyle = "#ffffff";
    ctx.font = "20px Arial";

    ctx.fillText(
        "Press Restart to play again",
        canvas.width / 2,
        295
    );

}

// ======================================================
// DRAW PAUSE SCREEN
// ======================================================

function drawPauseScreen() {

    if (!isPaused) return;

    ctx.fillStyle = "rgba(0, 0, 0, 0.75)";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    ctx.fillStyle = "#f5c45e";
    ctx.font = "bold 42px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "GAME PAUSED",
        canvas.width / 2,
        canvas.height / 2
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "20px Arial";

    ctx.fillText(
        "Press P or Resume to continue",
        canvas.width / 2,
        canvas.height / 2 + 45
    );

}

// ======================================================
// PHASE 13 - HUD UPDATE
// ======================================================

function updateUI() {

    // LEVEL AND SCORE
    levelText.textContent =
        "LEVEL: " + currentLevel;

    scoreText.textContent =
        "SCORE: " + score;

    // TIMER
    timerText.textContent =
        "TIME LEFT: " + timeLeft;

    const maximumTime =
        currentLevel === 1 ? 120 : 90;

    const timerPercentage = Math.max(
        0,
        Math.min(
            100,
            (timeLeft / maximumTime) * 100
        )
    );

    timerBar.style.width =
        timerPercentage + "%";

    // LOW TIME WARNING
    if (timeLeft <= 15) {

        timerText.classList.add("low-time");
        timerBar.classList.add("low-time-bar");

    } else {

        timerText.classList.remove("low-time");
        timerBar.classList.remove("low-time-bar");

    }

    // RELAY PROGRESS
    const completed = getCompletedRelays();

    relayCount.textContent =
        completed + " / 3";

    relayBar.style.width =
        (completed / 3) * 100 + "%";

    // EMP STATUS
    if (empActive) {

        empStatus.textContent = "EMP: ACTIVE!";
        empStatus.style.color = "#ff5555";

    } else if (empWarning) {

        empStatus.textContent = "EMP: WARNING!";
        empStatus.style.color = "#ffcc33";

    } else if (currentLevel === 2) {

        empStatus.textContent = "EMP: INACTIVE";
        empStatus.style.color = "#65e68a";

    } else {

        empStatus.textContent = "EMP: NOT AVAILABLE";
        empStatus.style.color = "#cccccc";

    }

}

// ======================================================
// DRAW EVERYTHING
// ======================================================

function draw() {

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    drawBackground();
    drawSwitches();
    drawObstacles();
    drawPlayer();
    drawEMP();
    drawGameMessage();
    drawPauseScreen();

}

// ======================================================
// MAIN GAME LOOP
// ======================================================

function gameLoop(timestamp) {

    if (!previousFrameTime) {
        previousFrameTime = timestamp;
    }

    let deltaTime =
        (timestamp - previousFrameTime) / 1000;

    // PREVENT LARGE TIME JUMPS
    deltaTime = Math.min(deltaTime, 0.05);

    previousFrameTime = timestamp;

    update(deltaTime);

    draw();

    updateUI();

    requestAnimationFrame(gameLoop);

}

// ======================================================
// START GAME
// ======================================================

initializeGame();













