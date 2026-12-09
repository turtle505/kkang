// The focus timer. `unit` is the length of one "minute" in ms (see nag.ts Tuning).

export interface Focus {
  startedAt: number;
  endsAt: number;
}

export const FOCUS_MIN = 25;

export const startFocus = (now: number, unit: number, minutes = FOCUS_MIN): Focus => ({ startedAt: now, endsAt: now + minutes * unit });
export const focusOver = (f: Focus, now: number): boolean => now >= f.endsAt;
export const minutesLeft = (f: Focus, now: number, unit: number): number => Math.max(0, Math.ceil((f.endsAt - now) / unit));
export const minutesDone = (f: Focus, now: number, unit: number): number => Math.max(0, Math.floor((now - f.startedAt) / unit));
