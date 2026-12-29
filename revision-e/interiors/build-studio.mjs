import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('./', import.meta.url);
const result = await build({ absWorkingDir: fileURLToPath(root), entryPoints: ['viewer.mjs'], bundle: true, minify: true, write: false, format: 'iife', legalComments: 'inline', target: 'es2020' });
const js = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const template = await readFile(new URL('studio-template.html', root), 'utf8');
await writeFile(new URL('studio.html', root), template.replace('<!-- BUNDLED SCRIPT -->', () => `<script>${js}</script>`));
console.log('Built standalone offline Revision E studio.html');
