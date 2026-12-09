/**
 * Language of everything Kang says and the menus show. The main process and each page hold their own copy of
 * this module state, set from the saved setting, so call sites never pass the language.
 */
export type Lang = 'ko' | 'en';
export const LANGS: readonly Lang[] = ['ko', 'en'];

let current: Lang = 'en';

export const getLang = (): Lang => current;
export function setLang(l: Lang) {
  current = l;
}
export const isLang = (v: unknown): v is Lang => v === 'ko' || v === 'en';

/** Pick the current language's version. Whole sentences per language, since Korean particles don't swap word for word. */
export const tr = (s: { ko: string; en: string }): string => s[current];
