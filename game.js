
/* ============================================
   GRANARY CHRONOGRAPH
   PHASE 20 - HOPPER COLLISION & DIFFICULTY
   Includes Phases 17, 18 and 19
============================================ */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// HUD
const levelText = document.getElementById("level");
const scoreText = document.getElementById("score");
const timerText = document.getElementById("timer");
const relayCountText = document.getElementById("relayCount");
const timerBar = document.getElementById("timerBar");
const relayBar = document.getElementById("relayBar");
const statusText = document.getElementById("status");
const empStatusText = document.getElementById("empStatus");
const phase20Status = document.getElementById("phase20Status");
const damageCountText = document.getElementById("damageCount");
const difficultyText = document.getElementById("difficulty");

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

let timerAccumulator = 0;
let previousFrameTime = 0;
let invulnerabilityTime = 1.5;

// ============================================
// PHASE 17 - MASTER BEAT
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
// PHASE 18 - SPLIT LAP-HANDS
// ============================================

let activeHand = "A";
const HAND_STEP = 45;

// ============================================
// PHASE 19 - EMP SYSTEM
// ============================================

let empWarning = false;
let empActive = false;

let empLockedRelay = null;
let empLockedHand = null;
let lastUsedHand = null;

let empRecoveryTimer = 0;
let empCooldown = 12;
let empTimer = 0;
let empWarningTimer = 0;

// ============================================
// PHASE 20 - HOPPER COLLISION SYSTEM
// ============================================

let collisionCount = 0;
let playerInvincible = false;
let invincibleTimer = 0;
let damageFlash = 0;

let difficultyMultiplier = 1;
let hopperWarning = false;
let hopperWarningTimer = 0;

const DAMAGE_RECOVERY_TIME = 2;
const HOPPER_WARNING_TIME = 1.5;
const COLLISION_PENALTY = 10;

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
            x: 285, y: 230,
            handA: 0, handB: 0,
            targetA: 90, targetB: 180,
            beatTarget: 0,
            synced: false
        },
        {
            x: 570, y: 230,
            handA: 0, handB: 0,
            targetA: 180, targetB: 270,
            beatTarget: 1,
            synced: false
        },
        {
            x: 800, y: 380,
            handA: 0, handB: 0,
            targetA: 270, targetB: 0,
            beatTarget: 2,
            synced: false
        }
    ];
}

function createLevel2Relays() {
    relays = [
        {
            x: 200, y: 230,
            handA: 0, handB: 45,
            targetA: 135, targetB: 225,
            beatTarget: 1,
            synced: false
        },
        {
            x: 450, y: 230,
            handA: 0, handB: 45,
            targetA: 225, targetB: 315,
            beatTarget: 2,
            synced: false
        },
        {
            x: 700, y: 230,
            handA: 0, handB: 45,
            targetA: 315, targetB: 45,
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
// MASTER BEAT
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

    beatFlashTimer = Math.max(0, beatFlashTimer - deltaTime);
    timingFeedbackTimer = Math.max(0, timingFeedbackTimer - deltaTime);
}

function isCorrectBeat(relay) {
    return masterBeatIndex === relay.beatTarget &&
           masterBeatElapsed <= beatWindow;
}

// ============================================
// START GAME
// ============================================

startButton.addEventListener("click", function () {
    gameStarted = true;
    startScreen.style.display = "none";
    startLevel1();

    statusText.textContent =
        "Mission started! Synchronize both hands of every relay.";
});

// ============================================
// RESET PHASE 20
// ============================================

function resetPhase20() {
    collisionCount = 0;

    playerInvincible = false;
    invincibleTimer = 0;
    damageFlash = 0;

    difficultyMultiplier = 1;

    hopperWarning = false;
    hopperWarningTimer = 0;

    phase20Status.textContent = "Hopper Safety: Ready";
}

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
    resetMasterBeat();
    resetPhase20();

    selectedRelay = 0;
    lastUsedSwitch = null;
    lastUsedHand = null;
    activeHand = "A";

    invulnerabilityTime = 1.5;
    timerAccumulator = 0;

    lockLevel2();
    updateHUD();

    tutorialTitle.textContent =
        "Level 1 - Split Lap-Hand Tutorial";

    tutorialText.textContent =
        "Move towards the first relay. Align both hands using Q and E.";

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
    resetMasterBeat();
    resetPhase20();

    selectedRelay = 0;
    lastUsedSwitch = null;
    lastUsedHand = null;
    activeHand = "A";

    invulnerabilityTime = 1.5;
    timerAccumulator = 0;

    updateHUD();

    tutorialTitle.textContent =
        "Level 2 - High Pressure";

    tutorialText.textContent =
        "Align both lap-hands while avoiding moving auger hoppers and EMP pulses.";

    tutorialProgress.textContent =
        "Level 2: Final challenge.";

    statusText.textContent = "Level 2 started!";
    pauseButton.textContent = "⏸ PAUSE";
}

// ============================================
// PHASE 19 - RESET EMP
// ============================================

function resetEMP() {
    empWarning = false;
    empActive = false;

    empLockedRelay = null;
    empLockedHand = null;

    lastUsedHand = null;
    empRecoveryTimer = 0;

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
            "Use Q for Hand A and E for Hand B. Align both hands with their targets.";

        tutorialProgress.textContent =
            "Tutorial: First relay unlocked.";
    }
}

// ============================================
// FIND NEAREST RELAY
// ============================================

function findNearestRelay() {
    let nearest = -1;
    let shortestDistance = 110;

    relays.forEach((relay, index) => {
        const dx = player.x + player.width / 2 - relay.x;
        const dy = player.y + player.height / 2 - relay.y;

        const distance = Math.hypot(dx, dy);

        if (distance < shortestDistance && !relay.synced) {
            shortestDistance = distance;
            nearest = index;
        }
    });

    return nearest;
}

// ============================================
// CURRENT RELAY
// ============================================

function getCurrentRelay() {
    if (
        selectedRelay >= 0 &&
        selectedRelay < relays.length &&
        !relays[selectedRelay].synced
    ) {
        return {
            relay: relays[selectedRelay],
            index: selectedRelay
        };
    }

    const index = relays.findIndex(relay => !relay.synced);

    if (index === -1) return null;

    selectedRelay = index;

    return {
        relay: relays[index],
        index: index
    };
}

// ============================================
// ROTATE HANDS
// ============================================

function rotateRelayHand(hand) {
    if (
        !gameStarted ||
        !gameRunning ||
        isPaused ||
        gameOver ||
        gameWon
    ) return;

    const current = getCurrentRelay();
    if (!current) return;

    const relay = current.relay;
    const index = current.index;

    const dx = player.x + player.width / 2 - relay.x;
    const dy = player.y + player.height / 2 - relay.y;
    const distance = Math.hypot(dx, dy);

    if (distance > 110) {
        statusText.textContent =
            "Move closer to Relay " + (index + 1) + "!";
        return;
    }

    if (
        empActive &&
        empLockedRelay === index &&
        empLockedHand === hand
    ) {
        statusText.textContent =
            "EMP pulse! Hand " + hand + " is locked.";
        return;
    }

    if (level === 1 && !tutorialStarted) {
        statusText.textContent =
            "Move closer to begin the tutorial.";
        return;
    }

    if (!isCorrectBeat(relay)) {
        missedBeatCount++;

        timingFeedback =
            "MISSED! WAIT FOR BEAT " + (relay.beatTarget + 1);

        timingFeedbackTimer = 1;

        statusText.textContent =
            "Wrong timing! Use the assigned master beat.";

        return;
    }

    if (hand === "A") {
        relay.handA = (relay.handA + HAND_STEP) % 360;
    } else {
        relay.handB = (relay.handB + HAND_STEP) % 360;
    }

    activeHand = hand;
    selectedRelay = index;

    lastUsedSwitch = index;
    lastUsedHand = hand;

    perfectBeatCount++;
    score += 5;

    timingFeedback = "PERFECT BEAT! +5";
    timingFeedbackTimer = 1;

    statusText.textContent =
        "Relay " + (index + 1) +
        " Hand " + hand + " rotated successfully.";

    checkRelaySynchronization(index);
    updateHUD();
}

// ============================================
// RELAY SYNCHRONIZATION
// ============================================

function checkRelaySynchronization(index) {
    const relay = relays[index];

    const handAAligned = relay.handA === relay.targetA;
    const handBAligned = relay.handB === relay.targetB;

    if (handAAligned && handBAligned) {
        relay.synced = true;

        score += 100;

        statusText.textContent =
            "PERFECT! Relay " + (index + 1) + " synchronized!";

        tutorialStep++;
        updateTutorial();
        checkLevelCompletion();

    } else if (handAAligned) {
        statusText.textContent =
            "Hand A aligned! Now align Hand B.";

    } else if (handBAligned) {
        statusText.textContent =
            "Hand B aligned! Now align Hand A.";
    }
}

// ============================================
// LEVEL COMPLETION
// ============================================

function checkLevelCompletion() {
    if (!relays.every(relay => relay.synced)) return;

    if (level === 1) {
        unlockLevel2();

        gameRunning = false;

        tutorialTitle.textContent =
            "🎉 Level 1 Completed!";

        tutorialText.textContent =
            "All six lap-hands are synchronized. Level 2 is unlocked!";

        tutorialProgress.textContent =
            "Level 2: UNLOCKED";

        statusText.textContent =
            "Congratulations! Click PLAY LEVEL 2 to continue.";

    } else {
        winGame();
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
            "Both hands aligned! Continue to Relay 2.";

    } else if (tutorialStep === 2) {
        tutorialProgress.textContent =
            "Tutorial: Second relay completed.";

        tutorialText.textContent =
            "Great work! Align both hands of the final relay.";

    } else if (tutorialStep >= 3) {
        tutorialProgress.textContent =
            "Tutorial: All relays synchronized!";

        tutorialText.textContent =
            "Level 1 completed. Level 2 is unlocked!";
    }
}

// ============================================
// PHASE 19 - EMP LOCK AND RECOVERY
// ============================================

function updateEMP(deltaTime) {

    if (empRecoveryTimer > 0) {
        empRecoveryTimer = Math.max(
            0,
            empRecoveryTimer - deltaTime
        );

        if (
            empRecoveryTimer === 0 &&
            !empWarning &&
            !empActive
        ) {
            empStatusText.textContent = "EMP: Cooldown";
        }
    }

    if (empActive) {
        empTimer = Math.max(0, empTimer - deltaTime);

        empStatusText.textContent =
            empLockedRelay !== null
                ? "EMP: HAND " + empLockedHand +
                  " LOCKED (" + empTimer.toFixed(1) + "s)"
                : "EMP: ACTIVE (" + empTimer.toFixed(1) + "s)";

        if (empTimer <= 0) {
            empActive = false;

            empLockedRelay = null;
            empLockedHand = null;

            empCooldown = 12;
            empRecoveryTimer = 2.2;

            empStatusText.textContent =
                "EMP: SYSTEM RECOVERED";

            statusText.textContent =
                "SYSTEM RECOVERED! Both lap-hands operational.";

            timingFeedback = "SYSTEM RECOVERED!";
            timingFeedbackTimer = 1.8;
        }

        return;
    }

    if (empWarning) {
        empWarningTimer = Math.max(
            0,
            empWarningTimer - deltaTime
        );

        empStatusText.textContent =
            "EMP: WARNING (" + empWarningTimer.toFixed(1) + "s)";

        if (empWarningTimer <= 0) {
            empWarning = false;
            empActive = true;
            empTimer = 4;

            if (
                lastUsedSwitch !== null &&
                relays[lastUsedSwitch] &&
                !relays[lastUsedSwitch].synced &&
                (lastUsedHand === "A" || lastUsedHand === "B")
            ) {
                empLockedRelay = lastUsedSwitch;
                empLockedHand = lastUsedHand;
            } else {
                empLockedRelay = null;
                empLockedHand = null;
            }

            empStatusText.textContent =
                empLockedRelay !== null
                    ? "EMP: " + empLockedHand + " HAND LOCKED"
                    : "EMP: ACTIVE";

            statusText.textContent =
                empLockedRelay !== null
                    ? "EMP HIT! Relay " +
                      (empLockedRelay + 1) +
                      " Hand " + empLockedHand + " locked."
                    : "EMP pulse active! No hand was locked.";
        }

        return;
    }

    empCooldown = Math.max(0, empCooldown - deltaTime);

    if (empCooldown <= 0) {
        empWarning = true;
        empWarningTimer = 3;

        empStatusText.textContent = "EMP: WARNING (3.0s)";

        statusText.textContent =
            "EMP WARNING! A pulse is incoming.";
    } else if (empRecoveryTimer <= 0) {
        empStatusText.textContent =
            "EMP: Cooldown (" + empCooldown.toFixed(1) + "s)";
    }
}

// ============================================
// PHASE 20 - DIFFICULTY PROGRESSION
// ============================================

function updateDifficulty() {
    const completedRelays = relays.filter(
        relay => relay.synced
    ).length;

    const baseDifficulty = level === 2 ? 1.4 : 1;

    difficultyMultiplier = Math.min(
        2,
        baseDifficulty + completedRelays * 0.15
    );

    if (difficultyText) {
        difficultyText.textContent =
            difficultyMultiplier.toFixed(1) + "x";
    }
}

// ============================================
// PHASE 20 - HOPPER MOVEMENT
// ============================================

function updateObstacles(deltaTime) {
    if (level !== 2) return;

    obstacles.forEach(obstacle => {

        obstacle.x +=
            obstacle.speed *
            difficultyMultiplier *
            obstacle.direction *
            deltaTime;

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

// ============================================
// PHASE 20 - HOPPER WARNING
// ============================================

function updateHopperWarning() {
    if (level !== 2) {
        hopperWarning = false;
        return;
    }

    hopperWarning = false;

    const playerCenterX = player.x + player.width / 2;
    const playerCenterY = player.y + player.height / 2;

    for (const obstacle of obstacles) {

        const obstacleCenterX = obstacle.x + obstacle.width / 2;
        const obstacleCenterY = obstacle.y + obstacle.height / 2;

        const distance = Math.hypot(
            playerCenterX - obstacleCenterX,
            playerCenterY - obstacleCenterY
        );

        if (distance < 145) {
            hopperWarning = true;
            break;
        }
    }

    if (hopperWarning) {
        hopperWarningTimer = HOPPER_WARNING_TIME;

        if (!playerInvincible) {
            phase20Status.textContent =
                "⚠ WARNING: Hopper approaching!";
        }
    } else if (!playerInvincible) {
        phase20Status.textContent =
            "Hopper Safety: Ready";
    }
}

// ============================================
// PHASE 20 - PLAYER DAMAGE
// ============================================

function handlePlayerDamage() {
    if (playerInvincible || level !== 2) return;

    collisionCount++;

    score = Math.max(0, score - COLLISION_PENALTY);

    playerInvincible = true;
    invincibleTimer = DAMAGE_RECOVERY_TIME;

    damageFlash = 0.5;

    phase20Status.textContent =
        "⚠ COLLISION! Protection activated.";

    statusText.textContent =
        "Hopper collision! -10 points. Move away!";

    timingFeedback = "HOPPER HIT! -10";
    timingFeedbackTimer = 1.2;

    updateHUD();
}

// ============================================
// PHASE 20 - COLLISION CHECK
// ============================================

function checkObstacleCollision() {
    if (
        level !== 2 ||
        playerInvincible ||
        invulnerabilityTime > 0
    ) return;

    for (const obstacle of obstacles) {
        if (checkCollision(player, obstacle)) {
            handlePlayerDamage();
            return;
        }
    }
}

// ============================================
// PHASE 20 - DAMAGE RECOVERY
// ============================================

function updateDamageRecovery(deltaTime) {

    if (invulnerabilityTime > 0) {
        invulnerabilityTime = Math.max(
            0,
            invulnerabilityTime - deltaTime
        );
    }

    if (invincibleTimer > 0) {
        invincibleTimer = Math.max(
            0,
            invincibleTimer - deltaTime
        );

        if (invincibleTimer === 0) {
            playerInvincible = false;

            phase20Status.textContent =
                "✓ Collision protection recovered!";

            statusText.textContent =
                "Protection recovered! Continue your mission.";
        }
    }

    if (damageFlash > 0) {
        damageFlash = Math.max(
            0,
            damageFlash - deltaTime
        );
    }

    if (hopperWarningTimer > 0) {
        hopperWarningTimer = Math.max(
            0,
            hopperWarningTimer - deltaTime
        );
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

    damageCountText.textContent = collisionCount;

    if (difficultyText) {
        difficultyText.textContent =
            difficultyMultiplier.toFixed(1) + "x";
    }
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
    ctx.save();

    // PHASE 20 - FLASHING DAMAGE EFFECT
    if (playerInvincible) {
        if (Math.floor(performance.now() / 100) % 2 === 0) {
            ctx.globalAlpha = 0.35;
        }
    }

    ctx.fillStyle = playerInvincible ? "#ff4444" : "#f0c36a";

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

    ctx.restore();

    ctx.fillStyle = "white";
    ctx.font = "12px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "PLAYER",
        player.x + player.width / 2,
        player.y - 8
    );

    if (playerInvincible) {
        ctx.strokeStyle = "#ff6666";
        ctx.lineWidth = 2;

        ctx.beginPath();

        ctx.arc(
            player.x + player.width / 2,
            player.y + player.height / 2,
            27,
            0,
            Math.PI * 2
        );

        ctx.stroke();
    }
}

// ============================================
// DRAW MASTER BEAT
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

        ctx.arc(
            x,
            47,
            inWindow ? 10 : 7,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = inWindow
            ? "#58ff91"
            : active ? "#d9a441" : "#536052";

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
// DRAW LAP-HANDS
// ============================================

function drawHand(angle, length, color, width) {
    const radians = (angle - 90) * Math.PI / 180;

    const endX = Math.cos(radians) * length;
    const endY = Math.sin(radians) * length;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(endX, endY);

    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(endX, endY, 4, 0, Math.PI * 2);

    ctx.fillStyle = color;
    ctx.fill();
}

// ============================================
// DRAW RELAYS
// ============================================

function drawRelays() {
    relays.forEach((relay, index) => {
        ctx.save();
        ctx.translate(relay.x, relay.y);

        ctx.beginPath();
        ctx.arc(0, 0, 31, 0, Math.PI * 2);

        ctx.fillStyle = relay.synced ? "#4caf50" : "#d99b38";
        ctx.fill();

        ctx.strokeStyle = "#fff0c0";
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);

        ctx.fillStyle = "#ffffff";
        ctx.fill();

        drawHand(relay.handA, 23, "#ffffff", 4);
        drawHand(relay.handB, 17, "#43e5ff", 3);

        ctx.restore();

        ctx.textAlign = "center";
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 14px Arial";

        ctx.fillText("R" + (index + 1), relay.x, relay.y + 48);

        ctx.font = "11px Arial";
        ctx.fillStyle = "#ffffff";

        ctx.fillText(
            "A: " + relay.handA + "° / " + relay.targetA + "°",
            relay.x,
            relay.y + 62
        );

        ctx.fillStyle = "#43e5ff";

        ctx.fillText(
            "B: " + relay.handB + "° / " + relay.targetB + "°",
            relay.x,
            relay.y + 75
        );

        ctx.fillStyle = "#ffe08a";
        ctx.font = "bold 11px Arial";

        ctx.fillText(
            "BEAT " + (relay.beatTarget + 1),
            relay.x,
            relay.y + 89
        );

        // EMP HAND LOCK
        if (empActive && empLockedRelay === index) {
            ctx.fillStyle = "rgba(255,0,0,0.28)";

            ctx.beginPath();
            ctx.arc(relay.x, relay.y, 39, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#ff7777";
            ctx.font = "bold 11px Arial";

            ctx.fillText(
                "HAND " + empLockedHand + " LOCKED",
                relay.x,
                relay.y - 42
            );
        }

        if (relay.synced) {
            ctx.fillStyle = "#a8ff9c";
            ctx.font = "bold 13px Arial";

            ctx.fillText("✓ SYNCED", relay.x, relay.y - 42);
        }
    });
}

// ============================================
// DRAW CONTROL GUIDE
// ============================================

function drawControlGuide() {
    ctx.save();

    ctx.fillStyle = "rgba(0,0,0,0.65)";
    ctx.fillRect(12, 10, 205, 94);

    ctx.fillStyle = "#f5d58a";
    ctx.font = "bold 12px Arial";
    ctx.textAlign = "left";

    ctx.fillText("SPLIT LAP-HAND CONTROLS", 22, 29);

    ctx.fillStyle = "#ffffff";
    ctx.font = "11px Arial";

    ctx.fillText("Q - Rotate Hand A", 22, 48);

    ctx.fillStyle = "#43e5ff";
    ctx.fillText("E - Rotate Hand B", 22, 64);

    ctx.fillStyle = "#ffffff";
    ctx.fillText("WASD / Arrows - Move", 22, 80);
    ctx.fillText("P - Pause", 22, 96);

    ctx.restore();
}

// ============================================
// DRAW OBSTACLES
// ============================================

function drawObstacles() {
    obstacles.forEach(obstacle => {
        ctx.save();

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

        // PHASE 20 - WARNING BORDER
        const playerNear =
            Math.abs(
                (player.x + player.width / 2) -
                (obstacle.x + obstacle.width / 2)
            ) < 145 &&
            Math.abs(
                (player.y + player.height / 2) -
                (obstacle.y + obstacle.height / 2)
            ) < 90;

        if (playerNear) {
            ctx.strokeStyle = "#ff4444";
            ctx.lineWidth = 3;

            ctx.strokeRect(
                obstacle.x - 5,
                obstacle.y - 5,
                obstacle.width + 10,
                obstacle.height + 10
            );
        }

        ctx.restore();
    });
}

// ============================================
// PHASE 20 - WARNING DISPLAY
// ============================================

function drawHopperWarning() {
    if (!hopperWarning || level !== 2) return;

    ctx.save();

    ctx.fillStyle = "rgba(255,0,0,0.17)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#ff5555";
    ctx.font = "bold 23px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "⚠ HOPPER APPROACHING! MOVE AWAY!",
        canvas.width / 2,
        155
    );

    ctx.restore();
}

// ============================================
// PHASE 19 - DRAW EMP
// ============================================

function drawEMP() {
    if (empWarning) {
        ctx.fillStyle = "rgba(255,160,0,0.18)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "#ffcc00";
        ctx.font = "bold 25px Arial";
        ctx.textAlign = "center";

        ctx.fillText("⚡ EMP WARNING ⚡", canvas.width / 2, 125);
    }

    if (empActive) {
        ctx.fillStyle = "rgba(0,100,255,0.15)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "#8adfff";
        ctx.font = "bold 25px Arial";
        ctx.textAlign = "center";

        ctx.fillText("⚡ EMP PULSE ACTIVE ⚡", canvas.width / 2, 125);
    }

    if (
        !empActive &&
        !empWarning &&
        empRecoveryTimer > 0
    ) {
        ctx.fillStyle = "#83ffb0";
        ctx.font = "bold 18px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            "✓ SYSTEM RECOVERED",
            canvas.width / 2,
            130
        );
    }
}

// ============================================
// END SCREEN
// ============================================

function drawEndScreen(title, message) {
    ctx.fillStyle = "rgba(0,0,0,0.8)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.textAlign = "center";

    ctx.fillStyle = "#f5c45e";
    ctx.font = "bold 40px Arial";

    ctx.fillText(title, canvas.width / 2, 200);

    ctx.fillStyle = "#ffffff";
    ctx.font = "20px Arial";

    ctx.fillText(message, canvas.width / 2, 250);

    ctx.font = "17px Arial";

    ctx.fillText(
        "Final Score: " + score,
        canvas.width / 2,
        300
    );

    ctx.fillText(
        "Hopper Collisions: " + collisionCount,
        canvas.width / 2,
        335
    );

    ctx.fillText(
        "Press ENTER or click RESTART to play again",
        canvas.width / 2,
        390
    );
}

// ============================================
// PAUSE SCREEN
// ============================================

function drawPauseScreen() {
    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#f5c45e";
    ctx.font = "bold 42px Arial";
    ctx.textAlign = "center";

    ctx.fillText("GAME PAUSED", canvas.width / 2, 260);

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
    if (
        !gameStarted ||
        !gameRunning ||
        gameOver ||
        gameWon
    ) return;

    isPaused = !isPaused;

    pauseButton.textContent = isPaused
        ? "▶ RESUME"
        : "⏸ PAUSE";

    statusText.textContent = isPaused
        ? "Game paused."
        : "Game resumed.";
}

// ============================================
// RESTART LEVEL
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

    if (lowerKey === "q" && !event.repeat) {
        event.preventDefault();
        rotateRelayHand("A");
    }

    if (lowerKey === "e" && !event.repeat) {
        event.preventDefault();
        rotateRelayHand("B");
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

    if (key in keys) keys[key] = false;

    if (["w", "a", "s", "d"].includes(lowerKey)) {
        keys[lowerKey] = false;
    }
}

document.addEventListener("keydown", handleKeyDown);
document.addEventListener("keyup", handleKeyUp);

// ============================================
// SELECT RELAY
// ============================================

function selectRelay(index) {
    if (
        index >= 0 &&
        index < relays.length &&
        !relays[index].synced
    ) {
        selectedRelay = index;

        statusText.textContent =
            "Relay " + (index + 1) + " selected.";
    }
}

// ============================================
// MOUSE CONTROLS
// ============================================

canvas.addEventListener("click", function(event) {
    if (!gameStarted || !gameRunning || isPaused) return;

    const rect = canvas.getBoundingClientRect();

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const mouseX = (event.clientX - rect.left) * scaleX;
    const mouseY = (event.clientY - rect.top) * scaleY;

    let nearest = -1;
    let shortestDistance = 45;

    relays.forEach((relay, index) => {
        const distance = Math.hypot(
            mouseX - relay.x,
            mouseY - relay.y
        );

        if (distance < shortestDistance) {
            shortestDistance = distance;
            nearest = index;
        }
    });

    if (nearest !== -1) {
        selectRelay(nearest);

        statusText.textContent =
            "Relay " + (nearest + 1) +
            " selected. Use Q and E to rotate its hands.";
    }
});

// ============================================
// BUTTON EVENTS
// ============================================

pauseButton.addEventListener("click", togglePause);

restartButton.addEventListener("click", restartLevel);

level2Button.addEventListener("click", function() {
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

    updateDifficulty();
    updateObstacles(deltaTime);

    updateDamageRecovery(deltaTime);
    updateHopperWarning();

    checkObstacleCollision();

    updateHUD();
}

// ============================================
// GAME DRAW
// ============================================

function drawGame() {
    drawBackground();

    if (!gameStarted) return;

    drawControlGuide();
    drawMasterBeat();
    drawTimingFeedback();

    drawRelays();
    drawObstacles();
    drawHopperWarning();

    drawPlayer();
    drawEMP();

    if (isPaused) {
        drawPauseScreen();
    }

    if (gameOver) {
        drawEndScreen(
            "GAME OVER",
            "Mission failed!"
        );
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
    resetEMP();
    resetPhase20();

    updateHUD();
    drawGame();

    requestAnimationFrame(gameLoop);
}

initializeGame();
