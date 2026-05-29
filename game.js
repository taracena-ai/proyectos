const canvas = document.querySelector('#gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.querySelector('#score');
const livesEl = document.querySelector('#lives');
const levelEl = document.querySelector('#level');
const overlay = document.querySelector('#overlay');
const overlayIcon = document.querySelector('#overlayIcon');
const overlayTitle = document.querySelector('#overlayTitle');
const overlayText = document.querySelector('#overlayText');
const primaryAction = document.querySelector('#primaryAction');

const TILE = 48;
const GRAVITY = 0.82;
const FRICTION = 0.82;
const WORLD_HEIGHT = canvas.height;
const PLAYER = '🏃';
const FLOOR = '🟫';
const BRICK = '🧱';
const QUESTION = '❓';
const FINISH = '🏁';

const keys = new Set();
const particles = [];

const levels = [
  {
    name: 'Jardín Pixel',
    width: 2600,
    bg: ['#8ed8ff', '#dff7ff'],
    player: { x: 90, y: 260 },
    platforms: [
      { x: 0, y: 492, w: 980, h: 48, emoji: FLOOR },
      { x: 1080, y: 492, w: 620, h: 48, emoji: FLOOR },
      { x: 1820, y: 492, w: 780, h: 48, emoji: FLOOR },
      { x: 360, y: 364, w: 240, h: 42, emoji: BRICK },
      { x: 760, y: 304, w: 192, h: 42, emoji: QUESTION },
      { x: 1320, y: 380, w: 240, h: 42, emoji: BRICK },
      { x: 1880, y: 324, w: 288, h: 42, emoji: QUESTION },
    ],
    enemies: [
      { emoji: '🍄', x: 520, y: 440, min: 420, max: 820, speed: 1.25 },
      { emoji: '🐢', x: 1350, y: 440, min: 1120, max: 1660, speed: 1.45 },
      { emoji: '👻', x: 2070, y: 270, min: 1880, max: 2260, speed: 1.2, fly: true },
    ],
    collectibles: [
      { emoji: '⭐', x: 420, y: 300, type: 'coin' },
      { emoji: '⭐', x: 820, y: 240, type: 'coin' },
      { emoji: '❤️', x: 1450, y: 324, type: 'life' },
      { emoji: '⭐', x: 1980, y: 260, type: 'coin' },
    ],
    finishX: 2440,
  },
  {
    name: 'Cañón Saltarín',
    width: 3300,
    bg: ['#9bd1ff', '#fff1bd'],
    player: { x: 90, y: 230 },
    platforms: [
      { x: 0, y: 492, w: 760, h: 48, emoji: FLOOR },
      { x: 920, y: 492, w: 520, h: 48, emoji: FLOOR },
      { x: 1600, y: 492, w: 500, h: 48, emoji: FLOOR },
      { x: 2260, y: 492, w: 1040, h: 48, emoji: FLOOR },
      { x: 340, y: 348, w: 240, h: 42, emoji: QUESTION },
      { x: 980, y: 344, w: 192, h: 42, emoji: BRICK },
      { x: 1320, y: 268, w: 192, h: 42, emoji: QUESTION },
      { x: 1740, y: 354, w: 240, h: 42, emoji: BRICK },
      { x: 2420, y: 326, w: 192, h: 42, emoji: QUESTION },
      { x: 2860, y: 280, w: 192, h: 42, emoji: BRICK },
    ],
    enemies: [
      { emoji: '🍄', x: 430, y: 440, min: 120, max: 700, speed: 1.55 },
      { emoji: '🐢', x: 1040, y: 440, min: 940, max: 1390, speed: 1.7 },
      { emoji: '👻', x: 1820, y: 290, min: 1620, max: 2050, speed: 1.55, fly: true },
      { emoji: '🍄', x: 2580, y: 440, min: 2320, max: 3150, speed: 1.85 },
    ],
    collectibles: [
      { emoji: '⭐', x: 410, y: 286, type: 'coin' },
      { emoji: '⭐', x: 1370, y: 205, type: 'coin' },
      { emoji: '❤️', x: 1860, y: 290, type: 'life' },
      { emoji: '⭐', x: 2480, y: 260, type: 'coin' },
      { emoji: '⭐', x: 2920, y: 214, type: 'coin' },
    ],
    finishX: 3150,
  },
  {
    name: 'Noche Turbo',
    width: 4050,
    bg: ['#252a68', '#12203f'],
    player: { x: 90, y: 230 },
    platforms: [
      { x: 0, y: 492, w: 680, h: 48, emoji: FLOOR },
      { x: 850, y: 492, w: 420, h: 48, emoji: FLOOR },
      { x: 1450, y: 492, w: 520, h: 48, emoji: FLOOR },
      { x: 2160, y: 492, w: 520, h: 48, emoji: FLOOR },
      { x: 2860, y: 492, w: 1190, h: 48, emoji: FLOOR },
      { x: 260, y: 342, w: 192, h: 42, emoji: QUESTION },
      { x: 920, y: 320, w: 240, h: 42, emoji: BRICK },
      { x: 1540, y: 260, w: 192, h: 42, emoji: QUESTION },
      { x: 1880, y: 374, w: 144, h: 42, emoji: BRICK },
      { x: 2290, y: 310, w: 240, h: 42, emoji: QUESTION },
      { x: 3060, y: 338, w: 192, h: 42, emoji: BRICK },
      { x: 3420, y: 274, w: 240, h: 42, emoji: QUESTION },
    ],
    enemies: [
      { emoji: '🍄', x: 420, y: 440, min: 100, max: 640, speed: 1.9 },
      { emoji: '🐢', x: 980, y: 440, min: 870, max: 1230, speed: 2.0 },
      { emoji: '👻', x: 1580, y: 205, min: 1460, max: 1940, speed: 1.9, fly: true },
      { emoji: '🍄', x: 2340, y: 440, min: 2180, max: 2650, speed: 2.1 },
      { emoji: '🐢', x: 3160, y: 440, min: 2880, max: 3740, speed: 2.25 },
      { emoji: '👻', x: 3520, y: 230, min: 3220, max: 3860, speed: 2.0, fly: true },
    ],
    collectibles: [
      { emoji: '⭐', x: 310, y: 278, type: 'coin' },
      { emoji: '⭐', x: 1010, y: 255, type: 'coin' },
      { emoji: '⭐', x: 1590, y: 196, type: 'coin' },
      { emoji: '❤️', x: 2360, y: 244, type: 'life' },
      { emoji: '⭐', x: 3120, y: 274, type: 'coin' },
      { emoji: '⭐', x: 3500, y: 210, type: 'coin' },
    ],
    finishX: 3880,
  },
];

let state = 'start';
let levelIndex = 0;
let score = 0;
let lives = 3;
let cameraX = 0;
let lastTime = 0;
let player;
let currentLevel;

function cloneLevel(index) {
  const source = levels[index];
  return {
    ...source,
    platforms: source.platforms.map((item) => ({ ...item })),
    enemies: source.enemies.map((item) => ({ ...item, direction: 1 })),
    collectibles: source.collectibles.map((item) => ({ ...item, collected: false })),
  };
}

function resetPlayer() {
  player = {
    x: currentLevel.player.x,
    y: currentLevel.player.y,
    w: 42,
    h: 54,
    vx: 0,
    vy: 0,
    speed: 0.82,
    maxSpeed: 6.4,
    jump: 16,
    grounded: false,
    invulnerable: 0,
  };
  cameraX = 0;
}

function loadLevel(index) {
  currentLevel = cloneLevel(index);
  resetPlayer();
  updateHud();
}

function updateHud() {
  scoreEl.textContent = score;
  livesEl.textContent = lives;
  levelEl.textContent = `${levelIndex + 1} / ${levels.length}`;
}

function showOverlay({ icon, title, text, action }) {
  overlayIcon.textContent = icon;
  overlayTitle.textContent = title;
  overlayText.textContent = text;
  primaryAction.textContent = action;
  overlay.classList.add('visible');
}

function hideOverlay() {
  overlay.classList.remove('visible');
}

function startGame() {
  score = 0;
  lives = 3;
  levelIndex = 0;
  state = 'playing';
  loadLevel(levelIndex);
  hideOverlay();
}

function nextLevel() {
  levelIndex += 1;
  if (levelIndex >= levels.length) {
    state = 'victory';
    showOverlay({
      icon: '🏆',
      title: '¡Victoria emoji!',
      text: `Completaste Emoji Rush con ${score} puntos. ¿Otra ronda?`,
      action: 'Jugar de nuevo',
    });
    burst(player.x, player.y, ['🏆', '⭐', '✨', '🎉'], 34);
    return;
  }

  state = 'playing';
  loadLevel(levelIndex);
  burst(player.x, player.y, ['✨', '⭐', '🚀'], 22);
}

function loseLife() {
  if (player.invulnerable > 0 || state !== 'playing') return;
  lives -= 1;
  burst(player.x, player.y, ['💥', '💫', '😵'], 16);
  updateHud();

  if (lives <= 0) {
    state = 'gameover';
    showOverlay({
      icon: '💀',
      title: 'Game over',
      text: `Tu marcador final fue ${score}. Aprende el patrón y vuelve a intentarlo.`,
      action: 'Reintentar',
    });
  } else {
    resetPlayer();
    player.invulnerable = 120;
  }
}

function burst(x, y, emojis, amount) {
  for (let i = 0; i < amount; i += 1) {
    particles.push({
      emoji: emojis[Math.floor(Math.random() * emojis.length)],
      x,
      y,
      vx: (Math.random() - 0.5) * 9,
      vy: -Math.random() * 8 - 2,
      life: 55 + Math.random() * 30,
      size: 20 + Math.random() * 14,
    });
  }
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function controlPlayer() {
  const left = keys.has('ArrowLeft') || keys.has('KeyA') || keys.has('left');
  const right = keys.has('ArrowRight') || keys.has('KeyD') || keys.has('right');
  const jump = keys.has('ArrowUp') || keys.has('KeyW') || keys.has('Space') || keys.has('jump');

  if (left) player.vx -= player.speed;
  if (right) player.vx += player.speed;
  player.vx = Math.max(-player.maxSpeed, Math.min(player.maxSpeed, player.vx));

  if (jump && player.grounded) {
    player.vy = -player.jump;
    player.grounded = false;
    burst(player.x + player.w / 2, player.y + player.h, ['💨'], 5);
  }
}

function movePlayer() {
  player.vy += GRAVITY;
  player.x += player.vx;
  collide('x');
  player.y += player.vy;
  player.grounded = false;
  collide('y');
  player.vx *= FRICTION;

  if (Math.abs(player.vx) < 0.05) player.vx = 0;
  if (player.y > WORLD_HEIGHT + 90) loseLife();
  if (player.x < 0) player.x = 0;
  if (player.x + player.w > currentLevel.width) player.x = currentLevel.width - player.w;
  if (player.invulnerable > 0) player.invulnerable -= 1;
}

function collide(axis) {
  for (const platform of currentLevel.platforms) {
    if (!rectsOverlap(player, platform)) continue;

    if (axis === 'x') {
      if (player.vx > 0) player.x = platform.x - player.w;
      if (player.vx < 0) player.x = platform.x + platform.w;
      player.vx = 0;
    } else if (player.vy > 0) {
      player.y = platform.y - player.h;
      player.vy = 0;
      player.grounded = true;
    } else if (player.vy < 0) {
      player.y = platform.y + platform.h;
      player.vy = 0;
      if (platform.emoji === QUESTION) {
        score += 25;
        burst(player.x + player.w / 2, platform.y, ['⭐', '✨'], 8);
        updateHud();
      }
    }
  }
}

function updateEnemies() {
  for (const enemy of currentLevel.enemies) {
    enemy.x += enemy.speed * enemy.direction;
    if (enemy.x <= enemy.min || enemy.x >= enemy.max) enemy.direction *= -1;
    if (enemy.fly) enemy.y += Math.sin(performance.now() / 240 + enemy.x) * 0.7;

    const enemyBox = { x: enemy.x, y: enemy.y, w: 44, h: 44 };
    if (!rectsOverlap(player, enemyBox)) continue;

    const stomp = player.vy > 2 && player.y + player.h - enemy.y < 24;
    if (stomp) {
      enemy.x = -9999;
      score += 150;
      player.vy = -10;
      burst(enemyBox.x, enemyBox.y, ['💥', '⭐'], 12);
      updateHud();
    } else {
      loseLife();
    }
  }
}

function updateCollectibles() {
  for (const item of currentLevel.collectibles) {
    if (item.collected) continue;
    const box = { x: item.x, y: item.y, w: 38, h: 38 };
    if (!rectsOverlap(player, box)) continue;

    item.collected = true;
    if (item.type === 'life') {
      lives = Math.min(5, lives + 1);
      score += 75;
      burst(item.x, item.y, ['❤️', '✨'], 12);
    } else {
      score += 100;
      burst(item.x, item.y, ['⭐', '✨'], 10);
    }
    updateHud();
  }
}

function updateParticles() {
  for (let i = particles.length - 1; i >= 0; i -= 1) {
    const particle = particles[i];
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vy += 0.28;
    particle.life -= 1;
    if (particle.life <= 0) particles.splice(i, 1);
  }
}

function checkFinish() {
  if (player.x + player.w > currentLevel.finishX) {
    score += 500 + levelIndex * 250;
    updateHud();
    nextLevel();
  }
}

function updateCamera() {
  const target = player.x - canvas.width * 0.38;
  cameraX += (target - cameraX) * 0.08;
  cameraX = Math.max(0, Math.min(currentLevel.width - canvas.width, cameraX));
}

function update() {
  if (state !== 'playing') {
    updateParticles();
    return;
  }
  controlPlayer();
  movePlayer();
  updateEnemies();
  updateCollectibles();
  checkFinish();
  updateCamera();
  updateParticles();
}

function drawEmoji(emoji, x, y, size = 38, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `${size}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(emoji, Math.round(x), Math.round(y));
  ctx.restore();
}

function drawBackground() {
  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, currentLevel.bg[0]);
  gradient.addColorStop(1, currentLevel.bg[1]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.translate(-cameraX * 0.22, 0);
  for (let x = -300; x < currentLevel.width + 500; x += 360) {
    drawEmoji('☁️', x, 88, 54, 0.8);
    drawEmoji('☁️', x + 170, 145, 42, 0.52);
  }
  ctx.restore();

  ctx.save();
  ctx.translate(-cameraX * 0.42, 0);
  for (let x = -120; x < currentLevel.width + 500; x += 300) {
    drawEmoji('🌳', x, 452, 72, 0.72);
  }
  ctx.restore();
}

function drawPlatforms() {
  for (const platform of currentLevel.platforms) {
    const start = Math.floor(platform.x / TILE) * TILE;
    for (let x = start; x < platform.x + platform.w; x += TILE) {
      if (x + TILE < platform.x) continue;
      drawEmoji(platform.emoji, x - cameraX + TILE / 2, platform.y + platform.h / 2, platform.h * 0.9);
    }
  }
}

function drawWorld() {
  drawBackground();
  drawPlatforms();

  for (const item of currentLevel.collectibles) {
    if (!item.collected) {
      const bob = Math.sin(performance.now() / 230 + item.x) * 6;
      drawEmoji(item.emoji, item.x - cameraX + 19, item.y + 19 + bob, 34);
    }
  }

  for (const enemy of currentLevel.enemies) {
    if (enemy.x > -1000) drawEmoji(enemy.emoji, enemy.x - cameraX + 22, enemy.y + 22, 40);
  }

  drawEmoji(FINISH, currentLevel.finishX - cameraX, 438, 70);
  const alpha = player.invulnerable > 0 && Math.floor(player.invulnerable / 6) % 2 === 0 ? 0.35 : 1;
  drawEmoji(PLAYER, player.x - cameraX + player.w / 2, player.y + player.h / 2, 48, alpha);

  for (const particle of particles) {
    drawEmoji(particle.emoji, particle.x - cameraX, particle.y, particle.size, Math.max(0, particle.life / 70));
  }

  ctx.fillStyle = 'rgba(16, 18, 37, 0.66)';
  ctx.fillRect(16, 16, 230, 38);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 16px Inter, sans-serif';
  ctx.fillText(currentLevel.name, 30, 41);
}

function loop(timestamp) {
  const delta = timestamp - lastTime;
  lastTime = timestamp;
  if (delta < 80) update();
  drawWorld();
  requestAnimationFrame(loop);
}

window.addEventListener('keydown', (event) => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space'].includes(event.code)) event.preventDefault();
  keys.add(event.code);
});

window.addEventListener('keyup', (event) => {
  keys.delete(event.code);
});

for (const button of document.querySelectorAll('[data-control]')) {
  const control = button.dataset.control;
  const press = (event) => {
    event.preventDefault();
    keys.add(control);
  };
  const release = (event) => {
    event.preventDefault();
    keys.delete(control);
  };
  button.addEventListener('pointerdown', press);
  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('pointerleave', release);
}

primaryAction.addEventListener('click', startGame);

loadLevel(levelIndex);
showOverlay({
  icon: '🏃',
  title: 'Emoji Rush',
  text: 'Un plataformas moderno con emojis: llega a 🏁, recoge ⭐ y ❤️, y evita 🍄 🐢 👻.',
  action: 'Comenzar aventura',
});
requestAnimationFrame(loop);
