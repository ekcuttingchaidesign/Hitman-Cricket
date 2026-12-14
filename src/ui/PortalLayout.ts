import { touchScheme } from '../game/bridge';
/**
 * The portal build's two layouts (`src/portal-land.css`, the Figma file's
 * "For game portals" page): a portal shows the game in a frame of its own
 * shape, so the game fills it rather than standing in the phone's 9:16
 * column. Portrait, on a phone, is the phone's layout as it always was; a
 * frame wider than it is tall by `LANDSCAPE`, a desktop's or a tablet's, is
 * the landscape one (`land` on the body), at the same shape the scene spreads
 * its field across (`GameScene`). `keys` says the player has no touch screen,
 * so the shots are taught on the keyboard's keys rather than as swipes.
 */
export const LANDSCAPE = 1.2;

export function watchLayout(app: HTMLElement): void {
  const body = document.body;
  const coarse = matchMedia('(pointer:coarse)');
  // The platform's device type where its Bridge says one (Playgama 1.5.4), the pointer otherwise.
  const keys = () => body.classList.toggle('keys', !(touchScheme() ?? coarse.matches));
  const shape = () => {
    const { width, height } = app.getBoundingClientRect();
    const land = height > 0 && width / height >= LANDSCAPE;
    body.classList.toggle('land', land);
    // The zoom the phone-sized HUD over the ground takes, held to where the design's --u is held.
    body.style.setProperty('--z', land ? Math.min(1.9, Math.max(.85, height / 540)).toFixed(3) : '1');
  };
  keys();
  shape();
  coarse.addEventListener?.('change', keys);
  new ResizeObserver(shape).observe(app);
}
