// Painting Kang's pixel maps (core/sprite.ts) onto small canvases, one per pose, kept once drawn.
import { KANG, SPRITE_W, spriteColors, spriteRows, type Pose } from '../core/sprite.ts';

const cache = new Map<string, HTMLCanvasElement>();

/** as tall as the figure in this pose (shorter when squatting): draw it from the feet up */
export function kangSprite(pose: Pose, blink = false): HTMLCanvasElement {
  const key = `${pose}${blink}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const rows = spriteRows(pose);
  const colors = spriteColors(KANG, blink);
  const c = document.createElement('canvas');
  c.width = SPRITE_W;
  c.height = rows.length;
  const g = c.getContext('2d')!;
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (ch === '.') return;
      g.fillStyle = colors[ch];
      g.fillRect(x, y, 1, 1);
    }),
  );
  cache.set(key, c);
  return c;
}
