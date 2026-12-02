
// Draw detailed grain elevator background
function drawBackground() {

    // Main wall
    const gradient = ctx.createLinearGradient(0, 0, 0, 550);
    gradient.addColorStop(0, "#75502f");
    gradient.addColorStop(1, "#b68a52");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 900, 550);

    // Industrial wall panels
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

// Detailed silo
function drawSilo(x, y, width, height) {

    // Main silo body
    const gradient = ctx.createLinearGradient(x, 0, x + width, 0);
    gradient.addColorStop(0, "#625b4b");
    gradient.addColorStop(0.5, "#c0b59a");
    gradient.addColorStop(1, "#6b6251");

    ctx.fillStyle = gradient;
    ctx.fillRect(x, y, width, height);

    // Top cover
    ctx.fillStyle = "#40382d";
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y, width / 2, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Grain inside lower section
    ctx.fillStyle = "#d4a348";
    ctx.fillRect(x + 12, y + height - 80, width - 24, 65);

    // Metal horizontal divisions
    ctx.strokeStyle = "#40382d";
    ctx.lineWidth = 4;

    for (let i = 60; i < height; i += 70) {
        ctx.beginPath();
        ctx.moveTo(x, y + i);
        ctx.lineTo(x + width, y + i);
        ctx.stroke();
    }

    // Outline
    ctx.strokeStyle = "#30271d";
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, width, height);
}

// Metal platforms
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

// Connecting pipes
function drawPipe(x, y, width) {

    ctx.fillStyle = "#5d625e";
    ctx.fillRect(x, y, width, 15);

    ctx.fillStyle = "#b8b8a9";
    ctx.fillRect(x, y, width, 4);

    ctx.strokeStyle = "#282a27";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, width, 15);
}

// Warning signs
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


