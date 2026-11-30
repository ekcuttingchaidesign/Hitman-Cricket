/**
 * The portal build's whole first-innings tutorial (`src/game/portal.ts`): no
 * cards and nothing to press, only a thumb drawn swiping up from the bat
 * towards the bowler, twice, with SWIPE TO HIT over it, while the bowler waits
 * at his mark. It takes no touch, so a swipe goes straight through it to the
 * game, and the first one puts it away. Under reduced motion the thumb stands
 * at the top of its swipe with the streak drawn behind it.
 */
export interface SwipeHint {
  /** Fades it out and takes it off the page; safe to call twice. */
  close(): void;
}

/**
 * Puts the hint up over `host`, its swipe starting at `at` (in the host's
 * pixels: the game starts it just under the batter's boots) and running up.
 */
export function swipeHint(host: HTMLElement, at: { x: number; y: number }): SwipeHint {
  const hint = document.createElement('div');
  hint.className = 'swipe-hint';
  hint.setAttribute('aria-hidden', 'true');
  hint.style.setProperty('--x', `${Math.round(at.x)}px`);
  hint.style.setProperty('--y', `${Math.round(at.y)}px`);
  hint.innerHTML = '<span class="sh-trail"></span><span class="sh-thumb"></span><span class="sh-word">SWIPE TO HIT</span>';
  host.appendChild(hint);
  // A frame later, so it fades in rather than appearing.
  requestAnimationFrame(() => hint.classList.add('is-on'));
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    host.removeEventListener('pointerdown', close, true);
    hint.classList.remove('is-on');
    window.setTimeout(() => hint.remove(), 300);
  };
  // The player's first touch is them having got it.
  host.addEventListener('pointerdown', close, true);
  return { close };
}
