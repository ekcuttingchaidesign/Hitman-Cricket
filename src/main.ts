import './styles.css';
import { feedbackRoute } from './game/feedback';
import { markNoticeSeen, noticeSeen, privateWindow } from './game/private-mode';
import { clearThisDevice, forgetFreshFlag, freshWanted } from './game/fresh-start';
import { keyView } from './game/recovery';
import { readPlayer } from './game/player';
import { moveHouse, moveIn } from './game/move-house';
import { comeBack } from './game/return-ticket';
import { ownStore } from './game/own-store';
import { privateNotice } from './ui/PrivateNotice';
import { freshNotice } from './ui/FreshNotice';
const root = document.querySelector<HTMLDivElement>('#app')!;
/** The portal's Bridge, once it is up; null on hitmancricket.in, which never loads it. */
let portal: typeof import('./game/bridge') | null = null;
/**
 * Nothing is built until it is known whether this is a private window: a game
 * that started and was then covered over would have loaded the ground, opened
 * an audio context and begun an innings behind a screen asking the player to go
 * somewhere else. The check is capped at a few hundred milliseconds and defaults
 * to letting the player through, so an ordinary tab waits on it once and barely.
 */
void (async () => {
  // A portal's Bridge comes first, before anything of the game is loaded or read
  // (Playgama's required steps 1, 2 and 4): it is initialised, and the save read out
  // of its storage, before the line below reads who is playing.
  if (import.meta.env.VITE_PORTAL) {
    portal = await import('./game/bridge');
    await portal.startBridge();
    document.getElementById('boot')?.classList.add('is-up');
  }
  // The old address hands everything over to the new one and starts nothing;
  // the new one unpacks it before anything below reads who is playing.
  if (await moveHouse()) return;
  await moveIn();
  /**
   * The shared feedback link is a page, not a game, and it is decided here —
   * before anything is imported — because of what the game costs to import. A
   * friend who tapped a link to answer ten questions about a cricket game should
   * not be made to download three.js, the ground, the crowd and five megabytes
   * of cover art to do it. `Game` is behind a dynamic import for that one
   * reason: it keeps the form to the handful of kilobytes it actually is.
   *
   * The private-window check is skipped too. It exists to protect a place on the
   * board, and there is no board on this page.
   */
  if (feedbackRoute(location)) {
    const { feedbackPage } = await import('./ui/Feedback');
    feedbackPage(root);
    return;
  }
  // `?ui=1`: UI v1's parts laid out for looking at, which is a page and not
  // the game, for the same reason.
  if (new URLSearchParams(location.search).get('ui') === '1') {
    const { kitGallery } = await import('./ui/KitGallery');
    kitGallery(root);
    return;
  }
  // Before anything reads who is playing, because that is the point: `Game` is
  // imported below and asks for the player id on the way up, so a slate cleared
  // after that would be a slate the game had already seen the old version of.
  if (freshWanted()) {
    forgetFreshFlag();
    // Read before anything clears it, so the screen can show what is about to
    // stop existing.
    if (await freshNotice(root, keyView(!!readPlayer()))) await clearThisDevice();
  }
  // A phone that has forgotten who is playing, and still holds the ticket the
  // server wrote: the player is put back before the game asks. After the clean
  // slate above, which takes the ticket with it.
  // Super10's Pages build has no server: the player stays in the browser, as a
  // private window's does, and nobody is told to go somewhere else to keep it.
  // The portal build has none either: the player is the portal's guest, kept in the browser
  // (a portal saves its players' storage to their account), and a private window plays the same.
  const serverless = !!import.meta.env.VITE_SUPER10_ONLY || !!import.meta.env.VITE_PORTAL;
  // On a portal nothing answers `/api`, and Poki blocks every request it has not approved: the
  // store is never asked, so no screen waits on a request that cannot land and nothing is sent.
  // Every caller already reads a failure as no answer.
  if (import.meta.env.VITE_PORTAL) {
    const fetched = window.fetch.bind(window);
    window.fetch = (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      // Only the game's own `/api`, on the page's own host: the Bridge's SaaS boards are on
      // Playgama's, under an `/api/` of their own, and turned away here every read and score failed.
      if (ownStore(url, location.href)) return Promise.reject(new TypeError('No store in the portal build'));
      return fetched(input, init);
    };
    document.body.classList.add('portal', 'no-board');
    // Esc is the browser's, for leaving full screen (Playgama 1.5.2): on a portal it reaches
    // none of the game's own keys. Caught on the window before anything else hears it.
    window.addEventListener('keydown', event => { if (event.key === 'Escape') event.stopImmediatePropagation(); }, true);
    // The portal's frame is the game's: landscape on a desktop or a tablet, the phone's layout on a phone.
    await import('./portal-land.css');
    await import('./portal-modes.css');
    await import('./portal-board.css');
    // The portal's own Choose a mode, left where the game's picker will draw it.
    (await import('./ui/portal-modes-slot')).setPortalModes(await import('./ui/PortalModes'));
    (await import('./ui/PortalLayout')).watchLayout(root);
  }
  if (!serverless) await comeBack();
  const hidden = serverless || await privateWindow();
  // Asked once a session: a player who has read the notice and chosen to bat on
  // should not meet it again every time the page reloads.
  if (hidden && !serverless && !noticeSeen()) { await privateNotice(root); markNoticeSeen(); }
  bootAt(40);
  const { Game } = await import('./Game');
  // A forgetful window can still bat; what it cannot do is take a place on the
  // board, so the card offers it nothing to claim.
  bootAt(80);
  const game = new Game(root, { canRegister: !hidden });
  // The cover is drawn, and its picture in, or a moment's grace for it: the
  // loading screen says READY and lets it through.
  const art = root.querySelector<HTMLImageElement>('.cover-art');
  const pictured = art && !art.complete ? Promise.race([art.decode().catch(() => undefined), new Promise(done => setTimeout(done, 2500))]) : Promise.resolve();
  void pictured.then(() => requestAnimationFrame(() => {
    bootAt(100);
    // The loading screen fades over the next ~700ms (`__boot` in vite.config.ts); once it has
    // left the page the cover is the first playable frame, and the portal is told (required step 6).
    if (portal) {
      const tell = portal.bridgeReady, since = performance.now();
      const gone = () => { if (!document.getElementById('boot') || performance.now() - since > 4000) tell(); else setTimeout(gone, 50); };
      gone();
    }
  }));
  window.addEventListener('pagehide', () => game.dispose(), { once: true });
})().catch(error => {
  // A part of the game that would not load (a phone's connection dropping mid-download is
  // the usual one): on a portal the loading screen offers the way out, a reload; elsewhere
  // it is the error it always was.
  const fail = (window as { __bootFail?: () => void }).__bootFail;
  if (!fail) throw error;
  fail();
});
/** How far the portal page's loading screen is to say the load has got (`portalBoot` in vite.config.ts); nothing elsewhere. */
function bootAt(part: number) {
  (window as { __boot?: (part: number) => void }).__boot?.(part);
  portal?.bridgeProgress(part);
}
// A back/forward-cache restore must not reuse a disposed WebGL renderer.
window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
