/**
 * Practice: an innings played from a link carrying one of the switches that
 * change the game.
 *
 * The switches are how a bowler, a stroke or a stage of an innings gets tried
 * without batting twenty overs to reach it — `?nets=1` puts on whichever
 * bowler the player likes, `?settled=1` walks every batter out with a full
 * meter, `?charge=1` fills the meter for the charge every ball, `?cover=1`
 * bowls the cover drive's ball and nothing else, `?straight=1` the straight
 * drive's, `?coverv=1`, `2`, `3` or `4`
 * always plays that version of the cover strokes, which decides whether a
 * middled cover drive is a six or a four. They are
 * tools, and an innings played with one is not an innings anybody else could
 * have played. So it is kept off everything that compares one player with
 * another: the boards are not offered it, the career does not count it, and
 * this browser's own best does not move for it. In a Rival Match the switches
 * do nothing at all, since a match has to send its innings to finish.
 *
 * Read off the link once, by name and by the value that turns each one on,
 * so a link that merely mentions one (`?wear=slow`) is not practice.
 */
const ON: Record<string, (value: string) => boolean> = {
  spin: v => v === '1',
  charge: v => v !== '',
  slowmo: v => Number(v) > 0,
  bouncers: v => v === '1',
  hooks: v => v === '1',
  spincut: v => v === '1',
  spinpull: v => v === '1',
  flight: v => v === '1',
  flightlen: v => Number(v) > 0,
  latecut: v => v === '1',
  // Every ball a yorker, on a line of its own, for the stump it uproots.
  yorkers: v => v === '1',
  swing: v => v === '1',
  express: v => v === '1',
  reverse: v => v === '1',
  wear: v => v === 'fast',
  round: v => v === '1',
  nets: v => v === '1',
  settled: v => v === '1',
  cover: v => v === '1',
  // The straight drive's ball and nothing else: pitched up on middle stump.
  straight: v => v === '1',
  // The Supla shot's ball and nothing else, and any fair swipe at it perfect.
  supla: v => v === '1',
  // The same ball and the same perfect flick, always the pick-up; `spin`, the spinner's ball it is hit for four off.
  pickup: v => v === '1' || v === 'spin',
  // The bouncer on the stumps and nothing else; and the slog sweep's ball with the meter full. Any fair swipe at either perfect.
  pull: v => v === '1',
  slog: v => v === '1',
  // The on drive's ball, full on leg stump, any fair swipe at it kept along the ground; and the spinner's turning in, the meter empty, for the sweep.
  on: v => v === '1',
  sweep: v => v === '1',
  // The square cut's: a length ball outside off, and any fair cut at it perfect.
  cut: v => v === '1',
  // The same at a bouncer outside off.
  shortcut: v => v === '1',
  // The two scoops' balls, the meter full, the same way. (`reverse` is reverse swing.)
  scoop: v => v === '1',
  revscoop: v => v === '1',
  coverv: v => v === '1' || v === '2' || v === '3' || v === '4',
  // The lofted cut, version two at a bouncer, is four where version one is six.
  cutv: v => v === '1' || v === '2',
  // The flick's version two is four at the most, so asking for one moves the score.
  flickv: v => v === '1' || v === '2' || v === '3',
  // Every cut edged behind chopped on, every straight drive held hit back to the bowler: for looking at the two.
  howout: v => v === '1',
  // Every ball a pace yorker or the fuller ball, and the helicopter off the straight and on swipes at them.
  heli: v => v === '1',
  // Super Knockout's practice room: the player and eleven subs, sending nothing (`knockout.ts`).
  knockout: v => v === '1',
};

/** Every switch the game reads that changes how an innings plays, by its name in the link. */
export const PRACTICE_SWITCHES = Object.keys(ON);

/**
 * The switches this link turns on, plus the two the build can set for a
 * preview (`VITE_SPIN_ONLY`, `VITE_CHARGE_ONLY`). Empty for an ordinary game.
 */
export function practiceSwitches(search: string, build: { spinOnly?: boolean; chargeOnly?: string } = {}): string[] {
  const params = new URLSearchParams(search);
  const on = PRACTICE_SWITCHES.filter(name => {
    const value = params.get(name);
    return value !== null && ON[name](value);
  });
  if (build.spinOnly && !on.includes('spin')) on.push('spin');
  if (build.chargeOnly && !on.includes('charge')) on.push('charge');
  return on;
}
