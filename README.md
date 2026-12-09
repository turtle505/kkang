<p align="center"><img src="docs/readme-hero.svg" alt="Kang, a pixel street punk, standing in the corner of a desktop and saying: Look at your screen, not at me." width="100%"></p>

<h1 align="center">🔥 kkang (깡)</h1>

<p align="center"><strong>A pixel street punk who floats on your screen and nags you to work.</strong><br>He watches your commits, your to-dos and your focus timer, and he has something to say about all of them.</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-6fa3dc" alt="MIT license"></a>
  <a href="package.json"><img src="https://img.shields.io/badge/Node.js-22%2B-5fae7d?logo=nodedotjs&amp;logoColor=white" alt="Node.js 22 or newer"></a>
  <a href="package.json"><img src="https://img.shields.io/badge/TypeScript-7-3178c6?logo=typescript&amp;logoColor=white" alt="TypeScript 7"></a>
  <a href="package.json"><img src="https://img.shields.io/badge/Electron-45-9feaf9?logo=electron&amp;logoColor=white" alt="Electron 45"></a>
  <img src="https://img.shields.io/badge/platform-macOS-lightgrey?logo=apple&amp;logoColor=white" alt="Tried on macOS">
  <a href="README.ko.md"><img src="https://img.shields.io/badge/language-EN%20%2F%20KO-f0c050" alt="English and Korean"></a>
</p>

<p align="center"><strong>English</strong> · <a href="README.ko.md">한국어</a> &nbsp;|&nbsp; <a href="#run">Run</a> · <a href="#what-he-watches">What he watches</a> · <a href="#menu-bar">Menu bar</a> · <a href="#what-it-reads-and-where-it-goes">Privacy</a> · <a href="#development">Development</a></p>

> **This is satire you switch on for yourself.** Kang mocks what you did or didn't do: no commit for an hour, a to-do you keep ignoring, a focus timer you walked away from. He never goes after looks, family or any group of people, and he talks only to the person who started him.

| 🌶️ Heat | What you get |
|---|---|
| **Mild** | Sarcasm, no swearing. *"Look at your screen, not at me."* |
| **Spicy** | The same, with swearing. |

You pick one on first run and can change it from the menu bar at any time.

Kang comes from [8-bit Lab](https://github.com/turtle505/eightbit-lab), where he stands in the corner of a pixel office.

---

## Run

Needs Node 22 or later and git. Tried on macOS only so far.

```bash
npm install
npm start
```

Kang appears in the bottom-right corner, above every other window, and his head sits in the menu bar. Drag him anywhere; he stays where you leave him. Click him for a greeting. The rest of his window lets clicks through to whatever is behind it.

---

## What he watches

| Signal | When he speaks |
|---|---|
| 🧾 **Commits** | You are at the desk and the newest commit in a watched repository is 45 minutes old (90 at mild). A new commit gets a grudging word; a message like `fix` or `wip` gets mocked |
| 🚪 **Absence** | No key or mouse input for 5 minutes, then you come back. He says nothing while you are gone |
| 📋 **To-dos** | An open item, by name, every 40 minutes or so (90 at mild). After 18:00, how many are left |
| ⏱️ **Focus timer** | 25 minutes. Hands off for 2 minutes and he notices. Finish and he admits it, briefly |

He keeps at least 8 minutes between nags (20 at mild), at most 5 an hour (2 at mild), and stays out of the way during a focus timer. **Quiet for an hour** in the menu silences him.

---

## Menu bar

On macOS, click **Kkang → Settings…** in the menu bar. You can also open **Kkang Settings.command** in Finder or run `npm run settings` from this project.

- **To-dos…** opens today's list. Open items carry into the next day; finished ones are cleared at midnight.
- **Start a 25-minute focus** / **Stop focus**
- **Watched repositories** → **Add…** picks a folder. He reads the newest commit on its local branches, by the author configured in that repository.
- **Heat**: Mild or Spicy
- **Speech only** hides the character and shows just the speech bubble when Kang talks. This choice is saved for the next launch.
- **Size**: Small, Medium or Large
- **Language**: 한국어 or English
- **Quiet for an hour**
- **Quit**

---

## What it reads and where it goes

Everything stays on your machine. There is no network access, no account and no AI model: every line is hand-written in `src/core/lines.ts`. It reads the system idle time and runs `git log` in the folders you picked, nothing else. Settings and to-dos are one JSON file in the app's data folder (`~/Library/Application Support/kkang/kkang.json` on macOS).

---

## Development

```bash
npm test            # vitest
npm run typecheck   # tsc --noEmit
npm run build       # esbuild → dist/
```

`src/core/` is plain logic with no DOM, clock or files (lines, the nagging rules, to-dos, the timer), tested under Node. `src/main/` is the Electron main process, `src/renderer/` the three pages. Two-space indent, single quotes, semicolons.

For trying things out:

| Variable | Effect |
|---|---|
| `KKANG_FAST=1` | A minute passes in a second, and each line is printed to the terminal |
| `KKANG_DATA=<dir>` | Use this folder for the saved state instead of the real one |
| `KKANG_IDLE=<seconds>` | Pretend the idle time is always this |
| `KKANG_SHOT=<file.png>` | Save a picture of Kang's window after `KKANG_SHOT_AFTER` ms (default 3000) and quit |

A test checks every line against a list of words that put down a group of people, and checks that mild lines have no profanity. New lines go through it.

## Licence

MIT
