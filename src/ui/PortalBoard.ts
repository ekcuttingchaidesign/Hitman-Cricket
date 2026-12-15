import { escape } from './Leaderboard';
import { cta, icon } from './Kit';
import { PM_MODES } from './PortalModes';

/**
 * The portal's boards (Figma page "Playgama build", APPROVED, section
 * "Leaderboard · S3 logo carousel"): the site's leaderboard drawn for the
 * portal. The picked board's logo stands in the middle with a light of its
 * colour behind it and a bar under it, the other two dimmed either side; a
 * tap on one, a drag across the screen (the board following the finger), the
 * arrow keys or 1 to 3 bring another to the middle. Behind it all is the
 * mode's own art, blurred, and its glow. The top three stand on a podium
 * under spotlights, the rest in a sheet, and a dock says where the player is
 * with the mode's PLAY.
 *
 * Upright the whole of it scrolls, and once the podium has gone up the logos
 * move into the top bar and the podium folds to three chips under it. Wide
 * (`land`), it is the desktop mode screen's layout: a stage on the left with
 * the carousel, the podium and a strip along its foot with where the player
 * is and PLAY, the list where My progress stands.
 *
 * One rule from the phone's dock holds in both: while the player's own row is
 * in sight in the list, the line saying where they are steps aside (upright)
 * or keeps only the week's reset (wide).
 */
export type BoardKey = 'CLASSIC' | 'SUPER10' | 'MARATHON';
export type Period = 'weekly' | 'permanent';

export interface BoardScreenRow { rank: number; name: string; photo: string; score: number; you: boolean }
export interface BoardScreenView {
  mode: BoardKey;
  /** The boards there are, in the owner's order. */
  modes: readonly BoardKey[];
  tab: Period;
  /** Null while the platform is asked, or when it did not answer (`failed`). */
  rows: readonly BoardScreenRow[] | null;
  /** The platform was asked and gave no rows: the board says so, with RETRY, where it would wait on them for good. */
  failed?: boolean;
  /** RETRY pressed: the board is being asked again, the key turned to TRYING. */
  trying?: boolean;
  /** Where the player stands: a place (or none) with a line and its detail. */
  you: { rank: number | null; line: string; detail: string; score: number | null; name: string; photo: string };
  /** "resets in 6 days", for the wide strip when the player's row is in sight. */
  reset: string;
}
export interface BoardScreenHooks {
  /** Another board or period, or the same one asked again (`retry`, RETRY or R on a board that did not load). */
  pick(pick: { mode?: BoardKey; tab?: Period; retry?: boolean }): void;
  close(): void;
  /** Presses the game's key for a mode. */
  play(go: string): void;
  sound(): void;
}

/** Each board's name, colour (r,g,b) and PLAY. */
const LOOK: Record<BoardKey, { name: string; rgb: string; play: string }> = {
  CLASSIC: { name: 'Blast', rgb: '63,136,242', play: 'PLAY THE BLAST' },
  SUPER10: { name: 'Super10', rgb: '140,98,244', play: 'PLAY SUPER10' },
  MARATHON: { name: 'Marathon', rgb: '36,186,128', play: 'PLAY THE MARATHON' },
};

/** A guest's face: the first letter of their name on a colour the name picks, the same every time. */
const FACES = ['#334f7a', '#66408c', '#206e70', '#964e34', '#5c6c38', '#464896', '#8c3c58', '#3c6250'];
export function faceOf(name: string, photo: string, extra = ''): string {
  if (photo) return `<span class="pb-face${extra}"><img src="${escape(photo)}" alt="" referrerpolicy="no-referrer" decoding="async"></span>`;
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return `<span class="pb-face${extra}" style="background:${FACES[hash % FACES.length]}">${escape((name.trim()[0] ?? '?').toUpperCase())}</span>`;
}

const CROWN = '<svg class="pb-crown" viewBox="0 0 28 14" aria-hidden="true"><path d="M1 13 3 2l6 6 5-7 5 7 6-6 2 11z" fill="#ffc83d" stroke="#1b1206" stroke-width="1.4" stroke-linejoin="round"/></svg>';
const OFFLINE = '<svg class="pb-down-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 2l20 20M5.8 5.8A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.3-.2M21.5 15.5A4.5 4.5 0 0 0 17.5 10h-1.8A7 7 0 0 0 10 5.07" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const RETRY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const SPIN = '<svg class="pb-spin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-opacity=".2" stroke-width="2.4"/><path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
/** The board that did not load (Figma "Playgama build", APPROVED, "Leaderboard · Board not loading · Retry"): what happened, and RETRY, which turns to TRYING while it asks. */
export function downMarkup(trying: boolean): string {
  const key = trying
    ? `<button type="button" id="pb-retry" class="pb-retry is-trying" disabled>${SPIN}<span>TRYING</span></button>`
    : `<button type="button" id="pb-retry" class="pb-retry">${RETRY}<span>RETRY</span><kbd class="pb-retry-kbd">R</kbd></button>`;
  return `<li class="pb-empty pb-down">${OFFLINE}<b>The board is not loading</b><span>Check your connection and try again.</span>${key}</li>`;
}
const BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ARROW = (dir: 'L' | 'R') => `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="${dir === 'L' ? 'M8 2 3 6l5 4' : 'M4 2l5 4-5 4'}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/** Where a logo stands in each slot, in design pixels from the carousel's middle: upright, then wide. */
const SLOTS = {
  tall: { side: 141, y: 0, small: 76 / 150 },
  wide: { side: 160, y: 6, small: 76 / 150 },
};

export class PortalBoardScreen {
  readonly root: HTMLElement;
  private view: BoardScreenView | null = null;
  private body: HTMLElement;
  private logos: HTMLElement[] = [];
  private drag: { x: number; y: number; on: boolean; pull: number } | null = null;
  /** A drag just ended: the click it makes is let go. */
  private dragged = false;
  private watchQueued = false;

  constructor(host: HTMLElement, private hooks: BoardScreenHooks, private modes: readonly BoardKey[]) {
    const root = document.createElement('div');
    root.id = 'pb'; root.className = 'pb hidden';
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'pb-title');
    const period = (wide: boolean) => `<div class="pb-period${wide ? ' is-wide' : ''}" role="tablist" aria-label="Period">`
      + '<button type="button" role="tab" data-tab="weekly">This week</button><button type="button" role="tab" data-tab="permanent">All time</button></div>';
    root.innerHTML = `<div class="pb-bgs">${modes.map(mode => `<div class="pb-bg" data-mode="${mode}" style="--c:${LOOK[mode].rgb}"><img src="${PM_MODES[mode].art}" alt="" decoding="async"><i class="pb-fade"></i><i class="pb-glow"></i></div>`).join('')}</div>`
      + '<div class="pb-frame">'
      + '<div class="pb-body"><section class="pb-stage">'
      + `<div class="pb-car" role="tablist" aria-label="Board"><i class="pb-halo"></i>`
      + modes.map(mode => `<button type="button" role="tab" class="pb-logo" data-mode="${mode}" aria-label="${LOOK[mode].name} board"><img src="${PM_MODES[mode].mark}" alt="" decoding="async" draggable="false"></button>`).join('')
      + `<i class="pb-bar"></i><b class="pb-kbd is-l">${ARROW('L')}</b><b class="pb-kbd is-r">${ARROW('R')}</b></div>`
      + period(false)
      + '<div class="pb-podium"></div>'
      + `<div class="pb-strip"><div class="pb-strip-you"></div>${cta({ kind: 'primary', label: 'PLAY', id: 'pb-play-wide' })}</div>`
      + '</section><div class="pb-sheet"><ol class="pb-list"></ol><p class="pb-foot"></p></div></div>'
      + '<div class="pb-head"><div class="pb-top">'
      + `<button type="button" id="pb-close" class="pb-key" aria-label="Back">${BACK}</button><h3 id="pb-title">LEADERBOARD</h3>`
      + `<div class="pb-mini" aria-hidden="true">${modes.map(mode => `<img data-mode="${mode}" src="${PM_MODES[mode].mark}" alt="">`).join('')}<i class="pb-mini-bar"></i></div>`
      + `${period(true)}<button type="button" id="pb-sound" class="pb-key" aria-label="Sound">${icon('volume')}</button></div>`
      + '<div class="pb-chips" aria-hidden="true"></div></div>'
      + `<div class="pb-dock"><div class="pb-you"></div>${cta({ kind: 'primary', label: 'PLAY', id: 'pb-play' })}</div>`
      + '</div>';
    host.appendChild(root);
    this.root = root;
    this.body = root.querySelector('.pb-body')!;
    this.logos = [...root.querySelectorAll<HTMLElement>('.pb-logo')];

    root.addEventListener('click', event => {
      if (this.dragged) return;
      const at = event.target as Element;
      const logo = at.closest<HTMLElement>('.pb-logo');
      if (logo) { this.go(logo.dataset.mode as BoardKey); return; }
      const tab = at.closest<HTMLElement>('[data-tab]')?.dataset.tab as Period | undefined;
      if (tab && this.view && tab !== this.view.tab) { this.hooks.pick({ mode: this.view.mode, tab }); return; }
      if (at.closest('#pb-play, #pb-play-wide') && this.view) { this.hooks.play(PM_MODES[this.view.mode].go); return; }
      if (at.closest('#pb-retry')) { this.retry(); return; }
      if (at.closest('#pb-close')) { this.hooks.close(); return; }
      if (at.closest('#pb-sound')) this.hooks.sound();
    });
    this.body.addEventListener('scroll', () => this.watch(), { passive: true });
    root.querySelector('.pb-list')!.addEventListener('scroll', () => this.watch(), { passive: true });
    // A drag across the board brings the next one in, following the finger (upright only: wide, the keys and a click do).
    this.body.addEventListener('pointerdown', event => {
      if (this.wide || event.button > 0) return;
      this.drag = { x: event.clientX, y: event.clientY, on: false, pull: 0 };
    });
    window.addEventListener('pointermove', event => this.dragMove(event), { passive: true });
    window.addEventListener('pointerup', () => this.dragEnd());
    window.addEventListener('pointercancel', () => this.dragEnd(true));
    new ResizeObserver(() => { if (this.open) { this.place(); this.watch(); } }).observe(root);
  }

  get open() { return !this.root.classList.contains('hidden'); }
  private get wide() { return document.body.classList.contains('land'); }
  /** Whether the screen is on this board and period still: an answer for another is let go. */
  shows(mode: string, tab: Period) { return this.view?.mode === mode && this.view.tab === tab; }

  hide() { this.root.classList.add('hidden'); this.view = null; }

  show(view: BoardScreenView, sound: string) {
    const was = this.view, opening = !this.open;
    this.view = view;
    const root = this.root, look = LOOK[view.mode];
    root.classList.remove('hidden');
    root.style.setProperty('--c', look.rgb);
    root.dataset.mode = view.mode;
    (root.querySelector('#pb-sound') as HTMLElement).innerHTML = sound;
    root.querySelectorAll<HTMLElement>('.pb-bg').forEach(bg => { bg.classList.toggle('is-on', bg.dataset.mode === view.mode); bg.style.opacity = ''; bg.style.transform = ''; });
    root.querySelectorAll<HTMLElement>('.pb-mini img').forEach(img => img.dataset.slot = String(this.slotOf(img.dataset.mode as BoardKey, view.mode)));
    root.querySelectorAll<HTMLElement>('[data-tab]').forEach(tab => { const on = tab.dataset.tab === view.tab; tab.classList.toggle('is-on', on); tab.setAttribute('aria-selected', String(on)); });
    this.logos.forEach(logo => { const on = logo.dataset.mode === view.mode; logo.setAttribute('aria-selected', String(on)); logo.tabIndex = on ? 0 : -1; });
    this.label(look.play);
    this.place(was && was.mode !== view.mode ? was.mode : undefined);
    if (!was || was.mode !== view.mode) { const bar = root.querySelector<HTMLElement>('.pb-bar')!; bar.classList.remove('is-in'); requestAnimationFrame(() => bar.classList.add('is-in')); }
    this.draw(view);
    if (opening || (was && (was.mode !== view.mode || was.tab !== view.tab))) {
      this.body.scrollTop = 0;
      root.querySelector('.pb-list')!.scrollTop = 0;
    }
    this.body.style.transform = ''; this.body.style.opacity = '';
    this.watch();
  }

  /** The PLAY keys say the board's mode. */
  private label(text: string) {
    this.root.querySelectorAll<HTMLElement>('#pb-play, #pb-play-wide').forEach(key => {
      const label = key.querySelector<HTMLElement>('.k-cta-face > span');
      if (label) label.textContent = text;
      key.setAttribute('aria-label', text);
    });
  }

  /** The podium, the rows, the chips and the line saying where the player stands. */
  private draw(view: BoardScreenView) {
    const root = this.root, look = LOOK[view.mode];
    const rows = view.rows ? [...view.rows].sort((a, b) => a.rank - b.rank) : null;
    const top = rows?.slice(0, 3) ?? [];
    const step = (row: BoardScreenRow | undefined, place: 1 | 2 | 3) => row
      ? `<div class="pb-step is-${place}${row.you ? ' is-you' : ''}"><i class="pb-spot"></i>${place === 1 ? CROWN : ''}${faceOf(row.name, row.photo, ' is-big')}`
        + `<b class="pb-step-name">${escape(row.name)}</b><b class="pb-step-score">${row.score}</b><i class="pb-place">${place}</i></div>`
      : `<div class="pb-step is-${place} is-none"><i class="pb-spot"></i><span class="pb-face is-big"></span><i class="pb-place">${place}</i></div>`;
    root.querySelector('.pb-podium')!.innerHTML = rows === null ? `${step(undefined, 2)}${step(undefined, 1)}${step(undefined, 3)}`
      : `${step(top[1], 2)}${step(top[0], 1)}${step(top[2], 3)}`;
    const down = rows === null && (!!view.failed || !!view.trying);
    root.querySelector('.pb-podium')!.classList.toggle('is-loading', rows === null && !down);
    root.querySelector('.pb-podium')!.classList.toggle('is-down', down);
    root.classList.toggle('is-down', down);
    root.querySelector('.pb-chips')!.innerHTML = top.map((row, at) => `<span class="pb-chip is-${at + 1}">${faceOf(row.name, row.photo)}<span><i>${at + 1}&nbsp; ${escape(row.name)}</i><b>${row.score}</b></span></span>`).join('');
    const list = root.querySelector('.pb-list')!;
    list.innerHTML = rows === null ? (down ? downMarkup(!!view.trying) : '<li class="pb-empty">Loading the board…</li>')
      : rows.length === 0 ? `<li class="pb-empty">Nobody is on it yet.<br>Bat ${view.mode === 'SUPER10' ? 'a Super10' : view.mode === 'MARATHON' ? 'a Marathon' : 'a Blast'} and be the first.</li>`
      : rows.slice(3).map(row => `<li class="pb-row${row.you ? ' is-you' : ''}"><b class="pb-rank">${row.rank}</b>${faceOf(row.name, row.photo)}<span class="pb-name">${escape(row.name)}</span><b class="pb-score">${row.score}</b></li>`).join('');
    const you = view.you;
    const line = `${faceOf(you.name, you.photo)}<span class="pb-you-text"><b>${escape(you.line)}</b><i>${escape(you.detail)}</i></span><b class="pb-you-score">${you.score ?? '—'}</b>`;
    const dock = root.querySelector<HTMLElement>('.pb-you')!;
    dock.innerHTML = line; dock.classList.toggle('is-off', you.rank === null);
    const strip = root.querySelector<HTMLElement>('.pb-strip-you')!;
    strip.innerHTML = `<b>${escape(you.line)}</b><i>${escape(you.detail)}</i>`;
    strip.dataset.reset = view.tab === 'weekly' ? `This week · ${view.reset}` : `All time · the ${look.name} board`;
    root.querySelector('.pb-foot')!.textContent = view.tab === 'weekly' ? `This week · ${view.reset}` : `All time · the ${look.name} board`;
  }

  /** Where each logo stands, with the board before last's wrapping round if the move takes it from one side to the other. */
  private place(from?: BoardKey) {
    if (!this.view) return;
    const to = this.view.mode;
    for (const logo of this.logos) {
      const mode = logo.dataset.mode as BoardKey;
      const now = this.slotOf(mode, to);
      if (from) {
        const was = this.slotOf(mode, from);
        if (Math.abs(now - was) === 2) {
          // The copy leaves off the side it stood on, from wherever it stands now; the logo comes in from the other.
          const ghost = logo.cloneNode(true) as HTMLElement;
          ghost.classList.add('is-ghost'); ghost.removeAttribute('data-mode');
          logo.parentElement!.appendChild(ghost);
          requestAnimationFrame(() => requestAnimationFrame(() => this.put(ghost, was * 2)));
          setTimeout(() => ghost.remove(), 480);
          logo.classList.add('is-jump'); this.put(logo, now * 2);
          void logo.offsetWidth;
          logo.classList.remove('is-jump');
        }
      }
      this.put(logo, now);
    }
  }
  /** -1, 0 or 1: left of the picked board, the picked, right of it. */
  private slotOf(mode: BoardKey, picked: BoardKey) {
    const n = this.modes.length, at = this.modes.indexOf(mode), on = this.modes.indexOf(picked);
    if (n < 3) return at - on;
    return ((at - on + n + 1) % n) - 1;
  }
  private slot(slot: number) {
    const s = this.wide ? SLOTS.wide : SLOTS.tall;
    const away = Math.abs(slot);
    return { x: slot * s.side * (away > 1 ? 1.15 : 1), y: away ? s.y : 0, scale: away === 0 ? 1 : away === 1 ? s.small : .4, opacity: away === 0 ? 1 : away === 1 ? .45 : 0 };
  }
  private put(logo: HTMLElement, slot: number, toward?: number, f = 0) {
    const a = this.slot(slot), b = toward === undefined ? a : this.slot(toward);
    const mix = (p: number, q: number) => p + (q - p) * f;
    logo.style.transform = `translate(calc(-50% + var(--u) * ${mix(a.x, b.x).toFixed(1)}), calc(var(--u) * ${mix(a.y, b.y).toFixed(1)})) scale(${mix(a.scale, b.scale).toFixed(3)})`;
    logo.style.opacity = mix(a.opacity, b.opacity).toFixed(3);
    logo.style.zIndex = String(slot === 0 && f < .5 ? 2 : 1);
  }

  /** The board one along, or a board by name. */
  go(to: BoardKey | 1 | -1) {
    if (!this.view) return;
    const at = this.modes.indexOf(this.view.mode), n = this.modes.length;
    const mode = typeof to === 'number' ? this.modes[(at + to + n) % n] : to;
    if (mode !== this.view.mode) this.hooks.pick({ mode, tab: this.view.tab });
  }

  /** The keys the screen answers while it is up: the arrows and 1 to 3 pick, Enter plays. */
  /** Asks the platform for this board again. */
  private retry() {
    const view = this.view;
    if (view?.failed && !view.trying) this.hooks.pick({ mode: view.mode, tab: view.tab, retry: true });
  }

  key(key: string): boolean {
    if (!this.view) return false;
    if (key === 'ARROWLEFT' || key === 'ARROWRIGHT') { this.go(key === 'ARROWRIGHT' ? 1 : -1); return true; }
    const n = Number(key);
    if (n >= 1 && n <= this.modes.length) { this.go(this.modes[n - 1]); return true; }
    if (key === 'ENTER') { this.hooks.play(PM_MODES[this.view.mode].go); return true; }
    if (key === 'R' && this.view.failed && !this.view.trying) { this.retry(); return true; }
    if (key === 'BACKSPACE') { this.hooks.close(); return true; }
    return false;
  }

  private dragMove(event: PointerEvent) {
    const drag = this.drag;
    if (!drag || !this.view) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!drag.on) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { this.drag = null; return; }
      if (Math.abs(dx) < 10) return;
      drag.on = true; this.root.classList.add('is-dragging');
    }
    const width = this.root.getBoundingClientRect().width || 1;
    drag.pull = Math.max(-1, Math.min(1, dx / (width * .6)));
    const dir = drag.pull < 0 ? 1 : -1, f = Math.abs(drag.pull);
    const at = this.modes.indexOf(this.view.mode), n = this.modes.length;
    const next = this.modes[(at + dir + n) % n];
    for (const logo of this.logos) {
      const slot = this.slotOf(logo.dataset.mode as BoardKey, this.view.mode);
      this.put(logo, slot, slot - dir, f);
    }
    this.root.querySelectorAll<HTMLElement>('.pb-bg').forEach(bg => {
      bg.style.opacity = String(bg.dataset.mode === this.view!.mode ? 1 - f : bg.dataset.mode === next ? f : 0);
    });
    this.body.style.transform = `translateX(${(drag.pull * 28).toFixed(1)}px)`;
    this.body.style.opacity = String(1 - f * .45);
  }
  private dragEnd(cancelled = false) {
    const drag = this.drag;
    this.drag = null;
    if (!drag?.on || !this.view) return;
    this.dragged = true;
    setTimeout(() => { this.dragged = false; }, 0);
    this.root.classList.remove('is-dragging');
    this.body.style.transform = ''; this.body.style.opacity = '';
    if (!cancelled && Math.abs(drag.pull) > .22) { this.go(drag.pull < 0 ? 1 : -1); return; }
    this.root.querySelectorAll<HTMLElement>('.pb-bg').forEach(bg => { bg.style.opacity = ''; });
    this.place();
  }

  /** Scrolled past the podium (upright), and whether the player's own row is in sight. */
  private watch() {
    if (this.watchQueued) return;
    this.watchQueued = true;
    requestAnimationFrame(() => {
      this.watchQueued = false;
      if (!this.open) return;
      const root = this.root, wide = this.wide;
      const stage = root.querySelector<HTMLElement>('.pb-stage')!;
      const scrolled = !wide && this.body.scrollTop > stage.offsetHeight - 70 * this.unit;
      root.classList.toggle('is-scrolled', scrolled);
      const row = root.querySelector<HTMLElement>('.pb-row.is-you, .pb-step.is-you');
      let seen = false;
      if (row) {
        const at = row.getBoundingClientRect();
        const box = (wide ? root.querySelector<HTMLElement>('.pb-list')! : this.body).getBoundingClientRect();
        const head = wide ? box.top : root.querySelector<HTMLElement>(scrolled ? '.pb-chips' : '.pb-top')!.getBoundingClientRect().bottom;
        const foot = wide ? box.bottom : root.querySelector<HTMLElement>('.pb-dock')!.getBoundingClientRect().top + 40 * this.unit;
        seen = at.top >= head - 4 && at.bottom <= foot + 4;
      }
      root.classList.toggle('sees-you', seen);
    });
  }
  /** One design pixel on screen: the phone is drawn 402 wide, the wide layout 540 high. */
  private get unit() {
    const box = this.root.getBoundingClientRect();
    return (this.wide ? box.height / 540 : box.width / 402) || 1;
  }
}
