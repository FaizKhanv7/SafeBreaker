let level = 1;
let coins = 0;
let lives = 3;

let pointerAngle = 0;
let targetAngle = 0;
let speed = 2;
let direction = 1;
let highscore = 0;
let isAnimating = true;
let isGameOver = false;
let animationFrameId = null;
const tolerance = 15;

const pointer = document.getElementById('pointer');
const targetCoin = document.getElementById('target-coin');
const messageDisplay = document.getElementById('message');
const levelDisplay = document.getElementById('level-display');
const coinsDisplay = document.getElementById('coins-display');
const livesDisplay = document.getElementById('lives-display');
const highscoreDisplay = document.getElementById('highscore-display');
const screenWrapper = document.getElementById('screen-wrapper');
let confettiContainer = null;

function setTarget() {
    targetAngle = Math.floor(Math.random() * 360);
    targetCoin.style.transform = `rotate(${targetAngle}deg)`;
}

function stopGameLoop() {
    if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }
}

function gameLoop() {
    if (!isAnimating) return;

    if (direction > 0) {
        pointerAngle = (pointerAngle + speed) % 360;
    } else {
        pointerAngle = (pointerAngle - speed) % 360;
    }
    pointer.style.transform = `translate(-50%, -100%) rotate(${pointerAngle}deg)`;

    animationFrameId = requestAnimationFrame(gameLoop);
}

function updateStats() {
    levelDisplay.textContent = level;
    coinsDisplay.textContent = coins;
    livesDisplay.textContent = lives;
    highscoreDisplay.textContent = highscore;
}

let messageTimeoutId = null;

function showMessage(text, color, duration = 0) {
    if (messageTimeoutId) {
        clearTimeout(messageTimeoutId);
    }

    messageDisplay.textContent = text;
    messageDisplay.style.color = color;

    if (duration > 0) {
        messageTimeoutId = setTimeout(() => {
            messageDisplay.textContent = '';
        }, duration);
    }
}

function createConfetti() {
    if (!screenWrapper) return;

    if (!confettiContainer) {
        confettiContainer = document.createElement('div');
        confettiContainer.id = 'confetti-container';
        screenWrapper.appendChild(confettiContainer);
    }

    const colors = ['#ffd166', '#ff6b6b', '#4ecdc4', '#1e90ff', '#ffe66d'];

    for (let i = 0; i < 24; i++) {
        const piece = document.createElement('div');
        piece.className = 'coin-confetti-piece';
        piece.style.left = `${Math.random() * 100}%`;
        piece.style.setProperty('--drift', `${(Math.random() - 0.5) * 220}px`);
        piece.style.setProperty('--scale', `${0.7 + Math.random() * 0.7}`);
        piece.style.animationDuration = `${1.2 + Math.random() * 0.8}s`;
        piece.style.animationDelay = `${Math.random() * 0.15}s`;
        piece.style.background = colors[Math.floor(Math.random() * colors.length)];
        confettiContainer.appendChild(piece);

        setTimeout(() => {
            piece.remove();
        }, 1800);
    }
}

function checkHit() {
    let diff = Math.abs(pointerAngle - targetAngle);
    diff = Math.min(diff, 360 - diff);

    if (diff <= tolerance) {
        coins++;
        direction *= -1;

        if (coins > highscore) {
            highscore = coins;
        }

        if (coins >= 5) {
            levelUp();
        } else {
            showMessage('Nice!', '#2ed573', 500);
            setTarget();
        }
    } else {
        triggerShake();
        lives--;

        if (lives <= 0) {
            endGame();
        } else {
            showMessage('Miss!', '#ff4757', 500);
            isAnimating = false;
            stopGameLoop();

            setTimeout(() => {
                isAnimating = true;
                gameLoop();
            }, 500);
        }
    }

    updateStats();
}

function levelUp() {
    isAnimating = false;
    stopGameLoop();
    createConfetti();
    showMessage('Safe Opened Successfully!', '#1e90ff', 2000);

    setTimeout(() => {
        level++;
        coins = 0;
        speed += 1.5;

        setTarget();
        isAnimating = true;
        updateStats();
        gameLoop();
    }, 2000);
}

function triggerShake() {
    if (!screenWrapper) return;

    screenWrapper.classList.add('shake-effect');

    setTimeout(() => {
        screenWrapper.classList.remove('shake-effect');
    }, 500);
}

function startNewGame() {
    stopGameLoop();
    level = 1;
    coins = 0;
    lives = 3;
    pointerAngle = 0;
    targetAngle = 0;
    speed = 2;
    direction = 1;
    isAnimating = true;
    isGameOver = false;

    setTarget();
    updateStats();
    showMessage('', '#ffffff');
    gameLoop();
}

function endGame() {
    isAnimating = false;
    isGameOver = true;
    stopGameLoop();
    showMessage('Game Over! Press SPACE to restart.', '#ff4757');
}

document.addEventListener('keydown', (event) => {
    if (event.code !== 'Space') return;

    event.preventDefault();

    if (isGameOver) {
        startNewGame();
        return;
    }

    if (isAnimating) {
        checkHit();
    }
});

startNewGame();