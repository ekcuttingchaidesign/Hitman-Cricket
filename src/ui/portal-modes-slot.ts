/**
 * Where the portal build leaves its Choose a mode (`PortalModes.ts`) for the
 * game to draw: `main.ts` loads the module only in a portal build and puts it
 * here before the game is imported, so hitmancricket.in's build never carries
 * the screen or its pictures.
 */
type Screen = typeof import('./PortalModes');
let screen: Screen | null = null;
export function setPortalModes(module: Screen) { screen = module; }
export function portalModesScreen(): Screen | null { return screen; }
