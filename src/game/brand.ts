import { ON_PORTAL, PORTAL_TITLE } from './portal';

/**
 * The game's name and its logo, as this build carries them: Hitman Cricket,
 * or Super Slogger Cricket in the web-portal build (`src/game/portal.ts`).
 * Every screen and picture that shows the logo takes it from here, so a new
 * logo is one file: `src/assets/portal/title.webp` for the portals, drawn to
 * the same box as `title.webp` (1100 by 399, transparent).
 */
const HITMAN_TITLE = new URL('../assets/title.webp', import.meta.url).href;
const PORTAL_LOGO = new URL('../assets/portal/title.webp', import.meta.url).href;

/** The logo. */
export const TITLE = ON_PORTAL ? PORTAL_LOGO : HITMAN_TITLE;
/** The game's name, as words. */
export const GAME_NAME = ON_PORTAL ? PORTAL_TITLE : 'Hitman Cricket';
