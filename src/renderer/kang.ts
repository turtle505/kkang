// Kang's window: the figure with his habits, and the speech bubble his lines are typed into.
import type { KkangApi } from '../api.ts';
import { SPRITE_W, type Pose } from '../core/sprite.ts';
import { kangSprite } from './sprites.ts';

declare global {
  interface Window {
    kkang: KkangApi;
  }
}

const api = window.kkang;
const canvas = document.getElementById('kang') as HTMLCanvasElement;
const hit = document.getElementById('hit') as HTMLElement;
const bubble = document.getElementById('bubble') as HTMLElement;
const g = canvas.getContext('2d')!;

/** where his feet are on the canvas, which is wider than he is so the spit has somewhere to land */
const FEET_Y = canvas.height - 1;
const LEFT = Math.round((canvas.width - SPRITE_W) / 2);

/** characters typed per frame */
const TYPE_SPEED = 0.5;

interface Speech {
  chars: string[];
  shown: number;
  /** frame at which the finished bubble goes away */
  until: number;
}

let t = 0;
let speech: Speech | null = null;
let handUntil = 0;

function say(text: string) {
  const chars = Array.from(text.trim());
  if (!chars.length) return;
  speech = { chars, shown: 0, until: 0 };
  handUntil = t + 36;
  bubble.textContent = '';
  bubble.hidden = false;
}

function typeOut() {
  if (!speech) return;
  if (speech.shown < speech.chars.length) {
    speech.shown = Math.min(speech.chars.length, speech.shown + TYPE_SPEED);
    bubble.textContent = speech.chars.slice(0, Math.floor(speech.shown)).join('');
    // long enough to read: a few seconds, more for a longer line
    if (speech.shown >= speech.chars.length) speech.until = t + 60 * (3.5 + speech.chars.length * 0.07);
  } else if (t >= speech.until) {
    speech = null;
    bubble.hidden = true;
  }
}

function draw() {
  // his habits: he jiggles a leg, and every half minute squats for a while (and spits), unless he is talking
  const cyc = t % 1800;
  let pose: Pose = 'stand';
  if (handUntil > t) pose = 'handUp';
  else if (!speech && cyc >= 1200 && cyc < 1560) pose = 'squat';
  else if (t % 360 < 120 && Math.floor(t / 4) % 2) pose = 'shake';

  g.clearRect(0, 0, canvas.width, canvas.height);
  g.fillStyle = 'rgba(0,0,0,0.22)';
  g.fillRect(LEFT + 1, FEET_Y - 1, SPRITE_W - 2, 2);
  const spr = kangSprite(pose, t % 200 < 6);
  g.drawImage(spr, LEFT, FEET_Y - spr.height);
  if (pose === 'squat' && cyc >= 1380 && cyc < 1400) {
    const k = cyc - 1380;
    g.fillStyle = '#f4f4f4';
    g.fillRect(LEFT + 11 + Math.round(k * 0.5), FEET_Y - 5 + Math.round((k * k) / 80), 1, 1);
  }
}

function frame() {
  t++;
  typeOut();
  draw();
  requestAnimationFrame(frame);
}

// Press and move = drag the window; press and release in place = a click on him.
let drag: { x: number; y: number; moved: boolean } | null = null;

// The window lets the pointer through everywhere except over him.
hit.addEventListener('mouseenter', () => api.hover(true));
hit.addEventListener('mouseleave', () => {
  if (!drag) api.hover(false);
});

hit.addEventListener('pointerdown', (e) => {
  hit.setPointerCapture(e.pointerId);
  drag = { x: e.screenX, y: e.screenY, moved: false };
  api.dragStart();
});
hit.addEventListener('pointermove', (e) => {
  if (!drag) return;
  const dx = e.screenX - drag.x;
  const dy = e.screenY - drag.y;
  if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
  if (drag.moved) api.drag(dx, dy);
});
const release = (e: PointerEvent) => {
  if (!drag) return;
  const moved = drag.moved;
  drag = null;
  api.dragEnd();
  if (!moved && e.type === 'pointerup') api.click();
  if (!hit.matches(':hover')) api.hover(false);
};
hit.addEventListener('pointerup', release);
hit.addEventListener('pointercancel', release);

// The canvas keeps its 32 x 20 pixels; the stylesheet shows each one `--s` screen pixels wide.
const setScale = (scale: number) => {
  if (scale >= 1 && scale <= 8) document.documentElement.style.setProperty('--s', String(scale));
};
setScale(Number(new URLSearchParams(location.search).get('scale')));

api.onScale(setScale);
api.onSay(say);
requestAnimationFrame(frame);
