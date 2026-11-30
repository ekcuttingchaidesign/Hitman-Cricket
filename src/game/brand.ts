import { ON_PORTAL, PORTAL_TITLE } from './portal';

/**
 * The game's name and its logo, as this build carries them: Hitman Cricket,
 * or Super Slogger Cricket in the web-portal build (`src/game/portal.ts`).
 * Every screen and picture that shows the logo takes it from here, so a new
 * logo is one file: `src/assets/portal/title.webp` for the portals, 1400 by
 * 693 on a transparent ground, from the Figma file's "Super Slogger logo
 * (vector)" (node `1221:4879`), exported as SVG with the canvas and section
 * fills taken out and trimmed to the badge. It is taller for its width than
 * Hitman's, so where a box sets the width it stands a little taller.
 */
const HITMAN_TITLE = new URL('../assets/title.webp', import.meta.url).href;
const PORTAL_LOGO = new URL('../assets/portal/title.webp', import.meta.url).href;

/** The logo. */
export const TITLE = ON_PORTAL ? PORTAL_LOGO : HITMAN_TITLE;
/** The game's name, as words. */
export const GAME_NAME = ON_PORTAL ? PORTAL_TITLE : 'Hitman Cricket';
