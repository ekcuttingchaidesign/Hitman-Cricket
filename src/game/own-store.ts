/**
 * Whether a request is for the game's own store (`/api/…` on the page's own
 * host), which a portal build has none of and turns away before it is sent.
 * Anything on another host is somebody else's, however its path reads: the
 * Bridge's SaaS leaderboards live under an `/api/` of Playgama's, and every
 * board read and score was refused while this looked at the path alone.
 */
export function ownStore(url: string, page: string): boolean {
  if (/^(?:\.?\/)?api\//.test(url)) return true;
  try {
    const at = new URL(url, page);
    return at.origin === new URL(page).origin && at.pathname.startsWith('/api/');
  } catch {
    return false;
  }
}
