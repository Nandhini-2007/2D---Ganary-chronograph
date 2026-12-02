
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Game settings
let gameRunning = true;
let currentLevel = 1;
let score = 0;

// Initial game screen
function drawGame() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#b68a52";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#402b18";
    ctx.font = "30px Arial";
    ctx.fillText("Granary Chronograph", 280, 100);

    ctx.font = "20px Arial";
    ctx.fillText("Level: " + currentLevel, 30, 40);
    ctx.fillText("Score: " + score, 750, 40);

}

function gameLoop() {

    if (gameRunning) {
        drawGame();
    }

    requestAnimationFrame(gameLoop);
}

gameLoop();
