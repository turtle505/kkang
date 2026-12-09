# Repository Guidelines

## Project Structure & Module Organization

`src/core/` contains pure application logic, including nagging rules, saved-data validation, to-dos, and user-facing lines. Keep it independent of Electron, the DOM, files, and direct clock access where possible. `src/main/` owns Electron windows, persistent state, timers, and system or Git signals. `src/renderer/` contains the `kang`, `panel`, and `welcome` pages and their styles. `src/api.ts` defines the IPC contract shared by renderer and main processes. Tests live in `test/`; `scripts/build.mjs` bundles the app into `dist/`; `docs/` holds README artwork.

## Build, Test, and Development Commands

- `npm install` installs dependencies (Node.js 22+).
- `npm start` builds and launches the Electron app.
- `npm run build` bundles main, preload, and renderer code into `dist/`.
- `npm test` runs the Vitest suite; use `npx vitest run -t 'test name'` to select a test.
- `npm run typecheck` runs strict TypeScript checks without emitting files.

For isolated manual runs, set `KKANG_FAST=1` and `KKANG_DATA=<scratch-dir>` before `npm start` so timing and saved state do not affect your normal app data.

## Coding Style & Naming Conventions

Use two-space indentation, single quotes, semicolons, and `.ts` extensions in imports. TypeScript is strict and checks unused locals and parameters; there is no linter. Keep timing and randomness injectable in core logic. Add new renderer pages or styles to the copy lists in `scripts/build.mjs`. User-facing text must be available in Korean and English through `tr()`.

## Testing Guidelines

Tests use Vitest and currently live in `test/core.test.ts`. Name tests as plain descriptions of behavior. Run `npm test` and `npm run typecheck` after changes. New remark kinds need Korean and English lines; append lines to existing pools rather than inserting or reordering them, since saved line history uses their indexes.

## Commit & Pull Request Guidelines

Recent commits use short, imperative descriptions (for example, “Add …” or “Ask …”); keep each commit focused. Pull requests should explain the user-visible change, note relevant tests or manual checks, and include screenshots for changes to the character or renderer UI. Update both `README.md` and `README.ko.md` when documentation changes affect users.

## Configuration & Architecture Notes

The app is local-only and has only been tried on macOS. Persisted fields are validated in `src/main/store.ts`; add defaults and validation when introducing a saved field. For new IPC behavior, update `src/api.ts`, `src/main/preload.ts`, and the handler wiring in `src/main/main.ts` together.
