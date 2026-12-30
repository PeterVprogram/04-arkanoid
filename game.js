const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const MAX_DELTA = 1 / 30;
const PADDLE_SPEED = 600; // px/s con teclado
const BALL_SPEED = 420; // px/s
const LAUNCH_MIN_ANGLE = 15; // grados respecto a la vertical
const LAUNCH_MAX_ANGLE = 45;
const MAX_BOUNCE_ANGLE = 60; // en el extremo de la paleta
const BLOCK_COLORS = ['gray', 'red', 'yellow', 'cyan', 'magenta', 'hotpink', 'green']; // una fila por color
const BLOCK_COLUMNS = 11;
const BLOCK_WIDTH = 64;
const BLOCK_HEIGHT = 32;
const GRID_X = 48;
const GRID_Y = 80;
const LEFT_KEYS = ['ArrowLeft', 'KeyA'];
const RIGHT_KEYS = ['ArrowRight', 'KeyD'];

function createBlocks() {
  return BLOCK_COLORS.flatMap((color, row) =>
    Array.from({ length: BLOCK_COLUMNS }, (_, column) => ({
      x: GRID_X + column * BLOCK_WIDTH,
      y: GRID_Y + row * BLOCK_HEIGHT,
      w: BLOCK_WIDTH,
      h: BLOCK_HEIGHT,
      color,
      alive: true,
    }))
  );
}

const state = {
  status: 'ready', // 'ready' | 'playing' | 'paused' | 'won' | 'lost'
  previousStatus: null, // estado al que se vuelve tras la pausa
  score: 0,
  lives: 3,
  paddle: { x: 319, y: 560, w: 162, h: 14 },
  ball: { x: 392, y: 544, w: 16, h: 16, vx: 0, vy: 0 },
  blocks: createBlocks(), // { x, y, w: 64, h: 32, color, alive }
  explosions: [], // { x, y, w, h, color, elapsed }
};

const pressedKeys = new Set();
let lastTime = null;

function isActive() {
  return state.status === 'ready' || state.status === 'playing';
}

function setPaddleX(x) {
  state.paddle.x = Math.max(0, Math.min(x, canvas.width - state.paddle.w));
}

function movePaddle(dt) {
  const left = LEFT_KEYS.some((key) => pressedKeys.has(key));
  const right = RIGHT_KEYS.some((key) => pressedKeys.has(key));
  const direction = right - left;
  if (direction !== 0) {
    setPaddleX(state.paddle.x + direction * PADDLE_SPEED * dt);
  }
}

function stickBallToPaddle() {
  const { ball, paddle } = state;
  ball.x = paddle.x + (paddle.w - ball.w) / 2;
  ball.y = paddle.y - ball.h;
}

// El ángulo se mide desde la vertical; positivo hacia la derecha.
function setBallAngle(degrees) {
  const radians = (degrees * Math.PI) / 180;
  state.ball.vx = BALL_SPEED * Math.sin(radians);
  state.ball.vy = -BALL_SPEED * Math.cos(radians);
}

function launchBall() {
  if (state.status !== 'ready') return;
  const spread = LAUNCH_MAX_ANGLE - LAUNCH_MIN_ANGLE;
  const angle = LAUNCH_MIN_ANGLE + Math.random() * spread;
  const side = Math.random() < 0.5 ? -1 : 1;
  setBallAngle(side * angle);
  state.status = 'playing';
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function bounceOnPaddle() {
  const { ball, paddle } = state;
  // Solo si baja, para que no quede atrapada dentro de la paleta.
  if (ball.vy <= 0 || !overlaps(ball, paddle)) return;

  // -1 en el extremo izquierdo, 0 en el centro, 1 en el derecho.
  const offset = (ball.x + ball.w / 2 - (paddle.x + paddle.w / 2)) / (paddle.w / 2);
  setBallAngle(Math.max(-1, Math.min(offset, 1)) * MAX_BOUNCE_ANGLE);
  ball.y = paddle.y - ball.h;
}

function moveBall(dt) {
  const { ball } = state;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;

  if (ball.x < 0) {
    ball.x = 0;
    ball.vx = Math.abs(ball.vx);
  } else if (ball.x + ball.w > canvas.width) {
    ball.x = canvas.width - ball.w;
    ball.vx = -Math.abs(ball.vx);
  }

  if (ball.y < 0) {
    ball.y = 0;
    ball.vy = Math.abs(ball.vy);
  }
}

function update(dt) {
  if (!isActive()) return;
  movePaddle(dt);
  if (state.status === 'ready') {
    stickBallToPaddle();
  } else {
    moveBall(dt);
    bounceOnPaddle();
  }
}

window.addEventListener('keydown', (event) => {
  if (LEFT_KEYS.includes(event.code) || RIGHT_KEYS.includes(event.code)) {
    event.preventDefault();
    pressedKeys.add(event.code);
  } else if (event.code === 'Space') {
    event.preventDefault();
    if (!event.repeat) launchBall();
  }
});

canvas.addEventListener('click', launchBall);

window.addEventListener('keyup', (event) => {
  pressedKeys.delete(event.code);
});

// Al perder el foco no llega el keyup y la tecla quedaría pulsada.
window.addEventListener('blur', () => pressedKeys.clear());

// Se escucha en window para que la paleta siga al ratón aunque salga del canvas.
window.addEventListener('mousemove', (event) => {
  if (!isActive()) return;
  const mouseX = event.clientX - canvas.getBoundingClientRect().left - canvas.clientLeft;
  setPaddleX(mouseX - state.paddle.w / 2);
});

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const { paddle, ball, blocks } = state;
  for (const block of blocks) {
    if (block.alive) {
      drawSprite(ctx, `block_${block.color}`, block.x, block.y, block.w, block.h);
    }
  }
  drawSprite(ctx, 'paddle', paddle.x, paddle.y, paddle.w, paddle.h);
  drawSprite(ctx, 'ball', ball.x, ball.y, ball.w, ball.h);
}

function loop(time) {
  const dt = lastTime === null ? 0 : Math.min((time - lastTime) / 1000, MAX_DELTA);
  lastTime = time;

  update(dt);
  draw();
  requestAnimationFrame(loop);
}

loadSpritesheet(() => requestAnimationFrame(loop));
