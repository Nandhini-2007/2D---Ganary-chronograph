// ============================================
// GRANARY CHRONOGRAPH - PHASE 17
// Advanced Master Beat Timing
// ============================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// HUD ELEMENTS
const levelText = document.getElementById("level");
const scoreText = document.getElementById("score");
const timerText = document.getElementById("timer");
const relayCountText = document.getElementById("relayCount");
const timerBar = document.getElementById("timerBar");
const relayBar = document.getElementById("relayBar");

const statusText = document.getElementById("status");
const empStatusText = document.getElementById("empStatus");

const tutorialTitle = document.getElementById("tutorialTitle");
const tutorialText = document.getElementById("tutorialText");
const tutorialProgress = document.getElementById("tutorialProgress");

const startScreen = document.getElementById("startScreen");
const startButton = document.getElementById("startButton");
const pauseButton = document.getElementById("pauseButton");
const restartButton = document.getElementById("restartButton");
const level2Button = document.getElementById("level2Button");

// ============================================
// GAME VARIABLES
// ============================================

let gameStarted = false;
let gameRunning = true;
let gameWon = false;
let gameOver = false;
let isPaused = false;

let level = 1;
let score = 0;
let timer = 120;
let maxTime = 120;

let level2Unlocked = false;
let selectedRelay = 0;
let lastUsedSwitch = null;

let tutorialStarted = false;
let tutorialStep = 0;

let empWarning = false;
let empActive = false;
let empLockedRelay = null;
let empCooldown = 12;
let empTimer = 0;
let empWarningTimer = 0;

let timerAccumulator = 0;
let previousFrameTime = 0;
let invulnerabilityTime = 1.5;

// ============================================
// PHASE 17: MASTER BEAT SYSTEM
// ============================================

const beatDuration = 1;
const beatWindow = 0.24;

let masterBeatElapsed = 0;
let masterBeatIndex = 0;
let beatFlashTimer = 0;

let timingFeedback = "WAIT FOR THE MASTER BEAT";
let timingFeedbackTimer = 0;

let perfectBeatCount = 0;
let missedBeatCount = 0;

// ============================================
// KEYBOARD INPUT
// ============================================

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

// ============================================
// PLAYER
// ============================================

const player = {
    x: 60,
    y: 430,
    width: 30,
    height: 38,
    speed: 240
};

// ============================================
// RELAYS
// ============================================

let relays = [];

function createLevel1Relays() {
    relays = [
        {
            x: 285,
            y: 230,
            angle: 0,
            target: 90,
            beatTarget: 0,
            synced: false
        },
        {
            x: 570,
            y: 230,
            angle: 0,
            target: 180,
            beatTarget: 1,
            synced: false
        },
        {
            x: 800,
            y: 380,
            angle: 0,
            target: 270,
            beatTarget: 2,
            synced: false
        }
    ];
}

function createLevel2Relays() {
    relays = [
        {
            x: 200,
            y: 230,
            angle: 0,
            target: 135,
            beatTarget: 1,
            synced: false
        },
        {
            x: 450,
            y: 230,
            angle: 0,
            target: 225,
            beatTarget: 2,
            synced: false
        },
        {
            x: 700,
            y: 230,
            angle: 0,
            target: 315,
            beatTarget: 3,
            synced: false
        }
    ];
}

// ============================================
// OBSTACLES
// ============================================

let obstacles = [];

function createObstacles() {
    obstacles = [
        {
            x: 320,
            y: 340,
            width: 75,
            height: 35,
            speed: 100,
            direction: 1,
            minX: 260,
            maxX: 480
        },
        {
            x: 700,
            y: 120,
            width: 75,
            height: 35,
            speed: 130,
            direction: -1,
            minX: 570,
            maxX: 790
        }
    ];
}

// ============================================
// LEVEL 2 LOCK / UNLOCK
// ============================================

function lockLevel2() {
    level2Unlocked = false;
    level2Button.disabled = true;
    level2Button.textContent = "🔒 LEVEL 2 LOCKED";
}

function unlockLevel2() {
    level2Unlocked = true;
    level2Button.disabled = false;
    level2Button.textContent = "🔓 PLAY LEVEL 2";
}

// ============================================
// MASTER BEAT FUNCTIONS
// ============================================

function resetMasterBeat() {
    masterBeatElapsed = 0;
    masterBeatIndex = 0;
    beatFlashTimer = 0.24;

    timingFeedback = "WAIT FOR THE MASTER BEAT";
    timingFeedbackTimer = 1.5;

    perfectBeatCount = 0;
    missedBeatCount = 0;
}

function updateMasterBeat(deltaTime) {
    masterBeatElapsed += deltaTime;

    while (masterBeatElapsed >= beatDuration) {
        masterBeatElapsed -= beatDuration;
        masterBeatIndex = (masterBeatIndex + 1) % 4;
        beatFlashTimer = 0.18;
    }

    if (beatFlashTimer > 0) {
        beatFlashTimer = Math.max(0, beatFlashTimer - deltaTime);
    }

    if (timingFeedbackTimer > 0) {
        timingFeedbackTimer = Math.max(
            0,
            timingFeedbackTimer - deltaTime
        );
    }
}

function isCorrectBeat(relay) {
    return (
        masterBeatIndex === relay.beatTarget &&
        masterBeatElapsed <= beatWindow
    );
}

// ============================================
// START GAME
// ============================================

startButton.addEventListener("click", function () {
    gameStarted = true;
    startScreen.style.display = "none";

    startLevel1();

    statusText.textContent =
        "Mission started! Complete Level 1 to unlock Level 2.";
});

// ============================================
// LEVEL 1
// ============================================

function startLevel1() {
    level = 1;
    score = 0;
    timer = 120;
    maxTime = 120;

    gameRunning = true;
    gameWon = false;
    gameOver = false;
    isPaused = false;

    player.x = 60;
    player.y = 430;

    createLevel1Relays();
    obstacles = [];

    tutorialStarted = false;
    tutorialStep = 0;

    resetEMP();

    selectedRelay = 0;
    lastUsedSwitch = null;

    invulnerabilityTime = 1.5;
    timerAccumulator = 0;

    resetMasterBeat();
    lockLevel2();

    updateHUD();

    tutorialTitle.textContent = "Level 1 - Tutorial";
    tutorialText.textContent =
        "Move towards the relays and synchronize them in order.";

    tutorialProgress.textContent =
        "Tutorial: Move towards the first relay.";

    statusText.textContent = "Level 1 started!";
    pauseButton.textContent = "⏸ PAUSE";
}

// ============================================
// LEVEL 2
// ============================================

function startLevel2() {
    if (!level2Unlocked) {
        statusText.textContent =
            "Complete Level 1 first to unlock Level 2!";
        return;
    }

    level = 2;
    score = 0;
    timer = 90;
    maxTime = 90;

    gameRunning = true;
    gameWon = false;
    gameOver = false;
    isPaused = false;

    player.x = 60;
    player.y = 430;

    createLevel2Relays();
    createObstacles();

    tutorialStarted = true;
    tutorialStep = 3;

    resetEMP();

    selectedRelay = 0;
    lastUsedSwitch = null;

    invulnerabilityTime = 1.5;
    timerAccumulator = 0;

    resetMasterBeat();

    updateHUD();

    tutorialTitle.textContent = "Level 2 - High Pressure";
    tutorialText.textContent =
        "Synchronize all relays while avoiding moving auger hoppers.";

    tutorialProgress.textContent =
        "Level 2: Final challenge.";

    statusText.textContent = "Level 2 started!";
    pauseButton.textContent = "⏸ PAUSE";
}

// ============================================
// RESET EMP
// ============================================

function resetEMP() {
    empWarning = false;
    empActive = false;
    empLockedRelay = null;

    empCooldown = 12;
    empTimer = 0;
    empWarningTimer = 0;

    empStatusText.textContent = "EMP: Inactive";
}

// ============================================
// PLAYER MOVEMENT
// ============================================

function updatePlayer(deltaTime) {
    let dx = 0;
    let dy = 0;

    if (keys.ArrowUp || keys.w) dy--;
    if (keys.ArrowDown || keys.s) dy++;
    if (keys.ArrowLeft || keys.a) dx--;
    if (keys.ArrowRight || keys.d) dx++;

    if (dx !== 0 && dy !== 0) {
        dx *= 0.7071;
        dy *= 0.7071;
    }

    player.x += dx * player.speed * deltaTime;
    player.y += dy * player.speed * deltaTime;

    player.x = Math.max(
        10,
        Math.min(canvas.width - player.width - 10, player.x)
    );

    player.y = Math.max(
        10,
        Math.min(canvas.height - player.height - 10, player.y)
    );

    if (level === 1 && player.x >= 140 && !tutorialStarted) {
        tutorialStarted = true;

        tutorialText.textContent =
            "Great! Move towards the first relay and activate it during Beat 1.";

        tutorialProgress.textContent =
            "Tutorial: First relay unlocked.";
    }
}

// ============================================
// FIND NEAREST RELAY
// ============================================

function findNearestRelay() {
    let nearest = -1;
    let shortestDistance = 100;

    relays.forEach((relay, index) => {
        const dx = player.x + player.width / 2 - relay.x;
        const dy = player.y + player.height / 2 - relay.y;

        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < shortestDistance && !relay.synced) {
            shortestDistance = distance;
            nearest = index;
        }
    });

    return nearest;
}

// ============================================
// ACTIVATE RELAY - PHASE 17
// ============================================

function activateRelay(index) {
    if (
        !gameStarted ||
        !gameRunning ||
        isPaused ||
        gameOver ||
        gameWon
    ) {
        return;
    }

    if (index < 0 || index >= relays.length) return;

    const relay = relays[index];

    if (relay.synced) {
        statusText.textContent =
            "This relay is already synchronized.";
        return;
    }

    if (empActive && empLockedRelay === index) {
        statusText.textContent =
            "EMP pulse! This relay is temporarily locked.";
        return;
    }

    if (level === 1 && !tutorialStarted) {
        statusText.textContent =
            "Move closer to begin the tutorial.";
        return;
    }

    const dx = player.x + player.width / 2 - relay.x;
    const dy = player.y + player.height / 2 - relay.y;

    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > 110) {
        statusText.textContent = "Move closer to the relay!";
        return;
    }

    // Relays must be activated in order.
    const nextRelay = relays.findIndex(item => !item.synced);

    if (index !== nextRelay) {
        statusText.textContent =
            "Synchronize the relays in order!";
        return;
    }

    // PHASE 17: CHECK THE MASTER BEAT
    if (!isCorrectBeat(relay)) {
        missedBeatCount++;

        timingFeedback =
            "MISSED! WAIT FOR BEAT " + (relay.beatTarget + 1);

        timingFeedbackTimer = 1;

        statusText.textContent =
            "Wrong timing! Activate Relay " +
            (index + 1) +
            " during master beat " +
            (relay.beatTarget + 1) + ".";

        return;
    }

    // Correct beat
    perfectBeatCount++;

    timingFeedback = "PERFECT BEAT! +5";
    timingFeedbackTimer = 1;

    score += 5;

    // Rotate relay
    relay.angle = (relay.angle + 45) % 360;

    score += 10;

    lastUsedSwitch = index;
    selectedRelay = index;

    if (relay.angle === relay.target) {
        relay.synced = true;
        score += 50;

        statusText.textContent =
            "Excellent! Relay " + (index + 1) + " synchronized!";

        tutorialStep++;
        updateTutorial();
    } else {
        statusText.textContent =
            "Relay " +
            (index + 1) +
            " rotated to " +
            relay.angle +
            "°.";
    }

    updateHUD();

    // Check level completion
    if (relays.every(item => item.synced)) {
        if (level === 1) {
            unlockLevel2();

            gameRunning = false;

            tutorialTitle.textContent =
                "🎉 Level 1 Completed!";

            tutorialText.textContent =
                "You synchronized all three relays. Level 2 is now unlocked!";

            tutorialProgress.textContent =
                "Level 2: UNLOCKED";

            statusText.textContent =
                "Congratulations! Click PLAY LEVEL 2 to continue.";
        } else {
            winGame();
        }
    }
}

// ============================================
// ACTIVATE NEAREST RELAY
// ============================================

function activateNearestRelay() {
    const nearest = findNearestRelay();

    if (nearest !== -1) {
        activateRelay(nearest);
    } else {
        statusText.textContent =
            "Move closer to an unsynchronized relay.";
    }
}

// ============================================
// SELECT RELAY
// ============================================

function selectRelay(index) {
    if (index >= 0 && index < relays.length) {
        selectedRelay = index;

        statusText.textContent =
            "Relay " + (index + 1) + " selected.";
    }
}

// ============================================
// TUTORIAL UPDATE
// ============================================

function updateTutorial() {
    if (level !== 1) return;

    if (tutorialStep === 1) {
        tutorialProgress.textContent =
            "Tutorial: First relay completed.";

        tutorialText.textContent =
            "Good work! Continue to the second relay.";

    } else if (tutorialStep === 2) {
        tutorialProgress.textContent =
            "Tutorial: Second relay completed.";

        tutorialText.textContent =
            "One more relay remaining!";

    } else if (tutorialStep >= 3) {
        tutorialProgress.textContent =
            "Tutorial: All relays synchronized!";

        tutorialText.textContent =
            "Level 1 completed. Level 2 is unlocked!";
    }
}

// ============================================
// EMP SYSTEM
// ============================================

function updateEMP(deltaTime) {
    if (empActive) {
        empTimer -= deltaTime;

        if (empTimer <= 0) {
            empActive = false;
            empLockedRelay = null;
            empCooldown = 12;

            empStatusText.textContent = "EMP: Inactive";
            statusText.textContent =
                "EMP pulse ended. Relays unlocked.";
        }

        return;
    }

    if (empWarning) {
        empWarningTimer -= deltaTime;

        if (empWarningTimer <= 0) {
            empWarning = false;
            empActive = true;
            empTimer = 4;

            if (
                lastUsedSwitch !== null &&
                relays[lastUsedSwitch] &&
                !relays[lastUsedSwitch].synced
            ) {
                empLockedRelay = lastUsedSwitch;
            } else {
                empLockedRelay = null;
            }

            empStatusText.textContent = "EMP: ACTIVE!";

            statusText.textContent =
                empLockedRelay !== null
                    ? "EMP pulse! Your last-used relay is locked."
                    : "EMP pulse active! Stay alert.";
        }

        return;
    }

    empCooldown -= deltaTime;

    if (empCooldown <= 0) {
        empWarning = true;
        empWarningTimer = 3;

        empStatusText.textContent = "EMP: WARNING!";
        statusText.textContent =
            "Warning! EMP pulse incoming!";
    }
}

// ============================================
// OBSTACLE MOVEMENT
// ============================================

function updateObstacles(deltaTime) {
    if (level !== 2) return;

    obstacles.forEach(obstacle => {
        obstacle.x +=
            obstacle.speed * obstacle.direction * deltaTime;

        if (obstacle.x <= obstacle.minX) {
            obstacle.x = obstacle.minX;
            obstacle.direction = 1;
        }

        if (obstacle.x + obstacle.width >= obstacle.maxX) {
            obstacle.x = obstacle.maxX - obstacle.width;
            obstacle.direction = -1;
        }
    });
}

// ============================================
// COLLISION DETECTION
// ============================================

function checkCollision(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

function checkObstacleCollision() {
    if (level !== 2 || invulnerabilityTime > 0) return;

    for (const obstacle of obstacles) {
        if (checkCollision(player, obstacle)) {
            endGame("You were hit by a clogged auger hopper!");
            return;
        }
    }
}

// ============================================
// TIMER
// ============================================

function updateTimer(deltaTime) {
    if (level === 1 && !tutorialStarted) return;

    timerAccumulator += deltaTime;

    while (timerAccumulator >= 1) {
        timer--;
        timerAccumulator--;
    }

    if (timer <= 0) {
        timer = 0;
        endGame("Time is up! Mission failed.");
    }
}

// ============================================
// HUD UPDATE
// ============================================

function updateHUD() {
    levelText.textContent = level;
    scoreText.textContent = score;
    timerText.textContent = Math.ceil(timer);

    const completed = relays.filter(
        relay => relay.synced
    ).length;

    relayCountText.textContent = completed + " / 3";

    timerBar.style.width =
        Math.max(0, (timer / maxTime) * 100) + "%";

    relayBar.style.width =
        (completed / 3) * 100 + "%";
}

// ============================================
// DRAW BACKGROUND
// ============================================

function drawBackground() {
    const gradient = ctx.createLinearGradient(
        0, 0, 0, canvas.height
    );

    gradient.addColorStop(0, "#263b2b");
    gradient.addColorStop(1, "#101d17");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#70502e";

    ctx.fillRect(0, 460, 900, 90);
    ctx.fillRect(80, 370, 300, 25);
    ctx.fillRect(430, 300, 300, 25);
    ctx.fillRect(180, 190, 250, 25);
    ctx.fillRect(550, 150, 250, 25);

    ctx.fillStyle = "#a77a43";

    ctx.fillRect(0, 455, 900, 8);
    ctx.fillRect(80, 365, 300, 6);
    ctx.fillRect(430, 295, 300, 6);
    ctx.fillRect(180, 185, 250, 6);
    ctx.fillRect(550, 145, 250, 6);

    ctx.fillStyle = "rgba(240, 190, 90, 0.25)";

    for (let i = 0; i < 35; i++) {
        const x = (i * 83) % canvas.width;
        const y = (i * 47) % canvas.height;

        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
    }
}

// ============================================
// DRAW PLAYER
// ============================================

function drawPlayer() {
    ctx.fillStyle = "#f0c36a";

    ctx.fillRect(
        player.x,
        player.y,
        player.width,
        player.height
    );

    ctx.fillStyle = "#263b2b";

    ctx.fillRect(player.x + 6, player.y + 8, 5, 5);
    ctx.fillRect(player.x + 19, player.y + 8, 5, 5);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(player.x + 9, player.y + 25, 12, 3);

    ctx.fillStyle = "white";
    ctx.font = "12px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "PLAYER",
        player.x + player.width / 2,
        player.y - 8
    );
}

// ============================================
// DRAW MASTER BEAT INDICATOR
// ============================================

function drawMasterBeat() {
    const centerX = canvas.width / 2;

    ctx.save();

    ctx.fillStyle = "rgba(8, 18, 12, 0.82)";
    ctx.fillRect(centerX - 118, 8, 236, 72);

    ctx.strokeStyle = "#c99a4b";
    ctx.lineWidth = 2;
    ctx.strokeRect(centerX - 118, 8, 236, 72);

    ctx.textAlign = "center";
    ctx.fillStyle = "#ffe4a3";
    ctx.font = "bold 12px Arial";

    ctx.fillText("MASTER BEAT", centerX, 24);

    for (let i = 0; i < 4; i++) {
        const x = centerX - 66 + i * 44;
        const active = i === masterBeatIndex;

        const inWindow =
            active && masterBeatElapsed <= beatWindow;

        ctx.beginPath();
        ctx.arc(x, 47, inWindow ? 10 : 7, 0, Math.PI * 2);

        ctx.fillStyle = inWindow
            ? "#58ff91"
            : active
                ? "#d9a441"
                : "#536052";

        ctx.fill();

        ctx.strokeStyle = "#f7e3b2";
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.font = "10px Arial";

        ctx.fillText(String(i + 1), x, 69);
    }

    ctx.restore();
}

// ============================================
// DRAW TIMING FEEDBACK
// ============================================

function drawTimingFeedback() {
    if (timingFeedbackTimer <= 0) return;

    ctx.save();

    ctx.textAlign = "center";
    ctx.font = "bold 17px Arial";

    const success = timingFeedback.indexOf("PERFECT") === 0;

    ctx.fillStyle = success ? "#76ff9b" : "#ffd36b";

    ctx.fillText(
        timingFeedback,
        canvas.width / 2,
        105
    );

    ctx.restore();
}

// ============================================
// DRAW RELAYS
// ============================================

function drawRelays() {
    relays.forEach((relay, index) => {
        ctx.save();

        ctx.beginPath();
        ctx.arc(relay.x, relay.y, 29, 0, Math.PI * 2);

        ctx.fillStyle = relay.synced ? "#4caf50" : "#d99b38";
        ctx.fill();

        ctx.strokeStyle = "#fff0c0";
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.translate(relay.x, relay.y);
        ctx.rotate(relay.angle * Math.PI / 180);

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -22);

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 5;
        ctx.stroke();

        ctx.restore();

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 14px Arial";
        ctx.textAlign = "center";

        ctx.fillText("R" + (index + 1), relay.x, relay.y + 48);

        ctx.font = "12px Arial";

        ctx.fillText(
            "Target: " + relay.target + "°",
            relay.x,
            relay.y + 62
        );

        ctx.fillStyle = "#ffe08a";
        ctx.font = "bold 11px Arial";

        ctx.fillText(
            "BEAT " + (relay.beatTarget + 1),
            relay.x,
            relay.y + 76
        );

        if (empActive && empLockedRelay === index) {
            ctx.fillStyle = "rgba(255, 0, 0, 0.6)";

            ctx.beginPath();
            ctx.arc(relay.x, relay.y, 37, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "white";
            ctx.fillText("LOCKED", relay.x, relay.y - 40);
        }

        if (relay.synced) {
            ctx.fillStyle = "#a8ff9c";
            ctx.font = "bold 13px Arial";

            ctx.fillText(
                "✓ SYNCED",
                relay.x,
                relay.y - 42
            );
        }
    });
}

// ============================================
// DRAW OBSTACLES
// ============================================

function drawObstacles() {
    obstacles.forEach(obstacle => {
        ctx.fillStyle = "#777777";

        ctx.fillRect(
            obstacle.x,
            obstacle.y,
            obstacle.width,
            obstacle.height
        );

        ctx.fillStyle = "#e0a23b";

        ctx.fillRect(
            obstacle.x + 8,
            obstacle.y + 7,
            obstacle.width - 16,
            7
        );

        ctx.fillStyle = "#252525";
        ctx.font = "11px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            "AUGER",
            obstacle.x + obstacle.width / 2,
            obstacle.y + 28
        );
    });
}

// ============================================
// DRAW EMP EFFECT
// ============================================

function drawEMP() {
    if (empWarning) {
        ctx.fillStyle = "rgba(255, 160, 0, 0.18)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "#ffcc00";
        ctx.font = "bold 25px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            "⚡ EMP WARNING ⚡",
            canvas.width / 2,
            45
        );
    }

    if (empActive) {
        ctx.fillStyle = "rgba(0, 100, 255, 0.15)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "#8adfff";
        ctx.font = "bold 25px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            "⚡ EMP PULSE ACTIVE ⚡",
            canvas.width / 2,
            45
        );
    }
}

// ============================================
// END SCREEN
// ============================================

function drawEndScreen(title, message) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.textAlign = "center";

    ctx.fillStyle = "#f5c45e";
    ctx.font = "bold 40px Arial";

    ctx.fillText(title, canvas.width / 2, 220);

    ctx.fillStyle = "#ffffff";
    ctx.font = "20px Arial";

    ctx.fillText(message, canvas.width / 2, 270);

    ctx.font = "17px Arial";

    ctx.fillText(
        "Final Score: " + score,
        canvas.width / 2,
        320
    );

    ctx.fillText(
        "Press ENTER or click RESTART to play again",
        canvas.width / 2,
        370
    );
}

// ============================================
// PAUSE SCREEN
// ============================================

function drawPauseScreen() {
    ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#f5c45e";
    ctx.font = "bold 42px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "GAME PAUSED",
        canvas.width / 2,
        260
    );

    ctx.fillStyle = "white";
    ctx.font = "18px Arial";

    ctx.fillText(
        "Press P or click RESUME to continue",
        canvas.width / 2,
        310
    );
}

// ============================================
// END GAME
// ============================================

function endGame(message) {
    if (gameOver || gameWon) return;

    gameOver = true;
    gameRunning = false;

    statusText.textContent = message;
    empStatusText.textContent = "EMP: Inactive";
}

// ============================================
// WIN GAME
// ============================================

function winGame() {
    gameWon = true;
    gameRunning = false;

    score += 100;

    statusText.textContent =
        "Congratulations! You completed both levels!";

    updateHUD();
}

// ============================================
// PAUSE / RESUME
// ============================================

function togglePause() {
    if (!gameStarted || !gameRunning || gameOver || gameWon) {
        return;
    }

    isPaused = !isPaused;

    pauseButton.textContent = isPaused
        ? "▶ RESUME"
        : "⏸ PAUSE";

    statusText.textContent = isPaused
        ? "Game paused."
        : "Game resumed.";
}

// ============================================
// RESTART CURRENT LEVEL
// ============================================

function restartLevel() {
    if (level === 2 && level2Unlocked) {
        startLevel2();
    } else {
        startLevel1();
    }

    gameStarted = true;
    startScreen.style.display = "none";
}

// ============================================
// KEYBOARD CONTROLS
// ============================================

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

    if (lowerKey === "enter" && (gameOver || gameWon)) {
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

document.addEventListener("keydown", handleKeyDown);
document.addEventListener("keyup", handleKeyUp);

// ============================================
// MOUSE CONTROLS
// ============================================

canvas.addEventListener("click", function (event) {
    if (!gameStarted || !gameRunning || isPaused) return;

    const rect = canvas.getBoundingClientRect();

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const mouseX = (event.clientX - rect.left) * scaleX;
    const mouseY = (event.clientY - rect.top) * scaleY;

    let nearest = -1;
    let shortestDistance = 45;

    relays.forEach((relay, index) => {
        const dx = mouseX - relay.x;
        const dy = mouseY - relay.y;

        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < shortestDistance) {
            shortestDistance = distance;
            nearest = index;
        }
    });

    if (nearest !== -1) {
        activateRelay(nearest);
    }
});

// ============================================
// BUTTON EVENTS
// ============================================

pauseButton.addEventListener("click", togglePause);

restartButton.addEventListener("click", function () {
    restartLevel();
});

level2Button.addEventListener("click", function () {
    if (!level2Unlocked) {
        statusText.textContent =
            "Complete Level 1 first to unlock Level 2!";
        return;
    }

    startLevel2();
});

// ============================================
// GAME UPDATE
// ============================================

function updateGame(deltaTime) {
    if (!gameStarted || !gameRunning || isPaused) return;

    updatePlayer(deltaTime);
    updateMasterBeat(deltaTime);
    updateTimer(deltaTime);

    if (gameOver || gameWon) return;

    updateEMP(deltaTime);
    updateObstacles(deltaTime);

    if (invulnerabilityTime > 0) {
        invulnerabilityTime -= deltaTime;
    }

    checkObstacleCollision();
    updateHUD();
}

// ============================================
// GAME DRAW
// ============================================

function drawGame() {
    drawBackground();

    if (!gameStarted) return;

    drawMasterBeat();
    drawTimingFeedback();
    drawRelays();
    drawObstacles();
    drawPlayer();
    drawEMP();

    if (isPaused) {
        drawPauseScreen();
    }

    if (gameOver) {
        drawEndScreen("GAME OVER", "Mission failed!");
    }

    if (gameWon) {
        drawEndScreen(
            "MISSION COMPLETE!",
            "You saved the Granary!"
        );
    }
}

// ============================================
// MAIN GAME LOOP
// ============================================

function gameLoop(timestamp) {
    if (!previousFrameTime) {
        previousFrameTime = timestamp;
    }

    let deltaTime =
        (timestamp - previousFrameTime) / 1000;

    previousFrameTime = timestamp;

    deltaTime = Math.min(deltaTime, 0.05);

    updateGame(deltaTime);
    drawGame();

    requestAnimationFrame(gameLoop);
}

// ============================================
// INITIALIZE GAME
// ============================================

function initializeGame() {
    createLevel1Relays();
    lockLevel2();
    updateHUD();
    drawGame();

    requestAnimationFrame(gameLoop);
}

initializeGame();// ============================================
// GRANARY CHRONOGRAPH - PHASE 17
// Advanced Master Beat Timing
// ============================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// HUD ELEMENTS
const levelText = document.getElementById("level");
const scoreText = document.getElementById("score");
const timerText = document.getElementById("timer");
const relayCountText = document.getElementById("relayCount");
const timerBar = document.getElementById("timerBar");
const relayBar = document.getElementById("relayBar");

const statusText = document.getElementById("status");
const empStatusText = document.getElementById("empStatus");

const tutorialTitle = document.getElementById("tutorialTitle");
const tutorialText = document.getElementById("tutorialText");
const tutorialProgress = document.getElementById("tutorialProgress");

const startScreen = document.getElementById("startScreen");
const startButton = document.getElementById("startButton");
const pauseButton = document.getElementById("pauseButton");
const restartButton = document.getElementById("restartButton");
const level2Button = document.getElementById("level2Button");

// ============================================
// GAME VARIABLES
// ============================================

let gameStarted = false;
let gameRunning = true;
let gameWon = false;
let gameOver = false;
let isPaused = false;

let level = 1;
let score = 0;
let timer = 120;
let maxTime = 120;

let level2Unlocked = false;
let selectedRelay = 0;
let lastUsedSwitch = null;

let tutorialStarted = false;
let tutorialStep = 0;

let empWarning = false;
let empActive = false;
let empLockedRelay = null;
let empCooldown = 12;
let empTimer = 0;
let empWarningTimer = 0;

let timerAccumulator = 0;
let previousFrameTime = 0;
let invulnerabilityTime = 1.5;

// ============================================
// PHASE 17: MASTER BEAT SYSTEM
// ============================================

const beatDuration = 1;
const beatWindow = 0.24;

let masterBeatElapsed = 0;
let masterBeatIndex = 0;
let beatFlashTimer = 0;

let timingFeedback = "WAIT FOR THE MASTER BEAT";
let timingFeedbackTimer = 0;

let perfectBeatCount = 0;
let missedBeatCount = 0;

// ============================================
// KEYBOARD INPUT
// ============================================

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

// ============================================
// PLAYER
// ============================================

const player = {
    x: 60,
    y: 430,
    width: 30,
    height: 38,
    speed: 240
};

// ============================================
// RELAYS
// ============================================

let relays = [];

function createLevel1Relays() {
    relays = [
        {
            x: 285,
            y: 230,
            angle: 0,
            target: 90,
            beatTarget: 0,
            synced: false
        },
        {
            x: 570,
            y: 230,
            angle: 0,
            target: 180,
            beatTarget: 1,
            synced: false
        },
        {
            x: 800,
            y: 380,
            angle: 0,
            target: 270,
            beatTarget: 2,
            synced: false
        }
    ];
}

function createLevel2Relays() {
    relays = [
        {
            x: 200,
            y: 230,
            angle: 0,
            target: 135,
            beatTarget: 1,
            synced: false
        },
        {
            x: 450,
            y: 230,
            angle: 0,
            target: 225,
            beatTarget: 2,
            synced: false
        },
        {
            x: 700,
            y: 230,
            angle: 0,
            target: 315,
            beatTarget: 3,
            synced: false
        }
    ];
}

// ============================================
// OBSTACLES
// ============================================

let obstacles = [];

function createObstacles() {
    obstacles = [
        {
            x: 320,
            y: 340,
            width: 75,
            height: 35,
            speed: 100,
            direction: 1,
            minX: 260,
            maxX: 480
        },
        {
            x: 700,
            y: 120,
            width: 75,
            height: 35,
            speed: 130,
            direction: -1,
            minX: 570,
            maxX: 790
        }
    ];
}

// ============================================
// LEVEL 2 LOCK / UNLOCK
// ============================================

function lockLevel2() {
    level2Unlocked = false;
    level2Button.disabled = true;
    level2Button.textContent = "🔒 LEVEL 2 LOCKED";
}

function unlockLevel2() {
    level2Unlocked = true;
    level2Button.disabled = false;
    level2Button.textContent = "🔓 PLAY LEVEL 2";
}

// ============================================
// MASTER BEAT FUNCTIONS
// ============================================

function resetMasterBeat() {
    masterBeatElapsed = 0;
    masterBeatIndex = 0;
    beatFlashTimer = 0.24;

    timingFeedback = "WAIT FOR THE MASTER BEAT";
    timingFeedbackTimer = 1.5;

    perfectBeatCount = 0;
    missedBeatCount = 0;
}

function updateMasterBeat(deltaTime) {
    masterBeatElapsed += deltaTime;

    while (masterBeatElapsed >= beatDuration) {
        masterBeatElapsed -= beatDuration;
        masterBeatIndex = (masterBeatIndex + 1) % 4;
        beatFlashTimer = 0.18;
    }

    if (beatFlashTimer > 0) {
        beatFlashTimer = Math.max(0, beatFlashTimer - deltaTime);
    }

    if (timingFeedbackTimer > 0) {
        timingFeedbackTimer = Math.max(
            0,
            timingFeedbackTimer - deltaTime
        );
    }
}

function isCorrectBeat(relay) {
    return (
        masterBeatIndex === relay.beatTarget &&
        masterBeatElapsed <= beatWindow
    );
}

// ============================================
// START GAME
// ============================================

startButton.addEventListener("click", function () {
    gameStarted = true;
    startScreen.style.display = "none";

    startLevel1();

    statusText.textContent =
        "Mission started! Complete Level 1 to unlock Level 2.";
});

// ============================================
// LEVEL 1
// ============================================

function startLevel1() {
    level = 1;
    score = 0;
    timer = 120;
    maxTime = 120;

    gameRunning = true;
    gameWon = false;
    gameOver = false;
    isPaused = false;

    player.x = 60;
    player.y = 430;

    createLevel1Relays();
    obstacles = [];

    tutorialStarted = false;
    tutorialStep = 0;

    resetEMP();

    selectedRelay = 0;
    lastUsedSwitch = null;

    invulnerabilityTime = 1.5;
    timerAccumulator = 0;

    resetMasterBeat();
    lockLevel2();

    updateHUD();

    tutorialTitle.textContent = "Level 1 - Tutorial";
    tutorialText.textContent =
        "Move towards the relays and synchronize them in order.";

    tutorialProgress.textContent =
        "Tutorial: Move towards the first relay.";

    statusText.textContent = "Level 1 started!";
    pauseButton.textContent = "⏸ PAUSE";
}

// ============================================
// LEVEL 2
// ============================================

function startLevel2() {
    if (!level2Unlocked) {
        statusText.textContent =
            "Complete Level 1 first to unlock Level 2!";
        return;
    }

    level = 2;
    score = 0;
    timer = 90;
    maxTime = 90;

    gameRunning = true;
    gameWon = false;
    gameOver = false;
    isPaused = false;

    player.x = 60;
    player.y = 430;

    createLevel2Relays();
    createObstacles();

    tutorialStarted = true;
    tutorialStep = 3;

    resetEMP();

    selectedRelay = 0;
    lastUsedSwitch = null;

    invulnerabilityTime = 1.5;
    timerAccumulator = 0;

    resetMasterBeat();

    updateHUD();

    tutorialTitle.textContent = "Level 2 - High Pressure";
    tutorialText.textContent =
        "Synchronize all relays while avoiding moving auger hoppers.";

    tutorialProgress.textContent =
        "Level 2: Final challenge.";

    statusText.textContent = "Level 2 started!";
    pauseButton.textContent = "⏸ PAUSE";
}

// ============================================
// RESET EMP
// ============================================

function resetEMP() {
    empWarning = false;
    empActive = false;
    empLockedRelay = null;

    empCooldown = 12;
    empTimer = 0;
    empWarningTimer = 0;

    empStatusText.textContent = "EMP: Inactive";
}

// ============================================
// PLAYER MOVEMENT
// ============================================

function updatePlayer(deltaTime) {
    let dx = 0;
    let dy = 0;

    if (keys.ArrowUp || keys.w) dy--;
    if (keys.ArrowDown || keys.s) dy++;
    if (keys.ArrowLeft || keys.a) dx--;
    if (keys.ArrowRight || keys.d) dx++;

    if (dx !== 0 && dy !== 0) {
        dx *= 0.7071;
        dy *= 0.7071;
    }

    player.x += dx * player.speed * deltaTime;
    player.y += dy * player.speed * deltaTime;

    player.x = Math.max(
        10,
        Math.min(canvas.width - player.width - 10, player.x)
    );

    player.y = Math.max(
        10,
        Math.min(canvas.height - player.height - 10, player.y)
    );

    if (level === 1 && player.x >= 140 && !tutorialStarted) {
        tutorialStarted = true;

        tutorialText.textContent =
            "Great! Move towards the first relay and activate it during Beat 1.";

        tutorialProgress.textContent =
            "Tutorial: First relay unlocked.";
    }
}

// ============================================
// FIND NEAREST RELAY
// ============================================

function findNearestRelay() {
    let nearest = -1;
    let shortestDistance = 100;

    relays.forEach((relay, index) => {
        const dx = player.x + player.width / 2 - relay.x;
        const dy = player.y + player.height / 2 - relay.y;

        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < shortestDistance && !relay.synced) {
            shortestDistance = distance;
            nearest = index;
        }
    });

    return nearest;
}

// ============================================
// ACTIVATE RELAY - PHASE 17
// ============================================

function activateRelay(index) {
    if (
        !gameStarted ||
        !gameRunning ||
        isPaused ||
        gameOver ||
        gameWon
    ) {
        return;
    }

    if (index < 0 || index >= relays.length) return;

    const relay = relays[index];

    if (relay.synced) {
        statusText.textContent =
            "This relay is already synchronized.";
        return;
    }

    if (empActive && empLockedRelay === index) {
        statusText.textContent =
            "EMP pulse! This relay is temporarily locked.";
        return;
    }

    if (level === 1 && !tutorialStarted) {
        statusText.textContent =
            "Move closer to begin the tutorial.";
        return;
    }

    const dx = player.x + player.width / 2 - relay.x;
    const dy = player.y + player.height / 2 - relay.y;

    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > 110) {
        statusText.textContent = "Move closer to the relay!";
        return;
    }

    // Relays must be activated in order.
    const nextRelay = relays.findIndex(item => !item.synced);

    if (index !== nextRelay) {
        statusText.textContent =
            "Synchronize the relays in order!";
        return;
    }

    // PHASE 17: CHECK THE MASTER BEAT
    if (!isCorrectBeat(relay)) {
        missedBeatCount++;

        timingFeedback =
            "MISSED! WAIT FOR BEAT " + (relay.beatTarget + 1);

        timingFeedbackTimer = 1;

        statusText.textContent =
            "Wrong timing! Activate Relay " +
            (index + 1) +
            " during master beat " +
            (relay.beatTarget + 1) + ".";

        return;
    }

    // Correct beat
    perfectBeatCount++;

    timingFeedback = "PERFECT BEAT! +5";
    timingFeedbackTimer = 1;

    score += 5;

    // Rotate relay
    relay.angle = (relay.angle + 45) % 360;

    score += 10;

    lastUsedSwitch = index;
    selectedRelay = index;

    if (relay.angle === relay.target) {
        relay.synced = true;
        score += 50;

        statusText.textContent =
            "Excellent! Relay " + (index + 1) + " synchronized!";

        tutorialStep++;
        updateTutorial();
    } else {
        statusText.textContent =
            "Relay " +
            (index + 1) +
            " rotated to " +
            relay.angle +
            "°.";
    }

    updateHUD();

    // Check level completion
    if (relays.every(item => item.synced)) {
        if (level === 1) {
            unlockLevel2();

            gameRunning = false;

            tutorialTitle.textContent =
                "🎉 Level 1 Completed!";

            tutorialText.textContent =
                "You synchronized all three relays. Level 2 is now unlocked!";

            tutorialProgress.textContent =
                "Level 2: UNLOCKED";

            statusText.textContent =
                "Congratulations! Click PLAY LEVEL 2 to continue.";
        } else {
            winGame();
        }
    }
}

// ============================================
// ACTIVATE NEAREST RELAY
// ============================================

function activateNearestRelay() {
    const nearest = findNearestRelay();

    if (nearest !== -1) {
        activateRelay(nearest);
    } else {
        statusText.textContent =
            "Move closer to an unsynchronized relay.";
    }
}

// ============================================
// SELECT RELAY
// ============================================

function selectRelay(index) {
    if (index >= 0 && index < relays.length) {
        selectedRelay = index;

        statusText.textContent =
            "Relay " + (index + 1) + " selected.";
    }
}

// ============================================
// TUTORIAL UPDATE
// ============================================

function updateTutorial() {
    if (level !== 1) return;

    if (tutorialStep === 1) {
        tutorialProgress.textContent =
            "Tutorial: First relay completed.";

        tutorialText.textContent =
            "Good work! Continue to the second relay.";

    } else if (tutorialStep === 2) {
        tutorialProgress.textContent =
            "Tutorial: Second relay completed.";

        tutorialText.textContent =
            "One more relay remaining!";

    } else if (tutorialStep >= 3) {
        tutorialProgress.textContent =
            "Tutorial: All relays synchronized!";

        tutorialText.textContent =
            "Level 1 completed. Level 2 is unlocked!";
    }
}

// ============================================
// EMP SYSTEM
// ============================================

function updateEMP(deltaTime) {
    if (empActive) {
        empTimer -= deltaTime;

        if (empTimer <= 0) {
            empActive = false;
            empLockedRelay = null;
            empCooldown = 12;

            empStatusText.textContent = "EMP: Inactive";
            statusText.textContent =
                "EMP pulse ended. Relays unlocked.";
        }

        return;
    }

    if (empWarning) {
        empWarningTimer -= deltaTime;

        if (empWarningTimer <= 0) {
            empWarning = false;
            empActive = true;
            empTimer = 4;

            if (
                lastUsedSwitch !== null &&
                relays[lastUsedSwitch] &&
                !relays[lastUsedSwitch].synced
            ) {
                empLockedRelay = lastUsedSwitch;
            } else {
                empLockedRelay = null;
            }

            empStatusText.textContent = "EMP: ACTIVE!";

            statusText.textContent =
                empLockedRelay !== null
                    ? "EMP pulse! Your last-used relay is locked."
                    : "EMP pulse active! Stay alert.";
        }

        return;
    }

    empCooldown -= deltaTime;

    if (empCooldown <= 0) {
        empWarning = true;
        empWarningTimer = 3;

        empStatusText.textContent = "EMP: WARNING!";
        statusText.textContent =
            "Warning! EMP pulse incoming!";
    }
}

// ============================================
// OBSTACLE MOVEMENT
// ============================================

function updateObstacles(deltaTime) {
    if (level !== 2) return;

    obstacles.forEach(obstacle => {
        obstacle.x +=
            obstacle.speed * obstacle.direction * deltaTime;

        if (obstacle.x <= obstacle.minX) {
            obstacle.x = obstacle.minX;
            obstacle.direction = 1;
        }

        if (obstacle.x + obstacle.width >= obstacle.maxX) {
            obstacle.x = obstacle.maxX - obstacle.width;
            obstacle.direction = -1;
        }
    });
}

// ============================================
// COLLISION DETECTION
// ============================================

function checkCollision(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

function checkObstacleCollision() {
    if (level !== 2 || invulnerabilityTime > 0) return;

    for (const obstacle of obstacles) {
        if (checkCollision(player, obstacle)) {
            endGame("You were hit by a clogged auger hopper!");
            return;
        }
    }
}

// ============================================
// TIMER
// ============================================

function updateTimer(deltaTime) {
    if (level === 1 && !tutorialStarted) return;

    timerAccumulator += deltaTime;

    while (timerAccumulator >= 1) {
        timer--;
        timerAccumulator--;
    }

    if (timer <= 0) {
        timer = 0;
        endGame("Time is up! Mission failed.");
    }
}

// ============================================
// HUD UPDATE
// ============================================

function updateHUD() {
    levelText.textContent = level;
    scoreText.textContent = score;
    timerText.textContent = Math.ceil(timer);

    const completed = relays.filter(
        relay => relay.synced
    ).length;

    relayCountText.textContent = completed + " / 3";

    timerBar.style.width =
        Math.max(0, (timer / maxTime) * 100) + "%";

    relayBar.style.width =
        (completed / 3) * 100 + "%";
}

// ============================================
// DRAW BACKGROUND
// ============================================

function drawBackground() {
    const gradient = ctx.createLinearGradient(
        0, 0, 0, canvas.height
    );

    gradient.addColorStop(0, "#263b2b");
    gradient.addColorStop(1, "#101d17");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#70502e";

    ctx.fillRect(0, 460, 900, 90);
    ctx.fillRect(80, 370, 300, 25);
    ctx.fillRect(430, 300, 300, 25);
    ctx.fillRect(180, 190, 250, 25);
    ctx.fillRect(550, 150, 250, 25);

    ctx.fillStyle = "#a77a43";

    ctx.fillRect(0, 455, 900, 8);
    ctx.fillRect(80, 365, 300, 6);
    ctx.fillRect(430, 295, 300, 6);
    ctx.fillRect(180, 185, 250, 6);
    ctx.fillRect(550, 145, 250, 6);

    ctx.fillStyle = "rgba(240, 190, 90, 0.25)";

    for (let i = 0; i < 35; i++) {
        const x = (i * 83) % canvas.width;
        const y = (i * 47) % canvas.height;

        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
    }
}

// ============================================
// DRAW PLAYER
// ============================================

function drawPlayer() {
    ctx.fillStyle = "#f0c36a";

    ctx.fillRect(
        player.x,
        player.y,
        player.width,
        player.height
    );

    ctx.fillStyle = "#263b2b";

    ctx.fillRect(player.x + 6, player.y + 8, 5, 5);
    ctx.fillRect(player.x + 19, player.y + 8, 5, 5);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(player.x + 9, player.y + 25, 12, 3);

    ctx.fillStyle = "white";
    ctx.font = "12px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "PLAYER",
        player.x + player.width / 2,
        player.y - 8
    );
}

// ============================================
// DRAW MASTER BEAT INDICATOR
// ============================================

function drawMasterBeat() {
    const centerX = canvas.width / 2;

    ctx.save();

    ctx.fillStyle = "rgba(8, 18, 12, 0.82)";
    ctx.fillRect(centerX - 118, 8, 236, 72);

    ctx.strokeStyle = "#c99a4b";
    ctx.lineWidth = 2;
    ctx.strokeRect(centerX - 118, 8, 236, 72);

    ctx.textAlign = "center";
    ctx.fillStyle = "#ffe4a3";
    ctx.font = "bold 12px Arial";

    ctx.fillText("MASTER BEAT", centerX, 24);

    for (let i = 0; i < 4; i++) {
        const x = centerX - 66 + i * 44;
        const active = i === masterBeatIndex;

        const inWindow =
            active && masterBeatElapsed <= beatWindow;

        ctx.beginPath();
        ctx.arc(x, 47, inWindow ? 10 : 7, 0, Math.PI * 2);

        ctx.fillStyle = inWindow
            ? "#58ff91"
            : active
                ? "#d9a441"
                : "#536052";

        ctx.fill();

        ctx.strokeStyle = "#f7e3b2";
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.font = "10px Arial";

        ctx.fillText(String(i + 1), x, 69);
    }

    ctx.restore();
}

// ============================================
// DRAW TIMING FEEDBACK
// ============================================

function drawTimingFeedback() {
    if (timingFeedbackTimer <= 0) return;

    ctx.save();

    ctx.textAlign = "center";
    ctx.font = "bold 17px Arial";

    const success = timingFeedback.indexOf("PERFECT") === 0;

    ctx.fillStyle = success ? "#76ff9b" : "#ffd36b";

    ctx.fillText(
        timingFeedback,
        canvas.width / 2,
        105
    );

    ctx.restore();
}

// ============================================
// DRAW RELAYS
// ============================================

function drawRelays() {
    relays.forEach((relay, index) => {
        ctx.save();

        ctx.beginPath();
        ctx.arc(relay.x, relay.y, 29, 0, Math.PI * 2);

        ctx.fillStyle = relay.synced ? "#4caf50" : "#d99b38";
        ctx.fill();

        ctx.strokeStyle = "#fff0c0";
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.translate(relay.x, relay.y);
        ctx.rotate(relay.angle * Math.PI / 180);

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -22);

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 5;
        ctx.stroke();

        ctx.restore();

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 14px Arial";
        ctx.textAlign = "center";

        ctx.fillText("R" + (index + 1), relay.x, relay.y + 48);

        ctx.font = "12px Arial";

        ctx.fillText(
            "Target: " + relay.target + "°",
            relay.x,
            relay.y + 62
        );

        ctx.fillStyle = "#ffe08a";
        ctx.font = "bold 11px Arial";

        ctx.fillText(
            "BEAT " + (relay.beatTarget + 1),
            relay.x,
            relay.y + 76
        );

        if (empActive && empLockedRelay === index) {
            ctx.fillStyle = "rgba(255, 0, 0, 0.6)";

            ctx.beginPath();
            ctx.arc(relay.x, relay.y, 37, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "white";
            ctx.fillText("LOCKED", relay.x, relay.y - 40);
        }

        if (relay.synced) {
            ctx.fillStyle = "#a8ff9c";
            ctx.font = "bold 13px Arial";

            ctx.fillText(
                "✓ SYNCED",
                relay.x,
                relay.y - 42
            );
        }
    });
}

// ============================================
// DRAW OBSTACLES
// ============================================

function drawObstacles() {
    obstacles.forEach(obstacle => {
        ctx.fillStyle = "#777777";

        ctx.fillRect(
            obstacle.x,
            obstacle.y,
            obstacle.width,
            obstacle.height
        );

        ctx.fillStyle = "#e0a23b";

        ctx.fillRect(
            obstacle.x + 8,
            obstacle.y + 7,
            obstacle.width - 16,
            7
        );

        ctx.fillStyle = "#252525";
        ctx.font = "11px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            "AUGER",
            obstacle.x + obstacle.width / 2,
            obstacle.y + 28
        );
    });
}

// ============================================
// DRAW EMP EFFECT
// ============================================

function drawEMP() {
    if (empWarning) {
        ctx.fillStyle = "rgba(255, 160, 0, 0.18)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "#ffcc00";
        ctx.font = "bold 25px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            "⚡ EMP WARNING ⚡",
            canvas.width / 2,
            45
        );
    }

    if (empActive) {
        ctx.fillStyle = "rgba(0, 100, 255, 0.15)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "#8adfff";
        ctx.font = "bold 25px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            "⚡ EMP PULSE ACTIVE ⚡",
            canvas.width / 2,
            45
        );
    }
}

// ============================================
// END SCREEN
// ============================================

function drawEndScreen(title, message) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.textAlign = "center";

    ctx.fillStyle = "#f5c45e";
    ctx.font = "bold 40px Arial";

    ctx.fillText(title, canvas.width / 2, 220);

    ctx.fillStyle = "#ffffff";
    ctx.font = "20px Arial";

    ctx.fillText(message, canvas.width / 2, 270);

    ctx.font = "17px Arial";

    ctx.fillText(
        "Final Score: " + score,
        canvas.width / 2,
        320
    );

    ctx.fillText(
        "Press ENTER or click RESTART to play again",
        canvas.width / 2,
        370
    );
}

// ============================================
// PAUSE SCREEN
// ============================================

function drawPauseScreen() {
    ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#f5c45e";
    ctx.font = "bold 42px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "GAME PAUSED",
        canvas.width / 2,
        260
    );

    ctx.fillStyle = "white";
    ctx.font = "18px Arial";

    ctx.fillText(
        "Press P or click RESUME to continue",
        canvas.width / 2,
        310
    );
}

// ============================================
// END GAME
// ============================================

function endGame(message) {
    if (gameOver || gameWon) return;

    gameOver = true;
    gameRunning = false;

    statusText.textContent = message;
    empStatusText.textContent = "EMP: Inactive";
}

// ============================================
// WIN GAME
// ============================================

function winGame() {
    gameWon = true;
    gameRunning = false;

    score += 100;

    statusText.textContent =
        "Congratulations! You completed both levels!";

    updateHUD();
}

// ============================================
// PAUSE / RESUME
// ============================================

function togglePause() {
    if (!gameStarted || !gameRunning || gameOver || gameWon) {
        return;
    }

    isPaused = !isPaused;

    pauseButton.textContent = isPaused
        ? "▶ RESUME"
        : "⏸ PAUSE";

    statusText.textContent = isPaused
        ? "Game paused."
        : "Game resumed.";
}

// ============================================
// RESTART CURRENT LEVEL
// ============================================

function restartLevel() {
    if (level === 2 && level2Unlocked) {
        startLevel2();
    } else {
        startLevel1();
    }

    gameStarted = true;
    startScreen.style.display = "none";
}

// ============================================
// KEYBOARD CONTROLS
// ============================================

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

    if (lowerKey === "enter" && (gameOver || gameWon)) {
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

document.addEventListener("keydown", handleKeyDown);
document.addEventListener("keyup", handleKeyUp);

// ============================================
// MOUSE CONTROLS
// ============================================

canvas.addEventListener("click", function (event) {
    if (!gameStarted || !gameRunning || isPaused) return;

    const rect = canvas.getBoundingClientRect();

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const mouseX = (event.clientX - rect.left) * scaleX;
    const mouseY = (event.clientY - rect.top) * scaleY;

    let nearest = -1;
    let shortestDistance = 45;

    relays.forEach((relay, index) => {
        const dx = mouseX - relay.x;
        const dy = mouseY - relay.y;

        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < shortestDistance) {
            shortestDistance = distance;
            nearest = index;
        }
    });

    if (nearest !== -1) {
        activateRelay(nearest);
    }
});

// ============================================
// BUTTON EVENTS
// ============================================

pauseButton.addEventListener("click", togglePause);

restartButton.addEventListener("click", function () {
    restartLevel();
});

level2Button.addEventListener("click", function () {
    if (!level2Unlocked) {
        statusText.textContent =
            "Complete Level 1 first to unlock Level 2!";
        return;
    }

    startLevel2();
});

// ============================================
// GAME UPDATE
// ============================================

function updateGame(deltaTime) {
    if (!gameStarted || !gameRunning || isPaused) return;

    updatePlayer(deltaTime);
    updateMasterBeat(deltaTime);
    updateTimer(deltaTime);

    if (gameOver || gameWon) return;

    updateEMP(deltaTime);
    updateObstacles(deltaTime);

    if (invulnerabilityTime > 0) {
        invulnerabilityTime -= deltaTime;
    }

    checkObstacleCollision();
    updateHUD();
}

// ============================================
// GAME DRAW
// ============================================

function drawGame() {
    drawBackground();

    if (!gameStarted) return;

    drawMasterBeat();
    drawTimingFeedback();
    drawRelays();
    drawObstacles();
    drawPlayer();
    drawEMP();

    if (isPaused) {
        drawPauseScreen();
    }

    if (gameOver) {
        drawEndScreen("GAME OVER", "Mission failed!");
    }

    if (gameWon) {
        drawEndScreen(
            "MISSION COMPLETE!",
            "You saved the Granary!"
        );
    }
}

// ============================================
// MAIN GAME LOOP
// ============================================

function gameLoop(timestamp) {
    if (!previousFrameTime) {
        previousFrameTime = timestamp;
    }

    let deltaTime =
        (timestamp - previousFrameTime) / 1000;

    previousFrameTime = timestamp;

    deltaTime = Math.min(deltaTime, 0.05);

    updateGame(deltaTime);
    drawGame();

    requestAnimationFrame(gameLoop);
}

// ============================================
// INITIALIZE GAME
// ============================================

function initializeGame() {
    createLevel1Relays();
    lockLevel2();
    updateHUD();
    drawGame();

    requestAnimationFrame(gameLoop);
}

initializeGame();













