/**
 * The web-portal build (`VITE_PORTAL`): the game as it goes up on CrazyGames,
 * Poki and the like, under the name Super Slogger Cricket.
 *
 * Every portal asks the same of a game: no links or promotion to its own site,
 * no login of its own, no outside ads or analytics, and play from the first
 * tap. So this build has no server behind it (the boards, careers on the store,
 * challenges and matches with friends are not reached), the player is a guest
 * of the portal, and what an innings earns (the career, its rungs, the Dressing
 * Room's unlocks) is counted on the device instead (`countLocally` in
 * `career-api.ts`). It plays four modes, the Blast, Super10, the Test Marathon
 * and Test Survival; Super Knockout, which needs the store, it does not
 * (`SUPER10_OPEN` and `KNOCKOUT_OPEN` in `src/Game.ts`). Its one board is the
 * platform's own, through the Bridge (`portal-board.ts`). The
 * value says which portal, for what differs between them; any value turns
 * the build on.
 */
// `env` is missing where Node loads this (the dev server's config, and the functions, which reach
// it through the squads and compile without Vite's types): there it is no portal build.
const env = (import.meta as { env?: { VITE_PORTAL?: string } }).env;
export const PORTAL = (env?.VITE_PORTAL ?? '').toLowerCase();
/** Whether this is a portal build at all. */
export const ON_PORTAL = PORTAL !== '';
/** The game's name on the portals. */
export const PORTAL_TITLE = 'Super Slogger Cricket';
/** What a player with no name is called on their own stats: a portal's player never gives one. */
export const NO_NAME = ON_PORTAL ? 'Your Stats' : 'Guest';
/** The face a portal's player bats under, never having picked one: the India-blue kit, a lad with curly hair. */
export const NO_NAME_AVATAR = ON_PORTAL ? 1 : null;
