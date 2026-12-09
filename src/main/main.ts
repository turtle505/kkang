// The app: Kang's floating window, the menu-bar icon, and the loop that gathers what is going on (idle time,
// commits, to-dos, the focus timer) and asks core/nag.ts whether he has something to say about it.
import { app, BrowserWindow, dialog, ipcMain, Menu, nativeImage, powerMonitor, screen, Tray, type MenuItemConstructorOptions } from 'electron';
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import type { PanelOp, PanelView, SettingChange, SettingsView } from '../api.ts';
import { FOCUS_MIN, focusOver, minutesDone, minutesLeft, startFocus, type Focus } from '../core/focus.ts';
import type { Commit } from '../core/git.ts';
import { isLang, setLang, tr, type Lang } from '../core/i18n.ts';
import { choices, type Kind, type LineCtx, type Spice } from '../core/lines.ts';
import { decide, freshState, noted, tuningFor, type NagState, type Remark } from '../core/nag.ts';
import { dayNumber, dayPhaseOf, pickFresh, remembered } from '../core/rules.ts';
import { addTodo, openTodos, removeTodo, rollOver, toggleTodo } from '../core/todos.ts';
import { trayPng } from './icon.ts';
import { latestCommit, repoRoot } from './signals.ts';
import { load, save, SCALE, type Saved, type Size } from './store.ts';

// For trying things out (see the README): minutes pass in seconds, a data folder of its own, a fixed idle time,
// and a picture of Kang's window written to a file before quitting.
const FAST = process.env.KKANG_FAST === '1';
const FIXED_IDLE = process.env.KKANG_IDLE ? Number(process.env.KKANG_IDLE) : null;
const SHOT = process.env.KKANG_SHOT;
if (process.env.KKANG_DATA) app.setPath('userData', path.resolve(process.env.KKANG_DATA));

const W = 320;
/** Kang's window: his 20 rows of pixels at this scale, and room above for a bubble of four lines */
const heightFor = (size: Size): number => 20 * SCALE[size] + 170;
const UNIT = FAST ? 1000 : 60_000;
const QUIET_MIN = 60;

let file = '';
let saved: Saved;
let nag: NagState;
let kang: BrowserWindow | null = null;
let panel: BrowserWindow | null = null;
let tray: Tray | null = null;
let settings: BrowserWindow | null = null;
let settingsRequested = process.argv.includes('--settings');
let focus: Focus | null = null;
/** the lines said lately, per pool, so they are not said again too soon */
const recent = new Map<string, number[]>();
/** the newest commit across the watched repositories, as of the last look */
let newest: Commit | null = null;
let gitRead = false;
let pendingCommit: string | null = null;
let dragFrom: { x: number; y: number } | null = null;
let clicks: number[] = [];

const spice = (): Spice => saved.spice ?? 'spicy';
const persist = () => save(file, saved);
const idleMs = (): number => (FIXED_IDLE ?? powerMonitor.getSystemIdleTime()) * 1000;
const isQuiet = (now = Date.now()): boolean => now < saved.quietUntil;
const night = (): boolean => dayPhaseOf(new Date().getHours()) !== 'day';

// ---- talking ----
function speak(r: Remark) {
  const from = choices(r.kind, r.ctx, spice());
  const pool = r.kind === 'greet' && r.ctx.night ? 'greet-night' : r.kind; // the two greeting pools are numbered apart
  const id = pickFresh(from.map((c) => c.id), recent.get(pool) ?? []);
  const line = from.find((c) => c.id === id)?.text;
  if (!line) return;
  recent.set(pool, remembered(recent.get(pool) ?? [], id, Math.floor(from.length / 2)));
  if (FAST) console.log(`[kkang] ${r.kind}: ${line}`);
  kang?.webContents.send('kang:say', line);
}

/** an answer to something the user just did: said at once, whatever the pace of the nagging */
function react(kind: Kind, ctx: LineCtx = {}) {
  nag = noted(nag, kind, Date.now(), false, UNIT);
  speak({ kind, ctx });
}

// ---- git ----
/** `announce`: a commit newer than the last one seen is news (false right after a repository is added) */
async function pollGit(announce: boolean) {
  const found = (await Promise.all(saved.repos.map(latestCommit))).filter((c): c is Commit => !!c);
  const top = found.reduce<Commit | null>((a, c) => (!a || c.at > a.at ? c : a), null);
  if (announce && gitRead && top && (!newest || top.at > newest.at)) pendingCommit = top.subject;
  newest = top;
  gitRead = true;
}

// ---- the loop ----
function tick() {
  const now = Date.now();
  const kept = rollOver(saved.todos, dayNumber(new Date(now)));
  if (kept.length !== saved.todos.length) {
    saved.todos = kept;
    persist();
    pushPanel();
  }
  if (focus && focusOver(focus, now)) {
    focus = null;
    react('focusDone');
  }
  const r = decide(
    {
      now,
      hour: new Date(now).getHours(),
      idleMs: idleMs(),
      lastCommitAt: newest?.at ?? null,
      newCommit: pendingCommit,
      openTodos: openTodos(saved.todos),
      focusing: !!focus,
      quiet: isQuiet(now),
    },
    nag,
    tuningFor(spice(), FAST),
  );
  pendingCommit = null;
  nag = r.state;
  if (r.say) speak(r.say);
  refreshMenu();
}

// ---- Kang's window ----
function startPos(): { x: number; y: number } {
  const p = saved.pos;
  const H = heightFor(saved.size);
  // a saved spot counts only while some screen still shows it (a monitor may have been unplugged)
  if (p && screen.getAllDisplays().some((d) => p.x + W > d.workArea.x && p.x < d.workArea.x + d.workArea.width && p.y + H > d.workArea.y && p.y < d.workArea.y + d.workArea.height))
    return p;
  const wa = screen.getPrimaryDisplay().workArea;
  return { x: wa.x + wa.width - W - 24, y: wa.y + wa.height - H - 8 };
}

function openKang() {
  kang = new BrowserWindow({
    ...startPos(),
    width: W,
    height: heightFor(saved.size),
    transparent: true,
    frame: false,
    resizable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    hasShadow: false,
    skipTaskbar: true,
    focusable: false, // a click on him must not take the keyboard away from the editor
    alwaysOnTop: true,
    show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.cjs') },
  });
  kang.setAlwaysOnTop(true, 'floating');
  kang.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  // everything but Kang himself lets the pointer through; the page reports when it is over him
  kang.setIgnoreMouseEvents(true, { forward: !saved.speechOnly });
  void kang.loadFile(path.join(__dirname, 'kang.html'), { query: { scale: String(SCALE[saved.size]), speechOnly: String(saved.speechOnly) } });
  kang.once('ready-to-show', () => kang?.showInactive());
  kang.webContents.once('did-finish-load', () => {
    kang?.webContents.send('kang:speech-only', saved.speechOnly);
    setTimeout(() => react('hello'), 800);
    if (SHOT) setTimeout(() => void shoot(SHOT), Number(process.env.KKANG_SHOT_AFTER ?? 3000));
  });
}

async function shoot(to: string) {
  if (!kang) return;
  writeFileSync(to, (await kang.webContents.capturePage()).toPNG());
  app.quit();
}

// ---- the to-do window ----
const panelView = (): PanelView => ({ lang: saved.lang, todos: saved.todos });
const pushPanel = () => panel?.webContents.send('panel:view', panelView());

function openPanel() {
  if (panel) return panel.focus();
  panel = new BrowserWindow({
    width: 340,
    height: 440,
    minWidth: 280,
    minHeight: 240,
    title: tr({ ko: '오늘 할 일', en: "Today's to-dos" }),
    fullscreenable: false,
    webPreferences: { preload: path.join(__dirname, 'preload.cjs') },
  });
  panel.setMenuBarVisibility(false);
  void panel.loadFile(path.join(__dirname, 'panel.html'));
  panel.on('closed', () => (panel = null));
}

function applyOp(op: PanelOp) {
  if (!op || typeof op !== 'object') return;
  if (op.t === 'add' && typeof op.text === 'string') {
    const next = addTodo(saved.todos, op.text, saved.nextId);
    if (next === saved.todos) return;
    saved.todos = next;
    saved.nextId++;
  } else if (op.t === 'toggle' && typeof op.id === 'number') {
    const was = saved.todos.find((t) => t.id === op.id);
    if (!was) return;
    saved.todos = toggleTodo(saved.todos, op.id, dayNumber());
    if (!was.done) react(openTodos(saved.todos).length ? 'todoDone' : 'allDone', { item: was.text });
  } else if (op.t === 'remove' && typeof op.id === 'number') {
    saved.todos = removeTodo(saved.todos, op.id);
  } else return;
  persist();
  pushPanel();
  refreshMenu();
}

// ---- the menu-bar icon ----
function setSpice(s: Spice) {
  saved.spice = s;
  persist();
  refreshMenu();
}

/** his feet stay where they are: the window grows or shrinks upwards from its bottom edge */
function setSize(size: Size) {
  if (kang) {
    const b = kang.getBounds();
    const height = heightFor(size);
    kang.setBounds({ x: b.x, y: b.y + b.height - height, width: W, height });
    kang.webContents.send('kang:scale', SCALE[size]);
    const [x, y] = kang.getPosition();
    saved.pos = { x, y };
  }
  saved.size = size;
  persist();
  refreshMenu();
}

function setSpeechOnly(enabled: boolean) {
  saved.speechOnly = enabled;
  dragFrom = null;
  clicks = [];
  kang?.setIgnoreMouseEvents(true, { forward: !enabled });
  kang?.webContents.send('kang:speech-only', enabled);
  persist();
  refreshMenu();
}

function setLanguage(l: Lang) {
  saved.lang = l;
  setLang(l);
  persist();
  panel?.setTitle(tr({ ko: '오늘 할 일', en: "Today's to-dos" }));
  pushPanel();
  refreshMenu();
}

function toggleFocus() {
  const now = Date.now();
  if (focus) {
    const done = minutesDone(focus, now, UNIT);
    focus = null;
    react('focusQuit', { min: done });
  } else {
    focus = startFocus(now, UNIT);
    react('focusStart', { min: FOCUS_MIN });
  }
  refreshMenu();
}

function toggleQuiet() {
  if (isQuiet()) saved.quietUntil = 0;
  else {
    react('shush'); // his last word before the hour starts
    saved.quietUntil = Date.now() + QUIET_MIN * UNIT;
  }
  persist();
  refreshMenu();
}

async function addRepo() {
  const picked = await dialog.showOpenDialog({ properties: ['openDirectory'], title: tr({ ko: '지켜볼 저장소 폴더', en: 'Repository folder to watch' }) });
  const dir = picked.filePaths[0];
  if (picked.canceled || !dir) return;
  const root = await repoRoot(dir);
  if (!root) {
    await dialog.showMessageBox({ type: 'warning', message: tr({ ko: 'git 저장소가 아닙니다', en: 'Not a git repository' }), detail: dir });
    return;
  }
  if (saved.repos.includes(root)) return;
  saved.repos = [...saved.repos, root];
  persist();
  await pollGit(false);
  react('watch');
  refreshMenu();
}

function removeRepo(repo: string) {
  saved.repos = saved.repos.filter((r) => r !== repo);
  persist();
  void pollGit(false);
  refreshMenu();
}

const settingsView = (): SettingsView => ({ lang: saved.lang, spice: spice(), size: saved.size, speechOnly: saved.speechOnly });
const settingsTitle = () => tr({ ko: '깡 설정', en: 'Kkang Settings' });

function openSettings() {
  if (!settings) {
    settings = new BrowserWindow({
      title: settingsTitle(), width: 380, height: 340, minWidth: 320, minHeight: 310,
      fullscreenable: false, webPreferences: { preload: path.join(__dirname, 'preload.cjs') },
    });
    settings.on('closed', () => (settings = null));
    void settings.loadFile(path.join(__dirname, 'settings.html'));
  }
  if (settings.isMinimized()) settings.restore();
  settings.show();
  app.focus({ steal: true });
  settings.focus();
}

function menu(open: number, left: number | null, quiet: boolean): Menu {
  const radio = (label: string, checked: boolean, click: () => void): MenuItemConstructorOptions => ({ label, type: 'radio', checked, click });
  return Menu.buildFromTemplate([
    { label: tr({ ko: '설정…', en: 'Settings…' }), click: openSettings },
    {
      label: open ? tr({ ko: `할 일 (${open}개 남음)…`, en: `To-dos (${open} left)…` }) : tr({ ko: '할 일…', en: 'To-dos…' }),
      click: openPanel,
    },
    {
      label: left !== null
        ? tr({ ko: `집중 중단 (${left}분 남음)`, en: `Stop focus (${left} min left)` })
        : tr({ ko: `집중 ${FOCUS_MIN}분 시작`, en: `Start a ${FOCUS_MIN}-minute focus` }),
      click: toggleFocus,
    },
    { type: 'separator' },
    {
      label: tr({ ko: '지켜볼 저장소', en: 'Watched repositories' }),
      submenu: [
        ...saved.repos.map(
          (r): MenuItemConstructorOptions => ({
            label: path.basename(r),
            toolTip: r,
            submenu: [{ label: tr({ ko: '그만 보기', en: 'Stop watching' }), click: () => removeRepo(r) }],
          }),
        ),
        ...(saved.repos.length ? [{ type: 'separator' } as MenuItemConstructorOptions] : []),
        { label: tr({ ko: '추가…', en: 'Add…' }), click: () => void addRepo() },
      ],
    },
    {
      label: tr({ ko: '수위', en: 'Heat' }),
      submenu: [
        radio(tr({ ko: '순한맛 (욕 없이)', en: 'Mild (no swearing)' }), spice() === 'mild', () => setSpice('mild')),
        radio(tr({ ko: '매운맛', en: 'Spicy' }), spice() === 'spicy', () => setSpice('spicy')),
      ],
    },
    {
      label: tr({ ko: '대사만 표시', en: 'Speech only' }),
      type: 'checkbox',
      checked: saved.speechOnly,
      click: (item) => setSpeechOnly(item.checked),
    },
    {
      enabled: !saved.speechOnly,
      label: tr({ ko: '크기', en: 'Size' }),
      submenu: [
        radio(tr({ ko: '작게', en: 'Small' }), saved.size === 'small', () => setSize('small')),
        radio(tr({ ko: '보통', en: 'Medium' }), saved.size === 'medium', () => setSize('medium')),
        radio(tr({ ko: '크게', en: 'Large' }), saved.size === 'large', () => setSize('large')),
      ],
    },
    {
      label: tr({ ko: '언어', en: 'Language' }),
      submenu: [radio('한국어', saved.lang === 'ko', () => setLanguage('ko')), radio('English', saved.lang === 'en', () => setLanguage('en'))],
    },
    {
      label: quiet ? tr({ ko: '다시 떠들기', en: 'Talk again' }) : tr({ ko: '1시간 조용히', en: 'Quiet for an hour' }),
      click: toggleQuiet,
    },
    { type: 'separator' },
    { label: tr({ ko: '종료', en: 'Quit' }), click: () => app.quit() },
  ]);
}

let lastMenuState: string | undefined;

function refreshMenu() {
  if (!tray) return;
  const now = Date.now();
  const open = openTodos(saved.todos).length;
  const left = focus ? minutesLeft(focus, now, UNIT) : null;
  const quiet = isQuiet(now);
  const state = JSON.stringify([open, left, quiet, saved.repos, saved.lang, saved.size, saved.speechOnly, spice()]);
  if (state === lastMenuState) return;
  if (settings) {
    settings.setTitle(settingsTitle());
    settings.webContents.send('settings:view', settingsView());
  }
  if (process.platform === 'darwin') tray.setTitle(tr({ ko: '깡', en: 'Kkang' }));
  tray.setContextMenu(menu(open, left, quiet));
  lastMenuState = state;
}

// ---- messages from the pages ----
function wire() {
  ipcMain.handle('settings:get', settingsView);
  ipcMain.on('settings:change', (e, change: SettingChange) => {
    if (e.sender !== settings?.webContents || !change) return;
    if (change.key === 'speechOnly' && typeof change.value === 'boolean') setSpeechOnly(change.value);
    if (change.key === 'lang' && isLang(change.value)) setLanguage(change.value);
    if (change.key === 'spice' && (change.value === 'mild' || change.value === 'spicy')) setSpice(change.value);
    if (change.key === 'size' && ['small', 'medium', 'large'].includes(change.value) && !saved.speechOnly) setSize(change.value);
  });
  ipcMain.on('settings:menu', (e) => {
    if (settings && e.sender === settings.webContents) {
      const now = Date.now();
      menu(openTodos(saved.todos).length, focus ? minutesLeft(focus, now, UNIT) : null, isQuiet(now)).popup({ window: settings });
    }
  });
  ipcMain.on('kang:hover', (_e, over) => {
    if (!saved.speechOnly) kang?.setIgnoreMouseEvents(over !== true, { forward: true });
  });
  ipcMain.on('kang:drag-start', () => {
    if (saved.speechOnly) return;
    const [x, y] = kang?.getPosition() ?? [0, 0];
    dragFrom = { x, y };
  });
  ipcMain.on('kang:drag', (_e, dx, dy) => {
    if (!kang || !dragFrom || typeof dx !== 'number' || typeof dy !== 'number') return;
    kang.setPosition(Math.round(dragFrom.x + dx), Math.round(dragFrom.y + dy));
  });
  ipcMain.on('kang:drag-end', () => {
    if (!kang || !dragFrom) return;
    dragFrom = null;
    const [x, y] = kang.getPosition();
    saved.pos = { x, y };
    persist();
  });
  ipcMain.on('kang:click', () => {
    if (saved.speechOnly) return;
    // one click gets a greeting; five quick ones get on his nerves
    const now = Date.now();
    clicks = [...clicks.filter((c) => now - c < 2500), now];
    if (clicks.length >= 5) {
      clicks = [];
      react('poke');
    } else if (clicks.length === 1) react('greet', { night: night() });
  });
  ipcMain.handle('panel:get', () => panelView());
  ipcMain.on('panel:op', (_e, op: PanelOp) => applyOp(op));
}

/** first run: say what this is and let the user pick the language and how rough it gets; false = they closed it */
function firstRun(): Promise<boolean> {
  // a window of our own, not a system dialog: a dialog can be answered by a stray Enter (or by nobody at all),
  // and nothing here may be chosen for the user
  return new Promise((resolve) => {
    const win = new BrowserWindow({
      width: 420,
      height: 330,
      resizable: false,
      minimizable: false,
      maximizable: false,
      fullscreenable: false,
      title: 'kkang',
      webPreferences: { preload: path.join(__dirname, 'preload.cjs') },
    });
    win.setMenuBarVisibility(false);
    let picked = false;
    ipcMain.once('welcome:pick', (_e, level, lang) => {
      picked = true;
      saved.spice = level === 'mild' ? 'mild' : 'spicy';
      if (isLang(lang)) {
        saved.lang = lang;
        setLang(lang);
      }
      persist();
      win.close();
    });
    win.on('closed', () => resolve(picked));
    void win.loadFile(path.join(__dirname, 'welcome.html'), { query: { lang: saved.lang } });
    app.focus({ steal: true }); // with no Dock icon the window would otherwise open behind everything
  });
}

async function start() {
  file = path.join(app.getPath('userData'), 'kkang.json');
  // Korean when it is anywhere among the system's languages, not only the first
  saved = load(file, app.getPreferredSystemLanguages().some((l) => l.startsWith('ko')) ? 'ko' : 'en');
  setLang(saved.lang);
  app.dock?.hide(); // a menu-bar app: no Dock icon
  if (saved.spice == null && !(await firstRun())) return app.quit();

  nag = freshState(Date.now());
  wire();
  openKang();
  tray = new Tray(nativeImage.createFromBuffer(trayPng(), { scaleFactor: 2 }));
  tray.setToolTip('kkang');
  refreshMenu();

  if (settingsRequested) openSettings();

  await pollGit(false);
  setInterval(() => void pollGit(true), FAST ? 2000 : 60_000);
  setInterval(tick, FAST ? 1000 : 10_000);
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', (_e, argv) => {
    if (argv.includes('--settings')) {
      settingsRequested = true;
      if (tray) openSettings();
    }
  });
  app.on('window-all-closed', () => {}); // closing the to-do window is not quitting: he lives in the menu bar
  void app.whenReady().then(start);
}
