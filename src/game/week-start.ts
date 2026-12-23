import type { WeekMode } from './week-race';

/**
 * The browser's side of the week's referee (`server/week-guard.ts`): the store
 * told that an innings has begun, so it can say later that it saw it.
 *
 * Told at the first ball and, while it has not got through, again and again
 * through the innings, since an innings the store never saw start earns the
 * week nothing. It holds up nothing and nothing waits on it.
 */

const API = import.meta.env.VITE_BOARD_API ?? '';
const TIMEOUT_MS = 6_000;
/** Between one try and the next; the last of them over and over. */
export const START_RETRY_MS = [2_000, 4_000, 8_000, 15_000] as const;

/** Told, refused for good, or worth another try. */
type Told = 'told' | 'refused' | 'again';

async function tell(playerId: string, mode: WeekMode): Promise<Told> {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(`${API}/api/live`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId, start: mode }), signal: stop.signal, keepalive: true,
    });
    return response.ok ? 'told' : response.status >= 400 && response.status < 500 && response.status !== 429 ? 'refused' : 'again';
  } catch {
    return 'again';
  } finally {
    clearTimeout(timer);
  }
}

export class InningsStart {
  private innings = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly send: typeof tell = tell) {}

  /** An innings begins: any before it is let go. */
  begin(playerId: string, mode: WeekMode) {
    this.stop();
    const innings = this.innings;
    const go = async (tries: number) => {
      const told = await this.send(playerId, mode);
      if (told !== 'again' || innings !== this.innings) return;
      this.timer = setTimeout(() => void go(tries + 1), START_RETRY_MS[Math.min(tries, START_RETRY_MS.length - 1)]);
    };
    void go(0);
  }

  /** The innings is over, or walked out of: nothing more is sent for it. */
  stop() {
    this.innings++;
    clearTimeout(this.timer);
  }
}
