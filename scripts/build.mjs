import { build } from 'esbuild';
import { mkdirSync } from 'node:fs';
mkdirSync('assets', { recursive: true });
const res = await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  format: 'iife',
  target: ['es2020'],
  outfile: 'assets/app.js',
  loader: { '.json': 'json' },
  minify: process.argv.includes('--minify'),
  sourcemap: process.argv.includes('--dev') ? 'inline' : false,
  logLevel: 'info'
});
console.log('Built assets/app.js');
