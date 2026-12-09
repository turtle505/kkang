// What crosses between the pages and the main process (through main/preload.ts).
import type { Lang } from './core/i18n.ts';
import type { Spice } from './core/lines.ts';
import type { Todo } from './core/todos.ts';

/** what the to-do window shows */
export interface PanelView {
  lang: Lang;
  todos: Todo[];
}

export type PanelOp = { t: 'add'; text: string } | { t: 'toggle'; id: number } | { t: 'remove'; id: number };

export interface SettingsView {
  lang: Lang;
  spice: Spice;
  size: 'small' | 'medium' | 'large';
  speechOnly: boolean;
}

export type SettingChange = { [K in keyof SettingsView]: { key: K; value: SettingsView[K] } }[keyof SettingsView];

/** `window.kkang` in both pages */
export interface KkangApi {
  /** the pointer is over Kang (the rest of his window lets clicks through) */
  hover(over: boolean): void;
  dragStart(): void;
  /** how far the pointer has moved since dragStart, in screen pixels */
  drag(dx: number, dy: number): void;
  dragEnd(): void;
  click(): void;
  onSpeechOnly(cb: (enabled: boolean) => void): void;
  onSay(cb: (text: string) => void): void;
  /** the size menu changed: screen pixels per pixel of Kang */
  onScale(cb: (scale: number) => void): void;
  settingsGet(): Promise<SettingsView>;
  changeSetting(change: SettingChange): void;
  onSettings(cb: (view: SettingsView) => void): void;
  openMenu(): void;
  panelGet(): Promise<PanelView>;
  panelOp(op: PanelOp): void;
  onPanel(cb: (view: PanelView) => void): void;
  /** the first-run window's answer */
  welcomePick(spice: Spice, lang: Lang): void;
}
