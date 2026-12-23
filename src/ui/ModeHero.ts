/**
 * The head of Choose a mode (Figma 1702:15180): one mode at a time across the
 * top of the screen, each with its own PLAY, and the five tiles under it.
 *
 * The heroes are one strip a finger swipes, a screen to a mode (CSS scroll
 * snap), so the picture follows the thumb; a tile goes straight to its mode,
 * past none of the ones between. The tile lit is whichever hero most of the
 * screen is on. PLAY is each hero's own key and keeps the id the game listens
 * on, so choosing a mode and walking out in it are never the same tap.
 */

export type HeroMode = 'CLASSIC' | 'SUPER10' | 'MARATHON' | 'KNOCKOUT' | 'SURVIVE';

export class ModeHero {
  private readonly rail: HTMLElement;
  private readonly tiles: HTMLElement[];
  private frame = 0;

  /** `picked` is told of a tile tapped, never of a swipe. */
  constructor(screen: HTMLElement, private readonly picked: (mode: HeroMode) => void) {
    this.rail = screen.querySelector<HTMLElement>('#modes-rail')!;
    this.tiles = [...screen.querySelectorAll<HTMLElement>('.mt-tile')];
    this.rail.addEventListener('scroll', () => { this.frame ||= requestAnimationFrame(() => { this.frame = 0; this.light(); }); }, { passive: true });
    for (const tile of this.tiles) {
      tile.addEventListener('click', () => {
        const mode = tile.dataset.mode as HeroMode;
        if (mode === this.at) return;
        this.go(mode, true);
        this.picked(mode);
      });
    }
  }

  /** The heroes on offer, in order. */
  private heroes() { return [...this.rail.querySelectorAll<HTMLElement>('.mh:not(.hidden)')]; }

  /** The mode in front. */
  get at(): HeroMode | null {
    const wide = this.rail.clientWidth || 1;
    return (this.heroes()[Math.round(this.rail.scrollLeft / wide)]?.dataset.mode as HeroMode | undefined) ?? null;
  }

  /** A mode off the screen where it cannot be played: its hero and its tile together. */
  offer(mode: HeroMode, on: boolean) {
    this.rail.querySelector(`.mh[data-mode="${mode}"]`)?.classList.toggle('hidden', !on);
    this.tiles.find(tile => tile.dataset.mode === mode)?.classList.toggle('hidden', !on);
  }

  /** `mode` brought to the front, or the first on offer; `arrive` plays its entrance. */
  go(mode: HeroMode, arrive = false) {
    const heroes = this.heroes();
    const hero = heroes.find(one => one.dataset.mode === mode) ?? heroes[0];
    if (!hero) return;
    this.rail.scrollTo({ left: hero.offsetLeft, behavior: 'instant' });
    hero.classList.toggle('is-arriving', arrive);
    this.light();
  }

  /** The next mode along, or the one before, as a swipe would bring it. */
  step(by: 1 | -1) {
    const heroes = this.heroes(), now = heroes.findIndex(one => one.dataset.mode === this.at);
    const next = heroes[now + by];
    if (next) this.rail.scrollTo({ left: next.offsetLeft, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  private light() {
    const at = this.at;
    for (const tile of this.tiles) {
      const on = tile.dataset.mode === at;
      tile.classList.toggle('is-on', on);
      tile.setAttribute('aria-pressed', String(on));
    }
    // Off a hero out of sight, so its entrance plays again when it is next gone to.
    for (const hero of this.heroes()) if (hero.dataset.mode !== at) hero.classList.remove('is-arriving');
  }
}
