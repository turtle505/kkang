// Small rules as plain functions. No DOM, no storage, no clock: the caller passes those in, so this runs (and is
// tested) under Node.

export type DayPhase = 'day' | 'dusk' | 'night';
/** overtime starts at six: dusk until eight, then night until six in the morning */
export const dayPhaseOf = (hour: number): DayPhase => (hour >= 6 && hour < 18 ? 'day' : hour >= 18 && hour < 20 ? 'dusk' : 'night');

/** local calendar days since the epoch: two moments on the same local date give the same number */
export const dayNumber = (d = new Date()): number => Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 86_400_000);

/** a random line from the pool, but not the one said last (unless it is the only one) */
export const pickNew = (pool: string[], last: string, rnd: () => number = Math.random): string => {
  const fresh = pool.filter((x) => x !== last);
  const from = fresh.length ? fresh : pool;
  return from[Math.floor(rnd() * from.length)] ?? '';
};
