// Builds the heritage kits viewer (heritage-kits.html, src/heritage-preview.ts) into
// one self-contained HTML file for publishing as an artifact, its faces
// carried in it:
//   node scripts/heritage-artifact.mjs [out.html]
// `npx vite` serves the same page at /heritage-kits.html while working on it.
import { build } from 'vite';
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const out = process.argv[2] ?? 'dist-single/heritage-kits.html';
const dir = mkdtempSync(join(tmpdir(), 'kits-'));
await build({
  configFile: false, logLevel: 'warn',
  build: {
    outDir: dir, emptyOutDir: true, target: 'es2020',
    lib: { entry: 'src/heritage-preview.ts', formats: ['iife'], name: 'KitsPreview', fileName: () => 'kits.js' },
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
});
const js = readFileSync(join(dir, 'kits.js'), 'utf8').replaceAll('</script', '<\\/script');
rmSync(dir, { recursive: true, force: true });
const page = readFileSync('heritage-kits.html', 'utf8')
  .replace(/\/src\/assets\/([\w-]+\.woff2)/g, (_, file) => `data:font/woff2;base64,${readFileSync(`src/assets/${file}`).toString('base64')}`)
  .replace(/<script type="module" src="[^"]+"><\/script>/, () => `<script>${js}</script>`);
writeFileSync(out, page);
console.log(`${out}: ${(page.length / 1024).toFixed(0)} KB`);
