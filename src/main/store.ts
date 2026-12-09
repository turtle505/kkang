// What is kept between runs, as one JSON file in the app's data folder.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { isLang, type Lang } from '../core/i18n.ts';
import type { Spice } from '../core/lines.ts';
import { cleanText, MAX_TODOS, type Todo } from '../core/todos.ts';

export type Size = 'small' | 'medium' | 'large';
/** how many screen pixels one of Kang's pixels takes */
export const SCALE: Record<Size, number> = { small: 2, medium: 3, large: 4 };

export interface Saved {
  lang: Lang;
  size: Size;
  speechOnly: boolean;
  /** null until the first-run question has been answered */
  spice: Spice | null;
  /** where Kang's window was left */
  pos: { x: number; y: number } | null;
  /** folders whose commits are watched */
  repos: string[];
  todos: Todo[];
  nextId: number;
  /** "quiet for an hour" lasts until then (ms) */
  quietUntil: number;
}

const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** a usable state from whatever the file held: anything missing or malformed falls back to its default */
export function parseSaved(raw: unknown, lang: Lang): Saved {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const todos: Todo[] = [];
  for (const t of Array.isArray(o.todos) ? o.todos : []) {
    if (!t || typeof t !== 'object' || todos.length >= MAX_TODOS) continue;
    const { id, text, done, doneDay } = t as Record<string, unknown>;
    if (!num(id) || typeof text !== 'string' || !cleanText(text)) continue;
    todos.push({ id, text: cleanText(text), done: done === true, ...(done === true && num(doneDay) ? { doneDay } : {}) });
  }
  const pos = o.pos as Record<string, unknown> | null | undefined;
  return {
    lang: isLang(o.lang) ? o.lang : lang,
    speechOnly: o.speechOnly === true,
    size: o.size === 'small' || o.size === 'large' ? o.size : 'medium',
    spice: o.spice === 'mild' || o.spice === 'spicy' ? o.spice : null,
    pos: pos && num(pos.x) && num(pos.y) ? { x: pos.x, y: pos.y } : null,
    repos: Array.isArray(o.repos) ? o.repos.filter((r): r is string => typeof r === 'string' && path.isAbsolute(r)).slice(0, 20) : [],
    todos,
    nextId: Math.max(num(o.nextId) ? o.nextId : 1, ...todos.map((t) => t.id + 1)),
    quietUntil: num(o.quietUntil) ? o.quietUntil : 0,
  };
}

export function load(file: string, lang: Lang): Saved {
  try {
    return parseSaved(JSON.parse(readFileSync(file, 'utf8')), lang);
  } catch {
    return parseSaved(null, lang);
  }
}

/** written beside the file and renamed over it, so a crash mid-write cannot leave half a file */
export function save(file: string, s: Saved) {
  try {
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(`${file}.tmp`, JSON.stringify(s, null, 2));
    renameSync(`${file}.tmp`, file);
  } catch (e) {
    console.error('kkang: could not save', e);
  }
}
