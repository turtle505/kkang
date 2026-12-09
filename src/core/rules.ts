// Small rules as plain functions. No DOM, no storage, no clock: the caller passes those in, so this runs (and is
// tested) under Node.

export type DayPhase = 'day' | 'dusk' | 'night';
/** overtime starts at six: dusk until eight, then night until six in the morning */
export const dayPhaseOf = (hour: number): DayPhase => (hour >= 6 && hour < 18 ? 'day' : hour >= 18 && hour < 20 ? 'dusk' : 'night');

/** local calendar days since the epoch: two moments on the same local date give the same number */
export const dayNumber = (d = new Date()): number => Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 86_400_000);

/**
 * One of `ids` at random, but not one picked lately (`recent`, oldest first). When everything has been picked
 * lately, anything but the very last; -1 when there is nothing to pick from.
 */
export const pickFresh = (ids: number[], recent: number[], rnd: () => number = Math.random): number => {
  const fresh = ids.filter((i) => !recent.includes(i));
  const notLast = ids.filter((i) => i !== recent[recent.length - 1]);
  const from = fresh.length ? fresh : notLast.length ? notLast : ids;
  return from[Math.floor(rnd() * from.length)] ?? -1;
};

/** `recent` with one more pick, keeping the newest `keep` */
export const remembered = (recent: number[], id: number, keep: number): number[] => (keep > 0 ? [...recent, id].slice(-keep) : []);
