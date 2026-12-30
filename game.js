const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const MAX_DELTA = 1 / 30;
const PADDLE_SPEED = 600; // px/s con teclado
const LEFT_KEYS = ['ArrowLeft', 'KeyA'];
const RIGHT_KEYS = ['ArrowRight', 'KeyD'];

const state = {
  status: 'ready', // 'ready' | 'playing' | 'paused' | 'won' | 'lost'
  previousStatus: null, // estado al que se vuelve tras la pausa
  score: 0,
  lives: 3,
  paddle: { x: 319, y: 560, w: 162, h: 14 },
  ball: { x: 392, y: 544, w: 16, h: 16, vx: 0, vy: 0 },
  blocks: [], // { x, y, w: 64, h: 32, color, alive }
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

function update(dt) {
  if (!isActive()) return;
  movePaddle(dt);
}

window.addEventListener('keydown', (event) => {
  if (LEFT_KEYS.includes(event.code) || RIGHT_KEYS.includes(event.code)) {
    event.preventDefault();
    pressedKeys.add(event.code);
  }
});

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

  const { paddle } = state;
  drawSprite(ctx, 'paddle', paddle.x, paddle.y, paddle.w, paddle.h);
}

function loop(time) {
  const dt = lastTime === null ? 0 : Math.min((time - lastTime) / 1000, MAX_DELTA);
  lastTime = time;

  update(dt);
  draw();
  requestAnimationFrame(loop);
}

loadSpritesheet(() => requestAnimationFrame(loop));
