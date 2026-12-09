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
const frameWidth = canvas.width;
const frameHeight = canvas.height;
let scale = 0;
const frames = new Map<string, HTMLCanvasElement>();

/** where his feet are on the canvas, which is wider than he is so the spit has somewhere to land */
const FEET_Y = frameHeight - 1;
const LEFT = Math.round((frameWidth - SPRITE_W) / 2);

// Express animation deadlines in 60 Hz ticks, independent of the display refresh rate.
const tickMs = 1000 / 60;
const origin = performance.now();
const currentTick = () => Math.floor((performance.now() - origin) / tickMs);

interface Speech {
  chars: string[];
  start: number;
  shown: number;
  until: number;
}

let speech: Speech | null = null;
let timer: number | undefined;
let lastFrame = '';

function say(text: string) {
  const chars = Array.from(text.trim());
  if (!chars.length) return;
  const start = currentTick();
  const until = start + 2 * chars.length + 60 * (3.5 + chars.length * 0.07);
  speech = { chars, start, shown: -1, until };
  refresh();
}

function updateSpeech(t: number): number {
  if (!speech) return Infinity;
  if (t >= speech.until) {
    speech = null;
    bubble.hidden = true;
    return Infinity;
  }
  const shown = Math.min(speech.chars.length, Math.floor((t - speech.start) / 2));
  if (shown !== speech.shown) {
    bubble.textContent = speech.chars.slice(0, shown).join('');
    bubble.hidden = false;
    speech.shown = shown;
  }
  return shown < speech.chars.length ? speech.start + 2 * (shown + 1) : speech.until;
}

function updateFigure(t: number): number {
  const blinkPhase = t % 200;
  const blink = blinkPhase < 6;
  let next = t - blinkPhase + (blink ? 6 : 200);
  const cycle = t % 1800;
  const leg = t % 360;
  const shakingLeg = leg < 60; // one second of movement every six seconds
  let pose: Pose = 'stand';
  let spitX = -1;
  let spitY = -1;
  if (speech && t < speech.start + 36) {
    pose = 'handUp';
    next = Math.min(next, speech.start + 36);
  } else if (!speech && cycle >= 1200 && cycle < 1560) {
    pose = 'squat';
    if (cycle < 1380) {
      next = Math.min(next, t + 1380 - cycle);
    } else if (cycle < 1400) {
      const k = cycle - 1380;
      spitX = LEFT + 11 + Math.round(k * 0.5);
      spitY = FEET_Y - 5 + Math.round((k * k) / 80);
      next = Math.min(next, t + 1);
    } else {
      next = Math.min(next, t + 1560 - cycle);
    }
  } else {
    if (shakingLeg && Math.floor(leg / 4) % 2) pose = 'shake';
    next = Math.min(next, t + (shakingLeg ? 4 - leg % 4 : 360 - leg));
    if (!speech && cycle < 1200) next = Math.min(next, t + 1200 - cycle);
  }

  const key = `${pose}:${blink}:${spitX}:${spitY}`;
  if (key !== lastFrame) {
    let frame = frames.get(key);
    if (!frame) {
      frame = paintFrame(pose, blink, spitX, spitY);
      frames.set(key, frame);
    }
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.drawImage(frame, 0, 0);
    lastFrame = key;
  }
  return next;
}

// Each distinct pose and spit position gets its one-screen-pixel outline once per size.
function paintFrame(pose: Pose, blink: boolean, spitX: number, spitY: number) {
  const raw = document.createElement('canvas');
  raw.width = frameWidth;
  raw.height = frameHeight;
  const ctx = raw.getContext('2d')!;
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(LEFT + 1, FEET_Y - 1, SPRITE_W - 2, 2);
  const sprite = kangSprite(pose, blink);
  ctx.drawImage(sprite, LEFT, FEET_Y - sprite.height);
  if (spitX >= 0) {
    ctx.fillStyle = '#f4f4f4';
    ctx.fillRect(spitX, spitY, 1, 1);
  }
  const frame = document.createElement('canvas');
  frame.width = canvas.width;
  frame.height = canvas.height;
  const outlined = frame.getContext('2d')!;
  outlined.imageSmoothingEnabled = false;
  outlined.filter = 'drop-shadow(1px 0 0 #fff9) drop-shadow(-1px 0 0 #fff9) drop-shadow(0 1px 0 #fff9) drop-shadow(0 -1px 0 #fff9)';
  outlined.drawImage(raw, 1, 1, frameWidth * scale, frameHeight * scale);
  return frame;
}

function refresh() {
  window.clearTimeout(timer);
  if (document.hidden) return;
  const t = currentTick();
  const nextSpeech = updateSpeech(t);
  const next = speechOnly ? nextSpeech : Math.min(nextSpeech, updateFigure(t));
  if (!Number.isFinite(next)) return;
  timer = window.setTimeout(refresh, Math.ceil(origin + next * tickMs - performance.now()));
}

// Press and move = drag the window; press and release in place = a click on him.
let drag: { id: number; x: number; y: number; moved: boolean } | null = null;

// The window lets the pointer through everywhere except over him.
hit.addEventListener('mouseenter', () => api.hover(true));
hit.addEventListener('mouseleave', () => {
  if (!drag) api.hover(false);
});

hit.addEventListener('pointerdown', (e) => {
  hit.setPointerCapture(e.pointerId);
  drag = { id: e.pointerId, x: e.screenX, y: e.screenY, moved: false };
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

function setScale(value: number) {
  if (!Number.isInteger(value) || value < 1 || value > 8 || value === scale) return;
  scale = value;
  document.documentElement.style.setProperty('--s', String(scale));
  canvas.width = frameWidth * scale + 2;
  canvas.height = frameHeight * scale + 2;
  frames.clear();
  lastFrame = '';
  refresh();
}
const query = new URLSearchParams(location.search);
let speechOnly = query.get('speechOnly') === 'true';
function setSpeechOnly(enabled: boolean) {
  speechOnly = enabled;
  document.body.classList.toggle('speech-only', enabled);
  if (drag && hit.hasPointerCapture(drag.id)) hit.releasePointerCapture(drag.id);
  drag = null;
  refresh();
}
document.body.classList.toggle('speech-only', speechOnly);
setScale(Number(query.get('scale')) || 3);
api.onSpeechOnly(setSpeechOnly);

api.onScale(setScale);
api.onSay(say);
document.addEventListener('visibilitychange', refresh);
