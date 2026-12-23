/**
 * The weekly rewards' small pictures (`src/assets/weekly/pictures.webp`),
 * drawn off the game's own models by the Dressing Room's stage: every kit and
 * bat in `week-rewards.ts`, in its order, seven across. The room draws its
 * career shelves as it opens; forty-one more, twenty of them printed, would be
 * a second or two of a phone's work and a texture each, so these are kept.
 * Run it again when a reward, the batter or the bat changes its look:
 *
 *     npx vite --port 5201 &
 *     node scripts/weekly-pictures.mjs http://localhost:5201
 */
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';

const { chromium } = createRequire(import.meta.url)('playwright');
const url = process.argv[2] ?? 'http://localhost:5201';
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 402, height: 874 } });
page.on('pageerror', error => console.error(error.message));
await page.goto(`${url}/kits.html`);
const sheet = await page.evaluate(async () => {
  const CELL = 240, COLUMNS = 7;
  const [{ DressingStage }, { ALL_BATS, ALL_OUTFITS }, { REWARDS }, { gloveOf }] = await Promise.all([import('/src/scene/DressingStage.ts'), import('/src/game/dressing.ts'), import('/src/game/week-rewards.ts'), import('/src/entities/gloves.ts')]);
  await document.fonts.load('italic 900 28px Saira');
  const stage = new DressingStage();
  const of = (list, shelf) => REWARDS.filter(one => one.shelf === shelf).map(one => list.find(item => item.id === one.id));
  const pictures = await stage.thumbnails(of(ALL_OUTFITS, 'kit'), of(ALL_BATS, 'bat'), ALL_BATS[0], [], gloveOf('sterling'), CELL);
  const canvas = document.createElement('canvas');
  canvas.width = CELL * COLUMNS; canvas.height = CELL * Math.ceil(REWARDS.length / COLUMNS);
  const g = canvas.getContext('2d');
  for (const [i, one] of REWARDS.entries()) {
    const image = new Image(); image.src = pictures[`${one.shelf}:${one.id}`]; await image.decode();
    g.drawImage(image, i % COLUMNS * CELL, Math.floor(i / COLUMNS) * CELL, CELL, CELL);
  }
  return canvas.toDataURL('image/webp', .86);
});
const bytes = Buffer.from(sheet.split(',')[1], 'base64');
writeFileSync(new URL('../src/assets/weekly/pictures.webp', import.meta.url), bytes);
console.log(`pictures.webp, ${Math.round(bytes.length / 1024)} KB`);
await browser.close();
