// Bundles the three parts of the app into dist/: the Electron main process, its preload, and the two pages.
import { build } from 'esbuild';
import { cpSync, mkdirSync, rmSync } from 'node:fs';

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist');

const common = { bundle: true, sourcemap: true, logLevel: 'warning', target: 'es2022' };
const node = { ...common, platform: 'node', format: 'cjs', external: ['electron'] };

await Promise.all([
  build({ ...node, entryPoints: ['src/main/main.ts'], outfile: 'dist/main.cjs' }),
  build({ ...node, entryPoints: ['src/main/preload.ts'], outfile: 'dist/preload.cjs' }),
  build({ ...common, entryPoints: ['src/renderer/kang.ts', 'src/renderer/panel.ts', 'src/renderer/welcome.ts', 'src/renderer/settings.ts'], outdir: 'dist', platform: 'browser', format: 'iife' }),
]);

for (const f of ['kang.html', 'kang.css', 'panel.html', 'panel.css', 'welcome.html', 'welcome.css', 'settings.html', 'settings.css']) cpSync(`src/renderer/${f}`, `dist/${f}`);
