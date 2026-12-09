// When Kang speaks up on his own. A pure function of what the main process saw (Signals), what was said before
// (NagState) and the pace (Tuning), so every rule here is tested without a clock.
import { isLazySubject } from './git.ts';
import type { Kind, LineCtx, Spice } from './lines.ts';

export interface Remark {
  kind: Kind;
  ctx: LineCtx;
}

/** every wait below is in "minutes" of `unit` ms */
export interface Tuning {
  /** 60 000; 1 000 in fast mode, where a wait of minutes passes in seconds */
  unit: number;
  /** at least this long between two nags */
  gap: number;
  /** at most this many nags in sixty minutes */
  perHour: number;
  /** no commit for this long while at the desk */
  noCommit: number;
  /** and how long before saying so again */
  noCommitAgain: number;
  todoEvery: number;
  todoLateEvery: number;
  /** silence for this long and he mutters to himself */
  mutter: number;
  /** no input for this long = away from the desk */
  away: number;
  /** an absence this long starts the no-commit clock again (lunch, a meeting) */
  longAway: number;
  /** hands off for this long during a focus timer */
  focusSlack: number;
  /** remarks on commits are at least this far apart (a rebase lands many at once) */
  commitGap: number;
}

export const tuningFor = (spice: Spice, fast = false): Tuning => ({
  unit: fast ? 1000 : 60_000,
  ...(spice === 'spicy'
    ? { gap: 8, perHour: 5, noCommit: 45, noCommitAgain: 30, todoEvery: 40, mutter: 35 }
    : { gap: 20, perHour: 2, noCommit: 90, noCommitAgain: 60, todoEvery: 90, mutter: 70 }),
  todoLateEvery: 90,
  away: 5,
  longAway: 30,
  focusSlack: 2,
  commitGap: 2,
});

export interface Signals {
  now: number;
  /** local hour, 0–23 */
  hour: number;
  /** time since the last key or mouse input */
  idleMs: number;
  /** the newest commit in the watched repositories; null when none is watched or none has a commit */
  lastCommitAt: number | null;
  /** subject of a commit that appeared since the last look */
  newCommit: string | null;
  openTodos: string[];
  focusing: boolean;
  /** "quiet for an hour" is on */
  quiet: boolean;
}

export interface NagState {
  /** when he last said anything */
  lastAt: number;
  byKind: Partial<Record<Kind, number>>;
  /** times of the nags (not replies) of the last sixty minutes */
  nags: number[];
  /** when the current absence began */
  awaySince: number | null;
  /** when this stretch at the desk began */
  presentSince: number;
}

export const freshState = (now: number): NagState => ({ lastAt: now, byKind: {}, nags: [], awaySince: null, presentSince: now });

/** the state after he said a line of this kind; `nag` = on his own (counts towards the hourly limit) */
export const noted = (st: NagState, kind: Kind, now: number, nag: boolean, unit = 60_000): NagState => ({
  ...st,
  lastAt: now,
  byKind: { ...st.byKind, [kind]: now },
  nags: nag ? [...st.nags.filter((t) => now - t < 60 * unit), now] : st.nags,
});

const minutes = (ms: number, unit: number): number => Math.max(1, Math.round(ms / unit));
const isNight = (hour: number): boolean => hour >= 18 || hour < 6;

/**
 * What to say now, if anything. In order: nothing while quiet or away; hands off during a focus timer; back from
 * an absence; a new commit; then, no more often than `gap` and `perHour` allow and never during a focus timer,
 * no commit for too long, to-dos still open, and a mutter when it has been silent for long.
 */
export function decide(s: Signals, st: NagState, t: Tuning, rnd: () => number = Math.random): { say: Remark | null; state: NagState } {
  const u = t.unit;
  const away = s.idleMs >= t.away * u;
  const last = (k: Kind): number => st.byKind[k] ?? 0;
  const out = (kind: Kind, ctx: LineCtx, nag: boolean, base: NagState = st) => ({ say: { kind, ctx }, state: noted(base, kind, s.now, nag, u) });

  // an absence is tracked even while quiet, so "back" is not said an hour late
  let state = st;
  let backFor: number | null = null;
  if (away) {
    if (st.awaySince == null) state = { ...st, awaySince: s.now - s.idleMs };
  } else if (st.awaySince != null) {
    backFor = s.now - st.awaySince;
    state = { ...st, awaySince: null, presentSince: backFor >= t.longAway * u ? s.now : st.presentSince };
  }
  if (s.quiet) return { say: null, state };

  // once per idle stretch: the remark must be older than the stretch itself
  if (s.focusing && s.idleMs >= t.focusSlack * u && last('focusSlack') < s.now - s.idleMs) return out('focusSlack', {}, false, state);
  if (away) return { say: null, state };
  if (backFor != null) return out('back', { min: minutes(backFor, u) }, false, state);

  if (s.newCommit != null) {
    const kind: Kind = isLazySubject(s.newCommit) ? 'lazycommit' : 'commit';
    if (s.now - Math.max(last('commit'), last('lazycommit')) >= t.commitGap * u) return out(kind, { subject: s.newCommit }, false, state);
  }

  if (s.focusing) return { say: null, state };
  if (s.now - st.lastAt < t.gap * u) return { say: null, state };
  if (st.nags.filter((x) => s.now - x < 60 * u).length >= t.perHour) return { say: null, state };

  if (s.lastCommitAt != null) {
    const atDesk = s.now - Math.max(s.lastCommitAt, state.presentSince);
    if (atDesk >= t.noCommit * u && s.now - last('nocommit') >= t.noCommitAgain * u)
      return out('nocommit', { min: minutes(s.now - s.lastCommitAt, u) }, true, state);
  }
  if (s.openTodos.length) {
    if (s.hour >= 18 && s.now - last('todoLate') >= t.todoLateEvery * u) return out('todoLate', { left: s.openTodos.length }, true, state);
    if (s.now - Math.max(last('todo'), last('todoLate')) >= t.todoEvery * u)
      return out('todo', { item: s.openTodos[Math.floor(rnd() * s.openTodos.length)], left: s.openTodos.length }, true, state);
  }
  if (s.now - st.lastAt >= t.mutter * u) return out('mutter', { night: isNight(s.hour) }, true, state);
  return { say: null, state };
}
