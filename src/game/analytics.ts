/**
 * What the game tells GoatCounter, and nothing more.
 *
 * GoatCounter has no custom properties: an event is a path and a title, so
 * everything worth knowing has to be in the name. Runs are therefore sent as a
 * band rather than a figure — `score-50-74`, not `score-63` — because fifty
 * thousand distinct paths is not a dashboard, and the board store already holds
 * the exact figures for every innings anybody claimed.
 *
 * Nothing here is fired ball by ball. A thirty-ball innings that reported every
 * delivery would be thirty hits for one player's two minutes, which buys a
 * noisier dashboard and a bill; the dozen-odd moments below are the ones that
 * answer a question about the game.
 */

interface Hit { path: string; title: string; event: true }

interface GoatCounter { count?: (hit: Hit) => void }

/** Hits raised before the counter script finished loading. */
const pending: Hit[] = [];
const fired = new Set<string>();
let drains = 0;

const counter = (): GoatCounter | undefined => (window as unknown as { goatcounter?: GoatCounter }).goatcounter;

/**
 * Whether a run of the game counts. The local dev server does not, and neither
 * does a page opened with a seed or the debug flag on, which is how the browser
 * checks play their innings — a scripted thirty balls is not a player, and a
 * dashboard that cannot tell the two apart is worth nothing. The frame-rate
 * readout (`?perf=1`) is somebody measuring the graphics, not playing.
 *
 * Nor does a Vercel preview: it is where a change is tried before it ships,
 * by the people making it, and its visits landed in the same dashboard as the
 * players'. Off Vercel the build carries no environment at all, and that is
 * counted as before.
 */
export function counting(where: { hostname: string; search: string }, vercelEnv: string = import.meta.env.VITE_VERCEL_ENV ?? '') {
  const params = new URLSearchParams(where.search);
  if (params.has('seed') || params.get('debug') === '1' || params.get('perf') === '1') return false;
  if (vercelEnv === 'preview' || vercelEnv === 'development') return false;
  // Super10's playtest build on Pages: its testers are not the game's players.
  if (import.meta.env.VITE_SUPER10_ONLY) return false;
  // The portal build: the portals measure their own players, and send nothing to outside hosts.
  if (import.meta.env.VITE_PORTAL) return false;
  return !/^(localhost|127\.0\.0\.1|\[::1\]|::1)$/.test(where.hostname);
}

const enabled = (() => { try { return counting(location); } catch { return false; } })();

/**
 * Sends whatever is waiting. The script is loaded async, so the first events of
 * a session can beat it to the page; they queue and go out when it lands.
 * Fifteen seconds of trying is long enough for a slow connection and short
 * enough that a blocked script does not leave a timer running all innings.
 */
function drain() {
  const count = counter()?.count;
  if (!count) {
    if (drains++ < 15 && pending.length) setTimeout(drain, 1000);
    return;
  }
  drains = 0;
  while (pending.length) {
    try { count(pending.shift()!); } catch { /* Analytics never break an innings. */ }
  }
}

/** One moment, named. Unknown to the dashboard until it happens for the first time. */
export function track(name: string, title = name) {
  if (!enabled) return;
  pending.push({ path: name, title, event: true });
  drain();
}

/** The same, but only the first time it happens in this session. */
export function trackOnce(name: string, title = name) {
  if (fired.has(name)) return;
  fired.add(name);
  track(name, title);
}

/**
 * How long an innings took, in bands.
 *
 * A counter cannot be told "this one took 104 seconds" any more than it can be
 * told how many runs were scored, so the average comes out of a histogram: the
 * bands are narrow where the innings actually fall — thirty balls is around two
 * minutes — and open-ended at both ends, where an innings is either three
 * wickets inside an over or somebody who wandered off mid-over.
 */
export function inningsBand(ms: number) {
  const seconds = ms / 1000;
  if (seconds < 30) return 'innings-under-30s';
  if (seconds < 60) return 'innings-30-60s';
  if (seconds < 90) return 'innings-60-90s';
  if (seconds < 120) return 'innings-90-120s';
  if (seconds < 180) return 'innings-2-3m';
  if (seconds < 300) return 'innings-3-5m';
  return 'innings-over-5m';
}

/** How many were in a Rivals room when its result was read: two, three, or a crowd. */
export function roomBand(players: number) {
  if (players <= 2) return '2';
  if (players === 3) return '3';
  return '4-plus';
}

/**
 * The marks a session is counted past, in minutes.
 *
 * Reported as they are reached rather than totted up at the end, which is the
 * whole trick: there is no reliable moment to measure a session's length in,
 * because a browser closing a tab will not be waited on to send anything. A mark
 * passed is sent while the page is alive and cannot be lost, and the counts
 * falling away across the marks are the distribution — a hundred sessions past
 * one minute and thirty past ten says more than an average would.
 */
export const PLAY_MARKS = [1, 3, 5, 10, 20, 30] as const;

/** The mark names this many milliseconds of play has passed. */
export function marksPassed(playedMs: number) {
  return PLAY_MARKS.filter(minutes => playedMs >= minutes * 60_000).map(minutes => `played-${minutes}m`);
}

/**
 * How far he got, in overs rather than balls.
 *
 * The Test match's other axis, and the one the runs band cannot carry: a man
 * bowled for nine off four balls and a man bowled for nine off forty are the
 * same row on a score band and two completely different innings. Cut where the
 * mode's own furniture is — the spinner arrives at three, the change-up is owed
 * by five — so the bands answer questions about the bowling as well.
 */
/**
 * Where the injury meter finished, in the same five bands the simulator reports
 * so the live spread can be set against the modelled one without arithmetic.
 * `100` is its own band rather than the top of the last: reaching the end of
 * the meter is a different event from nearly reaching it, and it is the one the
 * mode is tuned on.
 */
export function injuryBand(injury: number) {
  const pct = Math.round(Math.max(0, Math.min(1, injury)) * 100);
  if (pct >= 100) return 'injury-retired';
  if (pct >= 75) return 'injury-75-99';
  if (pct >= 50) return 'injury-50-74';
  if (pct >= 25) return 'injury-25-49';
  return 'injury-0-24';
}

/**
 * How many blows he took. Counted beside the meter rather than instead of it,
 * because one on the helmet costs more than two on the pad and the pair of
 * figures together say which kind of innings it was.
 */
export function blowsBand(blows: number) {
  if (blows <= 0) return 'blows-0';
  if (blows === 1) return 'blows-1';
  if (blows === 2) return 'blows-2';
  if (blows <= 4) return 'blows-3-4';
  return 'blows-5-plus';
}

export function ballsBand(balls: number) {
  if (balls < 6) return 'balls-under-1-over';
  if (balls < 18) return 'balls-1-3-overs';
  if (balls < 30) return 'balls-3-5-overs';
  if (balls < 48) return 'balls-5-8-overs';
  return 'balls-8-10-overs';
}

/**
 * The innings' runs as a band. The cut-offs are the ones a cricketer reads: out
 * for single figures, a start, a thirty, a fifty, and a hundred — which on
 * thirty balls is a very good innings indeed.
 */
export function scoreBand(runs: number) {
  if (runs < 10) return 'score-0-9';
  if (runs < 25) return 'score-10-24';
  if (runs < 50) return 'score-25-49';
  if (runs < 75) return 'score-50-74';
  if (runs < 100) return 'score-75-99';
  return 'score-100-plus';
}

/**
 * Which of the three problems a refused restore was, for counting only.
 *
 * The screen says the same thing to a wrong key and a name nobody has claimed,
 * and that rule is not negotiable: it is what stops the form being a way to ask
 * which names are taken. This is a different question. What a stranger may
 * learn from the screen and what the person who built it may count are not the
 * same thing, and the answer the store sends back is already in this browser.
 *
 * Worth telling apart because they ask for different work. `shape` is a key
 * typed badly or pasted half, and the fix is the field. `mismatch` is a key
 * that should work and does not, and a run of those is the alarming one.
 * `busy` is the rate limiter, which nobody honest meets twice in an hour.
 */
export function restoreFailure(reason: string | null | undefined): 'shape' | 'mismatch' | 'busy' {
  if (/three words and two numbers/i.test(reason ?? '')) return 'shape';
  if (/do not go together/i.test(reason ?? '')) return 'mismatch';
  return 'busy';
}

/**
 * A Test Marathon's total, in bands. Its own, because the Blast's top out at a
 * hundred, which is where a Marathon is barely started: the simulator has a
 * middling player at about 125 and a strong one at 350, and the boards run to
 * the five hundreds.
 */
export function marathonTotalBand(runs: number) {
  if (runs < 50) return 'total-0-49';
  if (runs < 100) return 'total-50-99';
  if (runs < 150) return 'total-100-149';
  if (runs < 200) return 'total-150-199';
  if (runs < 300) return 'total-200-299';
  if (runs < 400) return 'total-300-399';
  if (runs < 500) return 'total-400-499';
  return 'total-500-plus';
}

/** The most one of the three made, cut at the marks the game celebrates. */
export function marathonBestBand(runs: number) {
  if (runs < 25) return 'best-0-24';
  if (runs < 50) return 'best-25-49';
  if (runs < 100) return 'best-50-99';
  if (runs < 150) return 'best-100-149';
  if (runs < 200) return 'best-150-199';
  if (runs < 300) return 'best-200-299';
  return 'best-300-plus';
}

/**
 * How long a Marathon went, in completed overs, cut where its bowling changes:
 * the swing at six, the express bowler at eleven, the declaration at twenty,
 * and the cycle of ten that runs from the twenty-first.
 */
export function marathonOversBand(balls: number) {
  const overs = Math.floor(balls / 6);
  if (overs < 5) return 'overs-0-4';
  if (overs < 10) return 'overs-5-9';
  if (overs < 20) return 'overs-10-19';
  if (overs < 30) return 'overs-20-29';
  if (overs < 50) return 'overs-30-49';
  if (overs < 70) return 'overs-50-69';
  return 'overs-70-plus';
}
