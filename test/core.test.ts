import { describe, expect, it } from 'vitest';
import { FOCUS_MIN, focusOver, minutesDone, minutesLeft, startFocus } from '../src/core/focus.ts';
import { isLazySubject, parseLog } from '../src/core/git.ts';
import { setLang } from '../src/core/i18n.ts';
import { choices, KINDS, linesFor, pool, span, type Kind, type LineCtx } from '../src/core/lines.ts';
import { decide, freshState, noted, tuningFor, type NagState, type Signals } from '../src/core/nag.ts';
import { dayNumber, dayPhaseOf, pickFresh, remembered } from '../src/core/rules.ts';
import { SPRITE_H, SPRITE_W, spriteRows } from '../src/core/sprite.ts';
import { addTodo, openTodos, removeTodo, rollOver, toggleTodo, type Todo } from '../src/core/todos.ts';
import { encodePng, headPixels } from '../src/main/icon.ts';
import { parseSaved } from '../src/main/store.ts';

const MIN = 60_000;
const T0 = new Date(2026, 11, 10, 14, 0).getTime();
const spicy = tuningFor('spicy');

const sig = (over: Partial<Signals> = {}): Signals => ({
  now: T0,
  hour: 14,
  idleMs: 0,
  lastCommitAt: null,
  newCommit: null,
  openTodos: [],
  focusing: false,
  quiet: false,
  ...over,
});
/** a state whose last remark was long enough ago that the gap is not what holds him back */
const rested = (over: Partial<NagState> = {}): NagState => ({ ...freshState(T0 - 20 * MIN), ...over });

describe('lines', () => {
  const ctx: LineCtx = { min: 47, item: '3장 초안', left: 2, subject: 'wip', night: true };
  const SWEAR_KO = /씨발|새끼|존나|대가리|꺼져|처놀|처했|꼬라지|닥치|기어들|때려치/;
  const SWEAR_EN = /fuck|bastard|dumbass|shit|piss|damn|\bhell\b/i;
  // words that put down a group of people: never, at any level
  const BANNED = /병신|등신|장애|불구|미친년|계집|게이|호모|홍어|틀딱|한남|김치녀|맘충|retard|cripple|\bfag|spaz|lunatic/i;

  it('has lines of every kind at both levels, in both languages', () => {
    for (const lang of ['ko', 'en'] as const) {
      setLang(lang);
      for (const kind of KINDS) {
        expect(linesFor(kind, ctx, 'mild').length, `${kind} mild ${lang}`).toBeGreaterThanOrEqual(2);
        expect(linesFor(kind, ctx, 'spicy').length, `${kind} spicy ${lang}`).toBeGreaterThan(linesFor(kind, ctx, 'mild').length);
      }
    }
  });

  it('keeps profanity out of the mild level', () => {
    for (const kind of KINDS)
      for (const night of [true, false])
        for (const l of pool(kind, { ...ctx, night }).filter((x) => !x.hot)) {
          expect(l.ko, `${kind}: ${l.ko}`).not.toMatch(SWEAR_KO);
          expect(l.en, `${kind}: ${l.en}`).not.toMatch(SWEAR_EN);
        }
  });

  it('never uses a word that puts down a group of people', () => {
    for (const kind of KINDS)
      for (const night of [true, false])
        for (const l of pool(kind, { ...ctx, night })) expect(`${l.ko} ${l.en}`, kind).not.toMatch(BANNED);
  });

  it('fills in what a line mentions', () => {
    setLang('ko');
    expect(linesFor('nocommit', { min: 47 }, 'spicy').every((l) => l.includes('47분'))).toBe(true);
    expect(linesFor('todo', { item: '3장 초안' }, 'spicy').every((l) => l.includes('"3장 초안"'))).toBe(true);
    expect(linesFor('lazycommit', { subject: 'wip' }, 'spicy').every((l) => l.includes('"wip"'))).toBe(true);
    for (const kind of KINDS) for (const l of pool(kind, {})) expect(`${l.ko}${l.en}`).not.toMatch(/undefined|NaN/);
  });

  it('clips a long to-do so the bubble stays short', () => {
    setLang('en');
    const long = 'x'.repeat(70);
    expect(Math.max(...linesFor('todo', { item: long }, 'spicy').map((l) => l.length))).toBeLessThan(100);
  });

  it('has enough lines of the kinds heard most that they do not come round quickly', () => {
    const atLeast: Partial<Record<Kind, number>> = { nocommit: 14, todo: 14, back: 14, greet: 16, mutter: 12, commit: 9, lazycommit: 9, focusSlack: 9, todoLate: 9, poke: 9 };
    for (const kind of KINDS) expect(pool(kind, {}).length, kind).toBeGreaterThanOrEqual(atLeast[kind] ?? 6);
  });

  it('brings in extra lines when the situation calls for them', () => {
    expect(pool('nocommit', { min: 200 }).length).toBeGreaterThan(pool('nocommit', { min: 50 }).length);
    expect(pool('todo', { item: 'a', left: 4 }).length).toBeGreaterThan(pool('todo', { item: 'a', left: 1 }).length);
    expect(pool('mutter', { night: true }).length).toBeGreaterThan(pool('mutter', {}).length);
  });

  it('numbers a line by its place in the pool, whatever the level', () => {
    setLang('en');
    const all = pool('poke');
    for (const c of choices('poke', {}, 'mild')) expect(all[c.id].en).toBe(c.text);
    expect(choices('poke', {}, 'mild').every((c) => !all[c.id].hot)).toBe(true);
  });

  it('words a length of time per language', () => {
    expect(span(47)).toEqual({ ko: '47분', en: '47 minutes' });
    expect(span(1)).toEqual({ ko: '1분', en: '1 minute' });
    expect(span(120)).toEqual({ ko: '2시간', en: '2 hours' });
    expect(span(130)).toEqual({ ko: '2시간 10분', en: '2 h 10 min' });
  });
});

describe('nagging', () => {
  it('says nothing right after speaking', () => {
    const r = decide(sig({ lastCommitAt: T0 - 300 * MIN, openTodos: ['a'] }), freshState(T0 - 2 * MIN), spicy);
    expect(r.say).toBeNull();
  });

  it('points out a long stretch without a commit, with the real time since it', () => {
    const r = decide(sig({ lastCommitAt: T0 - 50 * MIN }), rested({ presentSince: T0 - 200 * MIN }), spicy);
    expect(r.say).toEqual({ kind: 'nocommit', ctx: { min: 50 } });
  });

  it('does not count the hours before the user sat down against them', () => {
    // last commit yesterday, but at the desk for only twenty minutes
    const r = decide(sig({ lastCommitAt: T0 - 900 * MIN }), rested({ presentSince: T0 - 20 * MIN }), spicy);
    expect(r.say?.kind).not.toBe('nocommit');
  });

  it('waits before repeating the no-commit remark', () => {
    const st = rested({ presentSince: T0 - 200 * MIN, byKind: { nocommit: T0 - 20 * MIN } });
    expect(decide(sig({ lastCommitAt: T0 - 100 * MIN }), st, spicy).say?.kind).not.toBe('nocommit');
    const later = { ...st, byKind: { nocommit: T0 - 31 * MIN } };
    expect(decide(sig({ lastCommitAt: T0 - 100 * MIN }), later, spicy).say?.kind).toBe('nocommit');
  });

  it('has no opinion on commits when no repository is watched', () => {
    expect(decide(sig(), rested(), spicy).say).toBeNull();
  });

  it('is slower at the mild level', () => {
    const s = sig({ lastCommitAt: T0 - 50 * MIN });
    const st = rested({ presentSince: T0 - 200 * MIN, lastAt: T0 - 30 * MIN });
    expect(decide(s, st, spicy).say?.kind).toBe('nocommit');
    expect(decide(s, st, tuningFor('mild')).say).toBeNull();
  });

  it('stops at the hourly limit', () => {
    const st = rested({ presentSince: T0 - 200 * MIN, nags: [1, 2, 3, 4, 5].map((i) => T0 - i * 10 * MIN) });
    expect(decide(sig({ lastCommitAt: T0 - 100 * MIN }), st, spicy).say).toBeNull();
    const older = { ...st, nags: [1, 2, 3, 4, 5].map((i) => T0 - (55 + i) * MIN) };
    expect(decide(sig({ lastCommitAt: T0 - 100 * MIN }), older, spicy).say?.kind).toBe('nocommit');
  });

  it('keeps silent while the user is away, then greets them back with how long it was', () => {
    const gone = decide(sig({ idleMs: 6 * MIN, openTodos: ['a'] }), rested(), spicy);
    expect(gone.say).toBeNull();
    expect(gone.state.awaySince).toBe(T0 - 6 * MIN);
    const back = decide(sig({ now: T0 + 6 * MIN, idleMs: 2000 }), gone.state, spicy);
    expect(back.say).toEqual({ kind: 'back', ctx: { min: 12 } });
    expect(back.state.awaySince).toBeNull();
  });

  it('starts the no-commit clock again after a long absence', () => {
    const st = rested({ awaySince: T0 - 40 * MIN, presentSince: T0 - 300 * MIN });
    const r = decide(sig({ idleMs: 1000, lastCommitAt: T0 - 300 * MIN }), st, spicy);
    expect(r.state.presentSince).toBe(T0);
    const short = decide(sig({ idleMs: 1000 }), rested({ awaySince: T0 - 10 * MIN, presentSince: T0 - 300 * MIN }), spicy);
    expect(short.state.presentSince).toBe(T0 - 300 * MIN);
  });

  it('says nothing while quiet, and does not greet a return an hour late', () => {
    const st = rested({ awaySince: T0 - 10 * MIN, presentSince: T0 - 200 * MIN });
    const r = decide(sig({ quiet: true, idleMs: 0, lastCommitAt: T0 - 100 * MIN, newCommit: 'x', openTodos: ['a'] }), st, spicy);
    expect(r.say).toBeNull();
    expect(r.state.awaySince).toBeNull();
  });

  it('remarks on a new commit at once, and on a lazy message as such', () => {
    const st = freshState(T0 - 1 * MIN); // spoke a minute ago: a commit is news all the same
    expect(decide(sig({ newCommit: 'Add the focus timer' }), st, spicy).say).toEqual({ kind: 'commit', ctx: { subject: 'Add the focus timer' } });
    expect(decide(sig({ newCommit: 'wip' }), st, spicy).say?.kind).toBe('lazycommit');
  });

  it('does not comment on every commit of a burst', () => {
    const st = noted(freshState(T0 - 5 * MIN), 'commit', T0 - 1 * MIN, false);
    expect(decide(sig({ newCommit: 'Another one' }), st, spicy).say).toBeNull();
  });

  it('leaves the user alone during a focus timer, unless their hands stop', () => {
    const busy = sig({ focusing: true, lastCommitAt: T0 - 100 * MIN, openTodos: ['a'] });
    const st = rested({ presentSince: T0 - 200 * MIN });
    expect(decide(busy, st, spicy).say).toBeNull();
    const slack = decide({ ...busy, idleMs: 3 * MIN }, st, spicy);
    expect(slack.say?.kind).toBe('focusSlack');
    // the same idle stretch, a little later: already said
    expect(decide({ ...busy, now: T0 + MIN, idleMs: 4 * MIN }, slack.state, spicy).say).toBeNull();
    // hands back on and off again: a new stretch
    expect(decide({ ...busy, now: T0 + 10 * MIN, idleMs: 2 * MIN }, slack.state, spicy).say?.kind).toBe('focusSlack');
  });

  it('brings up an open to-do by name', () => {
    const r = decide(sig({ openTodos: ['a', 'b', 'c'] }), rested(), spicy, () => 0.5);
    expect(r.say).toEqual({ kind: 'todo', ctx: { item: 'b', left: 3 } });
    expect(decide(sig({ now: T0 + 10 * MIN, openTodos: ['a', 'b', 'c'] }), r.state, spicy).say).toBeNull();
  });

  it('counts what is left once it is evening', () => {
    const r = decide(sig({ hour: 19, openTodos: ['a', 'b'] }), rested(), spicy);
    expect(r.say).toEqual({ kind: 'todoLate', ctx: { left: 2 } });
  });

  it('mutters when it has been silent for long', () => {
    expect(decide(sig(), rested({ lastAt: T0 - 34 * MIN }), spicy).say).toBeNull();
    expect(decide(sig({ hour: 23 }), rested({ lastAt: T0 - 36 * MIN }), spicy).say).toEqual({ kind: 'mutter', ctx: { night: true } });
  });

  it('runs sixty times faster in fast mode', () => {
    const fast = tuningFor('spicy', true);
    const st: NagState = { ...freshState(T0 - 20_000), presentSince: T0 - 200_000 };
    expect(decide(sig({ lastCommitAt: T0 - 50_000 }), st, fast).say).toEqual({ kind: 'nocommit', ctx: { min: 50 } });
  });
});

describe('git', () => {
  it('reads the time and subject of the newest commit', () => {
    expect(parseLog('1765342800\tAdd the focus timer\n')).toEqual({ at: 1765342800_000, subject: 'Add the focus timer' });
    expect(parseLog('1765342800\tfix\ttabs in subject\n')?.subject).toBe('fix\ttabs in subject');
  });

  it('reads no commit from empty or broken output', () => {
    expect(parseLog('')).toBeNull();
    expect(parseLog('\n')).toBeNull();
    expect(parseLog('fatal: not a git repository')).toBeNull();
  });

  it('knows a commit message that says nothing', () => {
    for (const s of ['fix', 'WIP', 'update', '수정', '...', 'asdf', 'typo', '']) expect(isLazySubject(s), s).toBe(true);
    for (const s of ['Fix the off-by-one in rollOver', '집중 타이머 추가', 'Add tests']) expect(isLazySubject(s), s).toBe(false);
  });
});

describe('to-dos', () => {
  const day = dayNumber(new Date(2026, 11, 10));

  it('adds a trimmed, single-line item and ignores an empty one', () => {
    const list = addTodo([], '  3장\n 초안  ', 1);
    expect(list).toEqual([{ id: 1, text: '3장 초안', done: false }]);
    expect(addTodo(list, '   ', 2)).toBe(list);
    expect(addTodo([], 'x'.repeat(200), 1)[0].text).toHaveLength(80);
  });

  it('checks an item off with the day, and back on', () => {
    const done = toggleTodo(addTodo([], 'a', 1), 1, day);
    expect(done[0]).toEqual({ id: 1, text: 'a', done: true, doneDay: day });
    expect(toggleTodo(done, 1, day)[0]).toEqual({ id: 1, text: 'a', done: false });
    expect(openTodos(done)).toEqual([]);
  });

  it('carries open items into the next day and drops what was finished before', () => {
    const list: Todo[] = [
      { id: 1, text: 'open', done: false },
      { id: 2, text: 'done yesterday', done: true, doneDay: day - 1 },
      { id: 3, text: 'done today', done: true, doneDay: day },
    ];
    expect(rollOver(list, day).map((t) => t.id)).toEqual([1, 3]);
    expect(rollOver(list, day + 1).map((t) => t.id)).toEqual([1]);
    expect(removeTodo(list, 1).map((t) => t.id)).toEqual([2, 3]);
  });
});

describe('focus timer', () => {
  it('runs for its minutes and reports what is left and done', () => {
    const f = startFocus(T0, MIN);
    expect(focusOver(f, T0 + (FOCUS_MIN - 1) * MIN)).toBe(false);
    expect(focusOver(f, T0 + FOCUS_MIN * MIN)).toBe(true);
    expect(minutesLeft(f, T0 + 12.5 * MIN, MIN)).toBe(13);
    expect(minutesDone(f, T0 + 12.5 * MIN, MIN)).toBe(12);
  });
});

describe('rules', () => {
  it('calls it day from six to six', () => {
    expect([5, 6, 17, 18, 19, 20, 23].map(dayPhaseOf)).toEqual(['night', 'day', 'day', 'dusk', 'dusk', 'night', 'night']);
  });

  it('does not pick a line said lately', () => {
    expect(pickFresh([0, 1, 2], [0, 1], () => 0)).toBe(2);
    // everything was said lately: anything but the very last
    expect(pickFresh([0, 1], [0, 1], () => 0)).toBe(0);
    expect(pickFresh([0], [0])).toBe(0);
    expect(pickFresh([], [0])).toBe(-1);
  });

  it('remembers only the newest picks', () => {
    expect(remembered([1, 2, 3], 4, 3)).toEqual([2, 3, 4]);
    expect(remembered([1], 2, 0)).toEqual([]);
  });
});

describe('sprite and icon', () => {
  it('draws Kang twelve pixels wide in every pose, shorter when he squats', () => {
    for (const pose of ['stand', 'handUp', 'shake', 'squat'] as const) for (const row of spriteRows(pose)) expect(row).toHaveLength(SPRITE_W);
    expect(spriteRows('stand')).toHaveLength(SPRITE_H);
    expect(spriteRows('squat').length).toBeLessThan(SPRITE_H);
  });

  it('makes a PNG of his head for the menu bar', () => {
    const p = headPixels(3);
    expect([p.width, p.height]).toEqual([36, 30]);
    const png = encodePng(p.width, p.height, p.rgba);
    expect([...png.subarray(0, 8)]).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    expect(png.readUInt32BE(16)).toBe(36);
    expect(png.readUInt32BE(20)).toBe(30);
  });
});

describe('saved state', () => {
  it('falls back to defaults for a missing or broken file', () => {
    expect(parseSaved(null, 'ko')).toEqual({ lang: 'ko', size: 'medium', speechOnly: false, spice: null, pos: null, repos: [], todos: [], nextId: 1, quietUntil: 0 });
    expect(parseSaved({ lang: 'fr', size: 'huge', speechOnly: 'yes', spice: 'nuclear', pos: { x: 'a' }, repos: 'x', todos: [{ id: 'x' }, null, { id: 2, text: ' ok ' }] }, 'en')).toEqual({
      lang: 'en',
      size: 'medium',
      speechOnly: false,
      spice: null,
      pos: null,
      repos: [],
      todos: [{ id: 2, text: 'ok', done: false }],
      nextId: 3,
      quietUntil: 0,
    });
  });

  it('restores speech-only mode when it was enabled', () => {
    expect(parseSaved({ speechOnly: true }, 'en').speechOnly).toBe(true);
  });

  it('keeps the size that was picked', () => {
    expect(parseSaved({ size: 'small' }, 'en').size).toBe('small');
  });

  it('never hands out a to-do id that is already taken', () => {
    expect(parseSaved({ nextId: 1, todos: [{ id: 7, text: 'a', done: true, doneDay: 3 }] }, 'en').nextId).toBe(8);
  });
});
