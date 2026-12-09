// Kang as pixel maps (original art, no external assets): rows of characters, one per pixel.
// H hair, S skin, E eye, T shirt, P trousers, B shoes, W white, . transparent.
// Only the maps and colours live here, so the tray icon (main process) and the canvas (page) share them.

export interface Palette {
  hair: string;
  shirt: string;
  pants: string;
  skin: string;
}

/** bleached hair, black shirt */
export const KANG: Palette = { hair: '#e8d44d', shirt: '#1f1f1f', pants: '#3a3f6b', skin: '#f1c27d' };

/** three spikes standing straight up */
const HEAD = [
  '...H..H..H..',
  '..HH.HH.HH..',
  '..HHHHHHHH..',
  '..HHHHHHHH..',
  '..HHHHHHHH..',
  '..HSSSSSSH..',
  '..SSESSESS..',
  '..SSSSSSSS..',
  '...SSSSSS...',
  '....SSSS....',
];

const BODY_STAND = ['..TTTTTTTT..', '.TTTTTTTTTT.', '.STTTTTTTTS.', '.STTTTTTTTS.', '..TTTTTTTT..'];
const BODY_HAND_UP = ['..TTTTTTTTS.', '.TTTTTTTTTS.', '.STTTTTTTTT.', '.STTTTTTTT..', '..TTTTTTTT..'];

const LEGS_STAND = ['..PPPPPPPP..', '..PPP..PPP..', '..PPP..PPP..', '..BBB..BBB..'];
const LEGS_SHAKE = ['..PPPPPPPP..', '..PPP..PPP..', '..PPP...PPP.', '..BBB...BBB.'];
/** squatting: the body and legs fold into three rows */
const SQUAT = ['.STTTTTTTTS.', 'PPTTTTTTTTPP', 'BBPPPPPPPPBB'];

export type Pose = 'stand' | 'handUp' | 'shake' | 'squat';

export const SPRITE_W = 12;
/** a standing Kang; squatting he is shorter, so draw from the feet up */
export const SPRITE_H = HEAD.length + BODY_STAND.length + LEGS_STAND.length;

export const headRows = (): string[] => HEAD;

export function spriteRows(pose: Pose): string[] {
  if (pose === 'squat') return [...HEAD, ...SQUAT];
  return [...HEAD, ...(pose === 'handUp' ? BODY_HAND_UP : BODY_STAND), ...(pose === 'shake' ? LEGS_SHAKE : LEGS_STAND)];
}

/** the colour of each map character; a blink paints the eyes in skin colour */
export const spriteColors = (p: Palette, blink = false): Record<string, string> => ({
  H: p.hair,
  S: p.skin,
  E: blink ? p.skin : '#1b1b1b',
  T: p.shirt,
  P: p.pants,
  B: '#2a2018',
  W: '#f4f4f4',
});
