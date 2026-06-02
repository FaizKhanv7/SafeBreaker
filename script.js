const WORD_SETS = {
    rickroll: ["never", "gonna", "give", "you", "up"],
    queen:    ["we", "will", "rock", "you"],
    allstar:  ["somebody", "once", "told", "me"]
};

let currentWords = WORD_SETS.rickroll;
let noteSpeed = 3;
let currentIndex = 0;
let wordIndex = 0;
let wordProgress = 0;
let score = 0;
let lives = 5;
let combo = 0;
let gameOver = false;
let gameStarted = false;
const notes = [];

// --- Audio ---
let audioCtx = null;

function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
}

function playTone(freq, duration, type = 'sine', volume = 0.3) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
}

function playHit() {
    playTone(880, 0.1);
    playTone(1320, 0.08, 'sine', 0.12);
}

function playMiss() {
    playTone(180, 0.25, 'sawtooth', 0.18);
}


function playGameOver() {
    [440, 349, 294, 220].forEach((f, i) => setTimeout(() => playTone(f, 0.3), i * 160));
}

function playWin() {
    [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => playTone(f, 0.25), i * 120));
}

// --- DOM refs ---
const game         = document.getElementById('game');
const scoreDiv     = document.getElementById('score');
const livesDiv     = document.getElementById('lives');
const endOverlay   = document.getElementById('end-overlay');
const endText      = document.getElementById('end-text');
const endScoreDiv  = document.getElementById('end-score');
const restartBtn   = document.getElementById('restart-btn');
const wordDisplayDiv = document.getElementById('word-display');
const comboDisplay = document.getElementById('combo-display');
const startScreen  = document.getElementById('start-screen');
const startHighscore = document.getElementById('start-highscore');

// --- High score ---
function getHighScore() {
    return parseInt(localStorage.getItem('keybeat_highscore') || '0', 10);
}

function saveHighScore(s) {
    if (s > getHighScore()) localStorage.setItem('keybeat_highscore', String(s));
}

function refreshHighScoreDisplay() {
    const hs = getHighScore();
    startHighscore.textContent = hs > 0 ? 'Best: ' + hs : '';
}

// --- UI helpers ---
function updateWordDisplay() {
    const word = currentWords[wordIndex];
    if (!word) return;
    wordDisplayDiv.innerHTML = '';
    word.split('').forEach((letter, i) => {
        const span = document.createElement('span');
        span.className = 'word-letter' + (i < wordProgress ? ' hit' : '');
        span.textContent = letter;
        wordDisplayDiv.appendChild(span);
    });
}

function updateComboDisplay() {
    if (combo >= 2) {
        comboDisplay.textContent = combo + 'x COMBO!';
        comboDisplay.style.display = 'block';
        comboDisplay.classList.remove('combo-pulse');
        void comboDisplay.offsetWidth;
        comboDisplay.classList.add('combo-pulse');
    } else {
        comboDisplay.style.display = 'none';
    }
}

function triggerMissFlash() {
    game.classList.add('miss-flash');
    setTimeout(() => game.classList.remove('miss-flash'), 400);
}

function spawnParticles(x, y) {
    const colors = ['#4a9eda', '#5cb85c', '#f0ad4e', '#d9534f', '#9b59b6', '#1abc9c', '#e67e22', '#3498db'];
    for (let i = 0; i < 8; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        const angle = (i / 8) * Math.PI * 2;
        const dist = 28 + Math.random() * 18;
        p.style.left = (x + Math.cos(angle) * dist - 4) + 'px';
        p.style.top  = (y + Math.sin(angle) * dist - 4) + 'px';
        p.style.background = colors[i % colors.length];
        game.appendChild(p);
        p.addEventListener('animationend', () => p.remove(), { once: true });
    }
}

// --- Notes ---
function createNote(letter, startY) {
    const div = document.createElement('div');
    div.className = 'note';
    div.textContent = letter;
    div.style.top = startY + 'px';
    div.y = startY;
    game.appendChild(div);
    return div;
}

function spawnWord(word) {
    word.split('').forEach((letter, index) => {
        notes.push(createNote(letter, 30 - index * 70));
    });
}

// --- End game ---
function endGame(win) {
    gameOver = true;
    const isNewBest = score > getHighScore();
    saveHighScore(score);
    endText.textContent = win ? 'YOU WIN!' : 'GAME OVER!';
    endText.className = win ? 'win' : 'lose';
    endScoreDiv.textContent = 'Score: ' + score + (isNewBest && score > 0 ? '  ★ New Best!' : '');
    endOverlay.style.display = 'flex';
    if (win) playWin(); else playGameOver();
}

// --- Game loop ---
function update() {
    if (gameOver) return;

    for (const note of notes) {
        note.y += noteSpeed;
        note.style.top = note.y + 'px';
        if (note.y >= 580) note.style.display = 'none';
    }

    const curr = notes[currentIndex];
    if (curr && curr.style.display === 'none') {
        currentIndex++;
        combo = 0;
        updateComboDisplay();
        lives--;
        livesDiv.textContent = 'Lives: ' + lives;
        triggerMissFlash();
        playMiss();

        if (lives <= 0) { endGame(false); return; }

        if (currentIndex >= notes.length) {
            wordIndex++;
            wordProgress = 0;
            if (wordIndex >= currentWords.length) { endGame(true); return; }
            spawnWord(currentWords[wordIndex]);
            updateWordDisplay();
        }
    }

    requestAnimationFrame(update);
}

// --- Input ---
document.addEventListener('keydown', (event) => {
    if (gameOver || !gameStarted) return;
    const currentNote = notes[currentIndex];
    if (!currentNote || currentNote.style.display === 'none') return;
    if (event.key.toLowerCase() !== currentNote.textContent) return;

    if (currentNote.y >= 450 && currentNote.y <= 600) {
        combo++;
        score += combo >= 3 ? 2 : 1;
        scoreDiv.textContent = 'Score: ' + score;

        const noteRect = currentNote.getBoundingClientRect();
        const gameRect = game.getBoundingClientRect();
        spawnParticles(noteRect.left - gameRect.left + 14, noteRect.top - gameRect.top + 14);

        currentNote.style.display = 'none';
        currentIndex++;
        wordProgress++;
        updateWordDisplay();
        updateComboDisplay();
        playHit();

        if (currentIndex >= notes.length) {
            wordIndex++;
            wordProgress = 0;
            if (wordIndex >= currentWords.length) { endGame(true); return; }
            spawnWord(currentWords[wordIndex]);
            updateWordDisplay();
        }
    } else {
        combo = 0;
        lives--;
        livesDiv.textContent = 'Lives: ' + lives;
        triggerMissFlash();
        updateComboDisplay();
        playMiss();
        if (lives <= 0) endGame(false);
    }
});

// --- Start screen wiring ---
document.querySelectorAll('#song-btns .opt-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('#song-btns .opt-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentWords = WORD_SETS[btn.dataset.song];
    });
});

document.querySelectorAll('#diff-btns .opt-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('#diff-btns .opt-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        noteSpeed = parseInt(btn.dataset.speed, 10);
    });
});

document.getElementById('play-btn').addEventListener('click', startGame);

restartBtn.addEventListener('click', () => {
    endOverlay.style.display = 'none';
    refreshHighScoreDisplay();
    startScreen.style.display = 'flex';
});

// --- Start / reset ---
function clearNotes() {
    notes.forEach(n => { if (n.parentNode) n.parentNode.removeChild(n); });
    notes.length = 0;
}

function startGame() {
    initAudio();
    clearNotes();
    currentIndex = 0;
    wordIndex = 0;
    wordProgress = 0;
    score = 0;
    lives = 5;
    combo = 0;
    gameOver = false;
    gameStarted = true;
    scoreDiv.textContent = 'Score: 0';
    livesDiv.textContent = 'Lives: 5';
    comboDisplay.style.display = 'none';
    wordDisplayDiv.innerHTML = '';
    startScreen.style.display = 'none';
    spawnWord(currentWords[wordIndex]);
    updateWordDisplay();
    update();
}

refreshHighScoreDisplay();
