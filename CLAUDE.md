# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

kkang (깡) is an Electron desktop pet: a pixel character who floats above every window and nags the user about commits, to-dos, absences and a focus timer. It is fully local: no network, no account, no AI model. Every line he says is hand-written in `src/core/lines.ts`. Only tried on macOS. Needs Node 22+ and git.

## Commands

```bash
npm start                          # build, then launch Electron
npm test                           # vitest run (all tests live in test/core.test.ts)
npx vitest run -t 'hourly limit'   # one test, by name
npm run typecheck                  # tsc --noEmit (strict, noUnusedLocals/Parameters)
npm run build                      # esbuild → dist/
```

There is no linter. Style: two-space indent, single quotes, semicolons. Imports carry the `.ts` extension.

Environment variables for trying the app out:

| Variable | Effect |
|---|---|
| `KKANG_FAST=1` | A "minute" lasts a second, and each line is printed to the terminal |
| `KKANG_DATA=<dir>` | Saved state goes here instead of `~/Library/Application Support/kkang/` |
| `KKANG_IDLE=<seconds>` | Pretend the system idle time is always this |
| `KKANG_SHOT=<file.png>` | Save a picture of Kang's window after `KKANG_SHOT_AFTER` ms (default 3000) and quit |

To see a change without touching the real state: `KKANG_FAST=1 KKANG_DATA=<scratch dir> npm start`, or add `KKANG_SHOT` for a screenshot.

## Architecture

Three layers, bundled separately by `scripts/build.mjs` (main and preload as CJS for Node, the three page scripts as IIFE for the browser; HTML and CSS are copied as they are, so a new page or stylesheet must be added to the lists in that script).

- **`src/core/`** is pure logic: no DOM, clock, files or Electron. Time is always passed in (`now`, `unit`), randomness is an optional `rnd` argument. This is what the tests cover, so new behaviour belongs here whenever it can be expressed as a function of its inputs.
- **`src/main/`** is the Electron main process. `main.ts` owns all mutable state (saved settings, nag state, focus timer, windows, tray menu), and is the only place that reads the clock, the idle time and git.
- **`src/renderer/`** holds three pages: `kang` (the floating character and his speech bubble), `panel` (the to-do list), `welcome` (the first-run question). They only draw and forward input.
- **`src/api.ts`** is the contract between pages and main: `window.kkang`, implemented in `main/preload.ts` and handled in `wire()` in `main.ts`. A new IPC call touches all three.

### How a remark happens

1. `main.ts` runs `tick()` every 10 s and `pollGit()` every 60 s (1 s and 2 s in fast mode). `pollGit` runs `git log` through `main/signals.ts` in each watched repository.
2. `tick()` gathers a `Signals` value (idle time, newest commit, a newly seen commit, open to-dos, focusing, quiet) and calls `decide(signals, nagState, tuning)` in `core/nag.ts`.
3. `decide` is a pure function that returns `{ say: Remark | null, state }`. The order of its checks is the priority order (quiet, focus slack, away, back, new commit, then the rate-limited nags: no commit, to-dos, mutter). All pacing comes from `tuningFor(spice, fast)`, where every wait is in "minutes" of `unit` ms; that is how fast mode works, so never hard-code 60 000.
4. `speak()` turns the `Remark` (`kind` + `ctx`) into text with `choices()` from `core/lines.ts`, picks one not said lately (`pickFresh`/`remembered` in `core/rules.ts`), and sends it to the kang page.

Direct reactions to something the user did (a click, starting the timer, checking off a to-do) go through `react()` in `main.ts` instead of `decide`, and do not count towards the hourly limit.

### Lines

- A line has `ko` and `en` as whole sentences (never assembled word by word), and `hot: true` if it has profanity. Mild leaves `hot` lines out.
- A line is remembered by its index in `pool(kind, ctx)`, so **append new lines; do not insert or reorder**. Lines that appear only in some situations (for example `night`) come last in their pool for the same reason.
- A new `Kind` goes in both the `Kind` type and `KINDS`, and needs lines at both levels in both languages; a test checks this.
- Content rule, enforced by tests: Kang mocks what the user did or didn't do. Nothing about looks, family or any group of people, no threats, and no profanity in mild lines. Every line is checked against word lists in `test/core.test.ts`.

### Saved state

One JSON file (`kkang.json` in Electron's `userData`), read through `parseSaved()` in `main/store.ts`, which validates every field and falls back to defaults. A new saved field needs a default and a check there. To-dos carry over while open and are dropped at the next day's `rollOver` once done.

## Conventions

- User-facing text (menu items, panel labels, lines) exists in Korean and English and goes through `tr({ ko, en })` from `core/i18n.ts`. `README.ko.md` mirrors `README.md`; update both.
- Comments and test names say what the thing does in plain sentences, usually from Kang's point of view ("says nothing right after speaking"). Follow that register.
- Kang's window ignores mouse events except over the sprite (`kang:hover` toggles `setIgnoreMouseEvents`); keep that in mind when changing its layout.
