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
let lastSprite: HTMLCanvasElement | undefined;
let lastSpitX = -1;
let lastSpitY = -1;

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
    if (leg < 120 && Math.floor(leg / 4) % 2) pose = 'shake';
    next = Math.min(next, t + (leg < 120 ? 4 - leg % 4 : 360 - leg));
    if (!speech && cycle < 1200) next = Math.min(next, t + 1200 - cycle);
  }

  const sprite = kangSprite(pose, blink);
  if (sprite === lastSprite && spitX === lastSpitX && spitY === lastSpitY) return next;
  lastSprite = sprite;
  lastSpitX = spitX;
  lastSpitY = spitY;
  g.clearRect(0, 0, canvas.width, canvas.height);
  g.fillStyle = 'rgba(0,0,0,0.22)';
  g.fillRect(LEFT + 1, FEET_Y - 1, SPRITE_W - 2, 2);
  g.drawImage(sprite, LEFT, FEET_Y - sprite.height);
  if (spitX >= 0) {
    g.fillStyle = '#f4f4f4';
    g.fillRect(spitX, spitY, 1, 1);
  }
  return next;
}

function refresh() {
  window.clearTimeout(timer);
  if (document.hidden) return;
  const t = currentTick();
  const nextSpeech = updateSpeech(t);
  const next = Math.min(nextSpeech, updateFigure(t));
  timer = window.setTimeout(refresh, Math.ceil(origin + next * tickMs - performance.now()));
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
document.addEventListener('visibilitychange', refresh);
refresh();
