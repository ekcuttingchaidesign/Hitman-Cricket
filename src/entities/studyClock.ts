/**
 * A study's own clock hurried on to the game's: Astra's pull and slog sweep
 * (`pull.ts`, `slog.ts`), as the cover drives' is (`coverTime`). The studies
 * pick the bat up from his guard, which he has already done when the ball is
 * on its way, so the game comes in at `swipe`; quickest there, and down to
 * their own speed by the ball. Theirs from the ball to the finish, and then the
 * hold and the way home are as long as the game has for them.
 */
import { MathUtils } from 'three';

export interface StudyClock {
  /** On the study's clock: where the swipe comes, the ball is met, he is finished, lets go of it, and is home. */
  swipe: number; meet: number; finish: number; hold: number; home: number;
  /** In the game's milliseconds: from the swipe to the ball, the finish held, and the way home. */
  contactMs: number; holdMs: number; homeMs: number;
}
export const studyFinish = (c: StudyClock) => c.contactMs + c.finish - c.meet;
export const studyTotal = (c: StudyClock) => studyFinish(c) + c.holdMs + c.homeMs;
/** The study's clock, `real` milliseconds after the swipe. */
export function studyTime(c: StudyClock, real: number) {
  if (real <= c.contactMs) {
    const left = c.contactMs - Math.max(0, real);
    return c.meet - left - (c.meet - c.swipe - c.contactMs) * (left / c.contactMs) ** 2;
  }
  const finish = studyFinish(c), down = finish + c.holdMs;
  if (real <= finish) return c.meet + real - c.contactMs;
  return real <= down ? MathUtils.mapLinear(real, finish, down, c.finish, c.hold)
    : Math.min(c.home, MathUtils.mapLinear(real, down, down + c.homeMs, c.hold, c.home));
}
/** When a moment of the study's clock comes after the swipe, to the millisecond. */
export const studyMoment = (c: StudyClock, ms: number) => { let real = 0; while (real < studyTotal(c) && studyTime(c, real) < ms - 1e-9) real++; return real; };
