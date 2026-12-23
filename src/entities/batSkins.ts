import * as THREE from 'three';
import { SKIN } from './batGeometry';
import type { BatId } from '../game/dressing';

/**
 * The sticker sheets, one a bat, drawn on the Figma template (Skin templates →
 * Bat) at 1 px = 0.5 mm and laid out as `SKIN` describes. Plain has none.
 */
const SHEETS: Partial<Record<BatId, string>> = {
  boom: new URL('../assets/bats/boom.webp', import.meta.url).href,
  rage: new URL('../assets/bats/rage.webp', import.meta.url).href,
  venom: new URL('../assets/bats/venom.webp', import.meta.url).href,
  lonewolf: new URL('../assets/bats/lonewolf.webp', import.meta.url).href,
  meg: new URL('../assets/bats/meg.webp', import.meta.url).href,
  roar: new URL('../assets/bats/roar.webp', import.meta.url).href,
  reign: new URL('../assets/bats/reign.webp', import.meta.url).href,
  icecold: new URL('../assets/bats/icecold.webp', import.meta.url).href,
  savage: new URL('../assets/bats/savage.webp', import.meta.url).href,
  inferno: new URL('../assets/bats/inferno.webp', import.meta.url).href,
  hitman: new URL('../assets/bats/hitman.webp', import.meta.url).href,
  goldenarrow: new URL('../assets/bats/goldenarrow.webp', import.meta.url).href,
  dhoom: new URL('../assets/bats/dhoom.webp', import.meta.url).href,
  chainreaction: new URL('../assets/bats/chainreaction.webp', import.meta.url).href,
  angaar: new URL('../assets/bats/angaar.webp', import.meta.url).href,
  chakri: new URL('../assets/bats/chakri.webp', import.meta.url).href,
  // The Weekly Slogger's (`src/game/weekly-shelf.ts`).
  laced: new URL('../assets/bats/laced.webp', import.meta.url).href,
  panther: new URL('../assets/bats/panther.webp', import.meta.url).href,
  undisputed: new URL('../assets/bats/undisputed.webp', import.meta.url).href,
  phoenix: new URL('../assets/bats/phoenix.webp', import.meta.url).href,
  dragonfire: new URL('../assets/bats/dragonfire.webp', import.meta.url).href,
  fullthrottle: new URL('../assets/bats/fullthrottle.webp', import.meta.url).href,
  mwah: new URL('../assets/bats/mwah.webp', import.meta.url).href,
  hyperdrive: new URL('../assets/bats/hyperdrive.webp', import.meta.url).href,
  micdrop: new URL('../assets/bats/micdrop.webp', import.meta.url).href,
  spartan: new URL('../assets/bats/spartan.webp', import.meta.url).href,
  kraken: new URL('../assets/bats/kraken.webp', import.meta.url).href,
  samurai: new URL('../assets/bats/samurai.webp', import.meta.url).href,
  phantom: new URL('../assets/bats/phantom.webp', import.meta.url).href,
  trident: new URL('../assets/bats/trident.webp', import.meta.url).href,
  glitch: new URL('../assets/bats/glitch.webp', import.meta.url).href,
  flex: new URL('../assets/bats/flex.webp', import.meta.url).href,
  threesixty: new URL('../assets/bats/threesixty.webp', import.meta.url).href,
  ace: new URL('../assets/bats/ace.webp', import.meta.url).href,
  koi: new URL('../assets/bats/koi.webp', import.meta.url).href,
  supernova: new URL('../assets/bats/supernova.webp', import.meta.url).href,
  aura: new URL('../assets/bats/aura.webp', import.meta.url).href,
};

/** The colour of the bare willow under and between the stickers. */
const WILLOW = '#e0b77a';
const held = new Map<BatId, Promise<THREE.Texture | null>>();

/**
 * A bat's sheet as a texture on the blade's second set of coordinates
 * (`uv1`), the stickers laid over willow so the blade needs no colour of its
 * own. Loaded once and shared; null for Plain, or if the picture will not load,
 * when the bat goes out bare rather than not at all.
 */
export function batSheet(id: BatId): Promise<THREE.Texture | null> {
  const url = SHEETS[id];
  if (!url) return Promise.resolve(null);
  let sheet = held.get(id);
  if (!sheet) {
    sheet = new Promise(resolve => {
      const image = new Image();
      image.onload = () => {
        const canvas = document.createElement('canvas'); canvas.width = SKIN.width; canvas.height = SKIN.height;
        const g = canvas.getContext('2d');
        if (!g) { resolve(null); return; }
        g.fillStyle = WILLOW; g.fillRect(0, 0, canvas.width, canvas.height); g.drawImage(image, 0, 0, canvas.width, canvas.height);
        const texture = new THREE.CanvasTexture(canvas);
        texture.channel = 1; texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 8;
        resolve(texture);
      };
      image.onerror = () => resolve(null);
      image.src = url;
    });
    held.set(id, sheet);
  }
  return sheet;
}
