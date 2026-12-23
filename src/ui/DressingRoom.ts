import { cta, icon, iconButton } from './Kit';
import { escape } from './Leaderboard';
import {
  ALL_BATS, ALL_OUTFITS, BATS, OUTFITS, batOwned, batSteps, done, isSuper10Kit, kitSteps, nextUp, outfitOwned, ready, shareOf, super10Owned,
  type BatId, type BatSkin, type DressingRecord, type KitId, type Outfit, type OutfitId, type Step, type StepMode,
} from '../game/dressing';
import type { DressingStage, StageKit } from '../scene/DressingStage';
import { GLOVES, gloveOf, type GloveDesign, type GuardId } from '../entities/gloves';
import { SUPER10_KITS, type Super10Kit, type Super10KitId } from '../game/super10-kits';
import { NO_WEEKS, REWARDS, daysToNext, nextWeekly, rewardLent, rewardOf, rewardsBy } from '../game/week-rewards';
import { crownIcon, lockerMarkup, plateMarkup, rewardPicture, stumpsMarkup } from './WeeklyLocker';

/**
 * The Dressing Room: the batter on his pedestal, the shelf of kits or bats
 * a rail down the right of him, and at the foot what the one picked takes,
 * or what earned it. The rail stands beside him rather than under him so the
 * pedestal has the height of the screen down to the foot.
 *
 * Picking anything puts it on him at once, earned or not, so a locked kit
 * is tried on rather than read about. Only an earned one can be worn out to
 * bat; a locked one's key plays the game its next line is won in. The guard
 * — the gloves and the pads in one colourway — is a third shelf with nothing
 * to earn: every one is free to wear.
 *
 * Where Super10 is played, its six teams' kits stand at the foot of the kit
 * shelf, each tagged S10: earned off the Super10 career alone and worn in
 * Super10 alone, so wearing one there changes nothing about the kit he wears
 * in the other modes.
 *
 * The Weekly Slogger's rewards (`week-rewards.ts`) have a tab of their own,
 * WEEKLY: a rail of the ones won the way the one picked is, and behind the
 * grid key over it the Weekly Locker, all of them on one page. One that is
 * theirs stands on the kit or the bat shelf as well, ahead of what is locked.
 */
export type Shelf = 'kit' | 'bat' | 'guard';
export type Tab = Shelf | 'weekly';

export interface DressingView {
  shelf: Tab;
  /** What is picked on each shelf: on show, not necessarily worn. */
  kit: KitId; bat: BatId; guard: GuardId;
  /** What the batter goes out in. */
  wearing: OutfitId; holding: BatId; wearingGuard: GuardId;
  /** The Super10 kit picked for Super10, if one is: with none, a Super10 innings draws one of those earned. */
  wearingSuper10: Super10KitId | null;
  /** Whether Super10's kits are on the kit shelf: only where Super10 is played. */
  super10: boolean;
  /** Whether the WEEKLY tab is there: only where there is a week to bat in. */
  weekly?: boolean;
  /** The reward picked on it, the next one the weeks bring until one is; and whether the Weekly Locker is open. */
  reward?: string; grid?: boolean;
  record: DressingRecord;
  /** The shelf's small pictures, `kit:home` to `bat:hitman`, once they are drawn. */
  pictures: Record<string, string>;
}

/** The key for a locked item: the game its first open line is played in. */
export const PLAY: Record<StepMode, string> = { blast: 'PLAY THE BLAST', survival: 'PLAY TEST SURVIVAL', marathon: 'PLAY TEST MARATHON', super10: 'PLAY SUPER10', rivals: 'START A RIVAL MATCH' };

const fmt = (n: number) => Math.floor(n).toLocaleString('en-IN');
const TICK = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="8" fill="currentColor"/><path d="M4.6 8.3l2.2 2.2 4.6-4.8" fill="none" stroke="#0B0F14" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const OPEN = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.6" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
const LOCK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 7V5.5a3 3 0 0 1 6 0V7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><rect x="3.5" y="7" width="9" height="6.5" rx="1.6" fill="currentColor"/></svg>';

/** The kit shelf: the room's own, then Super10's where it is played. */
const kitsOf = (super10: boolean): readonly StageKit[] => super10 ? [...OUTFITS, ...SUPER10_KITS] : OUTFITS;
const kitOf = (id: string): StageKit => (isSuper10Kit(id) ? SUPER10_KITS : ALL_OUTFITS).find(one => one.id === id) ?? OUTFITS[0];
const stepsOf = (shelf: Shelf, id: string, record: DressingRecord) =>
  shelf === 'kit' ? kitSteps(id as KitId, record) : shelf === 'bat' ? batSteps(id as BatId, record) : null;
const itemOf = (shelf: Shelf, id: string): Outfit | Super10Kit | BatSkin | GloveDesign =>
  shelf === 'guard' ? gloveOf(id) : shelf === 'kit' ? kitOf(id) : ALL_BATS.find(one => one.id === id)!;
const ownedOn = (shelf: Shelf, id: string, record: DressingRecord) =>
  shelf === 'guard' || (shelf === 'bat' ? batOwned(id as BatId, record) : isSuper10Kit(id) ? super10Owned(id, record) : outfitOwned(id as OutfitId, record));
/** A shelf's ids: the weekly rewards that are theirs, and have had their moment, stand ahead of the first one locked. */
function idsOf(shelf: Shelf, view: DressingView): readonly string[] {
  if (shelf === 'guard') return GLOVES.map(g => g.id);
  const ids: string[] = shelf === 'kit' ? kitsOf(view.super10).map(o => o.id) : BATS.map(b => b.id);
  const won = REWARDS.filter(one => one.shelf === shelf && ownedOn(shelf, one.id, view.record) && !ready(shelf, one.id, view.record)).map(one => one.id);
  const locked = ids.findIndex(id => !ownedOn(shelf, id, view.record) && !ready(shelf, id, view.record));
  ids.splice(locked < 0 ? ids.length : locked, 0, ...won);
  return ids;
}
/** The reward picked on the WEEKLY tab: the next the weeks bring until one is. */
const rewardOn = (view: DressingView) => {
  const counts = view.record.weekly ?? NO_WEEKS;
  // The reigning Slogger's six are up till Monday, so the tab opens on them: the next one to keep.
  const lent = counts.champion ? rewardsBy('crowns')[Math.min(counts.crowns, 5)] : null;
  return rewardOf(view.reward ?? '') ?? lent ?? nextWeekly(counts) ?? REWARDS[0];
};
/** The shelf the one on show belongs to, whichever tab it is on. */
const shelfOf = (view: DressingView): Shelf => view.shelf === 'weekly' ? rewardOn(view).shelf : view.shelf;
const pickedOn = (view: DressingView): string => view.shelf === 'weekly' ? rewardOn(view).id : view.shelf === 'kit' ? view.kit : view.shelf === 'bat' ? view.bat : view.guard;
/** What the rail holds. */
const railOf = (view: DressingView): readonly string[] => view.shelf === 'weekly' ? rewardsBy(rewardOn(view).by).map(one => one.id) : idsOf(view.shelf, view);
/** What is worn in the place the one picked would be: a Super10 kit stands against the Super10 pick, not the kit worn everywhere else. */
const wornFor = (view: DressingView, id: string) => {
  const shelf = view.shelf === 'weekly' ? rewardOf(id)!.shelf : view.shelf;
  return shelf === 'kit' ? (isSuper10Kit(id) ? view.wearingSuper10 : view.wearing) : shelf === 'bat' ? view.holding : view.wearingGuard;
};
const wornOn = (view: DressingView) => wornFor(view, pickedOn(view));
/** The tag on a Super10 kit's tile, and the line over its foot. */
const S10_TAG = '<span class="dr-s10" aria-hidden="true">S10</span>';
const ONLY_IN_SUPER10 = '<span class="dr-only">Only in Super10</span>';
/** A kit on the shelf for a while only (the Diwali kit): its tag, and its line over the foot. */
const limitedOf = (shelf: Shelf, id: string) =>
  shelf === 'kit' && !isSuper10Kit(id) ? (kitOf(id) as Outfit).limited ?? null : shelf === 'bat' ? BATS.find(b => b.id === id)?.limited ?? null : null;
/** An item's small picture: a weekly reward's off its own sheet, the rest as the stage drew them. */
const pictureOf = (view: DressingView, shelf: Shelf, id: string) =>
  rewardOf(id) ? rewardPicture(id) : view.pictures[`${shelf}:${id}`] ? `<img src="${view.pictures[`${shelf}:${id}`]}" alt="">` : '<i class="dr-item-blank"></i>';
/** Something waits in the room only on the kit and bat shelves; nothing on the guard's is earned. */
const waits = (shelf: Shelf, id: string, record: DressingRecord) => shelf !== 'guard' && ready(shelf, id, record);
const WEAR: Record<Shelf, [string, string]> = { kit: ['WEAR IT', 'WEARING'], bat: ['EQUIP IT', 'IN HAND'], guard: ['WEAR IT', 'WEARING'] };
const WEAR_SUPER10: [string, string] = ['WEAR IN SUPER10', 'WEARING IN SUPER10'];
const wearOf = (shelf: Shelf, id: string) => shelf === 'kit' && isSuper10Kit(id) ? WEAR_SUPER10 : WEAR[shelf];

/** The screen's frame, drawn once; its parts are filled by `DressingRoom.draw`. */
export function dressingMarkup(weekly = false): string {
  return `<div class="dr-screen" id="dressing-screen">
    <div class="dr-top">
      ${iconButton({ icon: 'arrow-left', label: 'Back', id: 'dressing-back' })}
      <div class="dr-tabs${weekly ? ' has-weekly' : ''}" role="group" aria-label="Kits, bats or guards${weekly ? ', or the weekly rewards' : ''}">
        <button type="button" id="dressing-tab-kit" aria-pressed="true">KIT</button><button type="button" id="dressing-tab-bat" aria-pressed="false">BAT</button><button type="button" id="dressing-tab-guard" aria-pressed="false">GUARD</button>${weekly ? `<button type="button" id="dressing-tab-weekly" class="is-weekly" aria-pressed="false">${crownIcon()}WEEKLY</button>` : ''}
      </div>
    </div>
    <h2 class="dr-name" id="dressing-name"></h2>
    <div class="wl-locker" id="dressing-locker"></div>
    <div class="dr-space" id="dressing-space"><button type="button" class="dr-grid" id="dressing-grid" aria-label="Every weekly reward">${icon('grid')}</button><div class="dr-items" id="dressing-items" role="list" aria-label="On the shelf"></div></div>
    <div class="dr-foot" id="dressing-foot"></div>
  </div>`;
}

/** The shelf: a tile a kit or bat, the picture and a lock or a tick, nothing else. */
export function shelfMarkup(view: DressingView): string {
  const picked = pickedOn(view);
  return railOf(view).map(id => {
    const reward = rewardOf(id), shelf = view.shelf === 'weekly' ? reward!.shelf : view.shelf;
    const worn = wornFor(view, id), super10 = shelf === 'kit' && isSuper10Kit(id), limited = limitedOf(shelf, id);
    const item = itemOf(shelf, id), owned = ownedOn(shelf, id, view.record), waiting = waits(shelf, id, view.record);
    // One waiting to be unlocked has a dot where the lock would be, and a light round it: tap me.
    const badge = waiting ? '<span class="dr-badge is-ready" aria-hidden="true"></span>'
      : id === worn ? `<span class="dr-badge is-on" aria-hidden="true">${TICK}</span>` : owned ? ''
      : `<span class="dr-badge is-lock" aria-hidden="true">${LOCK}</span>`;
    return `<button type="button" role="listitem" class="dr-item${id === picked ? ' is-picked' : ''}${owned ? '' : ' is-locked'}${waiting ? ' is-ready' : ''}" data-id="${id}" aria-pressed="${id === picked}" aria-label="${escape(item.name)}${super10 ? ', only in Super10' : ''}${limited ? `, ${escape(limited.line.toLowerCase())}` : ''}${waiting ? ', ready to unlock' : owned ? '' : ', locked'}${id === worn ? ', on' : ''}">`
      + `${pictureOf(view, shelf, id)}${reward ? plateMarkup(reward) : ''}${super10 ? S10_TAG : ''}${limited ? `<span class="dr-s10 dr-limited" aria-hidden="true">${escape(limited.tag)}</span>` : ''}${badge}</button>`;
  }).join('');
}

const valueOf = (step: Step) => done(step) ? 'Done' : step.best ? `Best ${fmt(step.now)}` : `${fmt(step.now)}<span>/${fmt(step.of)}</span>`;

/**
 * The foot. A locked item: TO UNLOCK, and one goal large with a bar or a
 * checklist with a tick a line, above the key to the game it is played in.
 * An earned one: what earned it, Next up (the nearest locked one on the same
 * shelf, a tap from being looked at) and the key to wear it.
 */
export function footMarkup(view: DressingView): string {
  const { record } = view, shelf = shelfOf(view);
  const id = pickedOn(view), item = itemOf(shelf, id);
  const steps = stepsOf(shelf, id, record);
  const limited = limitedOf(shelf, id);
  const reward = rewardOf(id), counts = record.weekly ?? NO_WEEKS;
  const only = reward?.by === 'crowns' && !ownedOn(shelf, id, record) ? `<span class="dr-gold">${crownIcon()}Champion</span>` : shelf === 'kit' && isSuper10Kit(id) ? ONLY_IN_SUPER10 : limited ? `<span class="dr-only dr-limited">${escape(limited.line)}</span>` : '';
  const eye = (text: string, ready = false) => `<span class="dr-eyes"><span class="dr-eye${ready ? ' dr-eye-ready' : ''}">${text}</span>${only}</span>`;
  // Waiting in the room, earned or not: nothing to play for, only its key.
  if (waits(shelf, id, record))
    return `<div class="dr-had">${eye('Ready to unlock', true)}<p>${escape(item.line)}</p></div>`
      + cta({ kind: 'primary', label: `UNLOCK ${item.name.toUpperCase()}`, id: 'dressing-key', wide: true, moving: true });
  const on = id === wornOn(view);
  const key = on
    ? `<button type="button" class="dr-worn" id="dressing-key" disabled>${wearOf(shelf, id)[1]}</button>`
    : cta({ kind: 'primary', label: wearOf(shelf, id)[0], id: 'dressing-key', wide: true });
  const list = (of: readonly Step[]) => `<ul class="dr-steps">${of.map(step => `<li class="${done(step) ? 'is-done' : ''}">${done(step) ? TICK : OPEN}<span>${escape(step.text)}</span><b>${step.of === 1 && !done(step) ? '' : valueOf(step)}</b></li>`).join('')}</ul>`;
  // The reigning Slogger's till Monday, and what would keep it.
  if (reward && rewardLent(reward, counts))
    return `<div class="dr-goal"><span class="dr-eyes"><span class="dr-eye">Champion’s week</span><span class="dr-gold">${crownIcon()}Till Monday</span></span>${list([{ text: 'Won last week', now: 1, of: 1 }, steps![steps!.length - 1]])}</div>${key}`;
  if (ownedOn(shelf, id, record)) {
    // On the WEEKLY tab what is next is what the weeks bring; on a shelf it is the nearest of everything on it.
    const coming = nextWeekly(counts), days = daysToNext(counts);
    const ids = view.shelf === 'weekly' ? (coming ? [coming.id as string] : []) : [...idsOf(shelf, view), ...(view.weekly && coming?.shelf === shelf ? [coming.id] : [])];
    // One waiting to be unlocked comes before anything still to be played for.
    const waiting = ids.find(one => waits(shelf, one, record));
    const next = waiting ?? nextUp<string>(ids.filter(one => !ownedOn(rewardOf(one)?.shelf ?? shelf, one, record)), one => stepsOf(rewardOf(one)?.shelf ?? shelf, one, record));
    let card = '';
    if (next) {
      const from = rewardOf(next)?.shelf ?? shelf, nextSteps = stepsOf(from, next, record)!, line = nextSteps.find(step => !done(step))!;
      const says = next === coming?.id && days ? `Bat ${days} more ${days === 1 ? 'day' : 'days'}` : line?.text ?? '';
      card = `<button type="button" class="dr-next${waiting ? ' is-ready' : ''}" id="dressing-next" data-id="${next}">`
        + pictureOf(view, from, next)
        + `<span class="dr-next-text"><span class="dr-eye">${waiting ? 'Ready to unlock' : 'Next up'}</span><b>${escape(itemOf(from, next).name)}</b><span class="dr-next-step">${escape(waiting ? 'Tap to take a look' : says)}</span>`
        + `${waiting ? '' : `<span class="dr-track"><i style="width:${Math.round(shareOf(nextSteps) * 100)}%"></i></span>`}</span>`
        + `<span class="dr-next-value">${waiting ? '' : valueOf(line)}</span>${icon('chevron-right')}</button>`;
    }
    return `<div class="dr-had">${eye(steps ? 'Earned' : 'Free')}<p>${escape(item.line)}</p></div>${card}${key}`;
  }
  const first = steps!.find(step => !done(step))!;
  let body: string;
  if (steps!.length === 1) {
    // One goal has the room to itself: the figure large, how many to go, a bar.
    const [one] = steps!;
    // The next the weeks bring says the days of this one still to bat, a stump each.
    const side = reward && reward === nextWeekly(counts) && daysToNext(counts) ? stumpsMarkup(counts.days) : `<em>${one.best ? 'Best so far' : `${fmt(one.of - one.now)} to go`}</em>`;
    body = `<p class="dr-one">${escape(one.text)}</p>`
      + `<div class="dr-big"><b>${fmt(one.now)}<span> / ${fmt(one.of)}</span></b>${side}</div>`
      + `<span class="dr-track is-big"><i style="width:${Math.round(Math.min(1, one.now / one.of) * 100)}%"></i></span>`;
  } else {
    body = reward ? list(steps!) : `<ul class="dr-steps">${steps!.map(step => `<li class="${done(step) ? 'is-done' : ''}">${done(step) ? TICK : OPEN}<span>${escape(step.text)}</span><b>${valueOf(step)}</b></li>`).join('')}</ul>`;
  }
  return `<div class="dr-goal">${eye('To unlock')}${body}</div>`
    + cta({ kind: 'primary', label: first.mode ? PLAY[first.mode] : 'PLAY', id: 'dressing-key', wide: true });
}

export interface DressingHandlers {
  /** The player put something on, or took it up: it is theirs and goes out to bat. */
  wear(shelf: Shelf, id: string): void;
  /** A locked item's key: go and play for it. */
  play(mode: StepMode | null): void;
  /** The key of one waiting in the room (`ready`): its unlock goes up. Never the guard: nothing on that shelf is earned. */
  claim(shelf: 'kit' | 'bat', id: string): void;
  close(): void;
}

/**
 * The screen itself, laid over the game's viewport while it is open. The stage
 * is made on opening and thrown away on closing.
 */
export class DressingRoom {
  private readonly root: HTMLElement;
  private stage: DressingStage | null = null;
  private view: DressingView;

  constructor(host: HTMLElement, view: DressingView, private readonly handlers: DressingHandlers, makeStage: () => DressingStage) {
    this.view = view;
    this.root = document.createElement('div');
    this.root.id = 'dressing-overlay'; this.root.className = 'dr-overlay';
    this.root.setAttribute('role', 'dialog'); this.root.setAttribute('aria-modal', 'true'); this.root.setAttribute('aria-label', 'Dressing room');
    this.root.innerHTML = dressingMarkup(view.weekly);
    host.appendChild(this.root);
    const stage = this.stage = makeStage();
    this.root.querySelector('.dr-screen')!.prepend(stage.canvas);
    stage.dress(this.outfit(view.wearing), this.bat(view.holding), gloveOf(view.wearingGuard));
    this.layout.observe(this.root);
    this.dragShelf();
    this.root.addEventListener('click', this.click);
    this.root.addEventListener('keydown', this.key);
    this.draw();
    void stage.thumbnails(kitsOf(view.super10), BATS, this.bat(view.holding), GLOVES, gloveOf(view.wearingGuard)).then(pictures => {
      if (!this.stage) return;
      // Drawing them dressed him in every kit in turn: dressed again in the one on show.
      this.view = { ...this.view, pictures }; this.draw();
    });
    (this.root.querySelector('#dressing-back') as HTMLElement | null)?.focus();
  }

  /** The record moved on, or the pick changed from outside: drawn again. */
  update(patch: Partial<DressingView>) {
    // One put on off its unlock on the WEEKLY tab stays there, on show.
    const put = patch.shelf === 'kit' ? patch.kit : patch.shelf === 'bat' ? patch.bat : undefined;
    const stay = this.view.shelf === 'weekly' && put && rewardOf(put);
    this.view = { ...this.view, ...patch, ...(stay ? { shelf: 'weekly' as const, reward: put } : {}) };
    this.draw();
  }

  /** The stage told where the open space is, whenever the screen's shape changes. */
  private readonly layout = new ResizeObserver(() => this.place());
  private place() {
    this.peek(); this.ends();
    const stage = this.stage; if (!stage) return;
    const box = stage.canvas.getBoundingClientRect();
    const name = this.root.querySelector('#dressing-name')!.getBoundingClientRect();
    const foot = this.root.querySelector('#dressing-foot')!.getBoundingClientRect();
    // Under the name and over the foot, in the middle of the screen: the rail stands over the stage's edge.
    stage.frame(name.bottom - box.top + 8, foot.top - box.top - 6, 0, box.width);
  }

  close() {
    this.layout.disconnect();
    this.stage?.dispose(); this.stage = null;
    this.root.remove();
  }

  private outfit = (id: string) => kitOf(id);
  private bat = (id: string) => ALL_BATS.find(b => b.id === id) ?? BATS[0];

  /** The shelf last drawn, so a new one opens on its pick. */
  private shown: string | null = null;
  /** Draws the parts; `stage` puts the pick on the pedestal too, which a new set of pictures does not. */
  private draw(stage = true) {
    const view = this.view, on = shelfOf(view), weekly = view.shelf === 'weekly', grid = weekly && !!view.grid;
    for (const tab of ['kit', 'bat', 'guard', 'weekly'] as const) this.root.querySelector(`#dressing-tab-${tab}`)?.setAttribute('aria-pressed', String(view.shelf === tab));
    const screen = this.root.querySelector<HTMLElement>('.dr-screen')!;
    screen.classList.toggle('on-weekly', weekly); screen.classList.toggle('on-grid', grid);
    this.root.querySelector('#dressing-tab-weekly')?.classList.toggle('has-dot', REWARDS.some(one => ready(one.shelf, one.id, view.record)));
    // A dot on a shelf's tab while something on it waits to be unlocked.
    for (const shelf of ['kit', 'bat'] as const) {
      const ids = idsOf(shelf, view);
      this.root.querySelector(`#dressing-tab-${shelf}`)!.classList.toggle('has-dot', ids.some(one => ready(shelf, one, view.record)));
    }
    const item = itemOf(on, pickedOn(view)), title = grid ? 'Weekly Locker' : item.name;
    const name = this.root.querySelector<HTMLElement>('#dressing-name')!;
    name.textContent = title.toUpperCase(); name.classList.toggle('is-long', title.length > 12);
    if (grid) { this.root.querySelector('#dressing-locker')!.innerHTML = lockerMarkup(view.record); return; }
    const shelf = this.root.querySelector<HTMLElement>('#dressing-items')!, scroll = shelf.scrollTop;
    shelf.innerHTML = shelfMarkup(view); shelf.scrollTop = scroll;
    this.root.querySelector('#dressing-foot')!.innerHTML = footMarkup(view);
    this.ends();
    this.place();
    // A shelf just opened shows its pick: the rail goes no further than it takes to.
    const showing = weekly ? `weekly:${rewardOn(view).by}` : view.shelf;
    if (this.shown !== showing) {
      this.shown = showing;
      const picked = shelf.querySelector<HTMLElement>('.is-picked');
      // On the WEEKLY tab the pick stands in the middle, what came before it over it and what comes next under.
      shelf.scrollTop = !picked ? 0 : weekly ? Math.max(0, picked.offsetTop + picked.offsetHeight / 2 - shelf.clientHeight / 2)
        : Math.max(0, picked.offsetTop + picked.offsetHeight - shelf.clientHeight + parseFloat(getComputedStyle(shelf).paddingBottom));
      this.ends();
    }
    if (!stage || !this.stage) return;
    if (on === 'kit') this.stage.dress(this.outfit(pickedOn(view)), this.bat(view.holding), gloveOf(view.wearingGuard));
    else if (on === 'guard') this.stage.dress(this.outfit(view.wearing), this.bat(view.holding), gloveOf(view.guard));
    else this.stage.showcase(this.bat(pickedOn(view)));
    // The champion's pieces are lit gold while they are theirs to wear.
    const reward = weekly ? rewardOn(view) : null;
    this.stage.show(on, reward?.by === 'crowns' && ownedOn(on, reward.id, view.record) ? '#FFC24B' : item.glow);
  }

  /**
   * A finger swipes the rail by itself, and so does a wheel; a mouse drags
   * it, on the desktop column. A drag is never taken for a tap on a tile.
   */
  private dragShelf() {
    const shelf = this.root.querySelector<HTMLElement>('#dressing-items')!;
    let from = -1, top = 0, dragged = false;
    shelf.addEventListener('pointerdown', event => { if (event.pointerType !== 'mouse') return; from = event.clientY; top = shelf.scrollTop; dragged = false; });
    shelf.addEventListener('pointermove', event => {
      if (from < 0) return;
      const dy = event.clientY - from;
      if (Math.abs(dy) > 4) dragged = true;
      shelf.scrollTop = top - dy;
    });
    const stop = () => { from = -1; };
    shelf.addEventListener('pointerup', stop); shelf.addEventListener('pointerleave', stop);
    shelf.addEventListener('click', event => { if (dragged) { event.stopPropagation(); event.preventDefault(); dragged = false; } }, true);
  }

  /**
   * The rail cut short half-way down a tile when they do not all fit, so the
   * one half seen under the fade says there are more; all of the space when
   * they do.
   */
  private peek() {
    const rail = this.root.querySelector<HTMLElement>('#dressing-items')!, space = rail.parentElement!.clientHeight - (this.view.shelf === 'weekly' ? rail.offsetTop : 0);
    const tiles = rail.querySelectorAll<HTMLElement>('.dr-item');
    rail.style.height = ''; rail.style.bottom = '';
    if (tiles.length < 2) return;
    const style = getComputedStyle(rail), pad = parseFloat(style.paddingTop), gap = parseFloat(style.rowGap) || 0;
    const tile = tiles[0].offsetHeight, pitch = tile + gap;
    if (pad * 2 + tiles.length * pitch - gap <= space) return;
    const whole = Math.max(1, Math.floor((space - pad - tile / 2) / pitch));
    rail.style.bottom = 'auto'; rail.style.height = `${pad + whole * pitch + tile / 2}px`;
  }

  /** The fade at either end of the rail, where there is more that way. */
  private ends() {
    const shelf = this.root.querySelector<HTMLElement>('#dressing-items')!;
    shelf.classList.toggle('more-up', shelf.scrollTop > 4);
    shelf.classList.toggle('more-down', shelf.scrollTop < shelf.scrollHeight - shelf.clientHeight - 4);
    shelf.onscroll = () => this.ends();
  }

  private pick(id: string) {
    const view = this.view;
    this.view = view.shelf === 'weekly' ? { ...view, reward: id, grid: false } : view.shelf === 'kit' ? { ...view, kit: id as KitId } : view.shelf === 'bat' ? { ...view, bat: id as BatId } : { ...view, guard: id as GuardId };
    this.draw();
  }

  private click = (event: MouseEvent) => {
    const target = (event.target as HTMLElement).closest<HTMLElement>('button');
    if (!target) return;
    const view = this.view;
    // Out of the locker is back into the room.
    if (target.id === 'dressing-back') { if (view.shelf === 'weekly' && view.grid) { this.view = { ...view, grid: false }; this.draw(); } else this.handlers.close(); return; }
    if (target.id === 'dressing-grid') { this.view = { ...view, grid: true }; this.draw(); this.root.querySelector('#dressing-locker')!.scrollTop = 0; return; }
    const tab = (['kit', 'bat', 'guard', 'weekly'] as const).find(shelf => target.id === `dressing-tab-${shelf}`);
    if (tab) { this.view = { ...view, shelf: tab, grid: false }; this.draw(); return; }
    if (target.classList.contains('dr-item') || target.classList.contains('wl-tile') || target.id === 'dressing-next') { this.pick(target.dataset.id!); return; }
    if (target.id === 'dressing-key') {
      const id = pickedOn(view), shelf = shelfOf(view), steps = stepsOf(shelf, id, view.record);
      if (shelf !== 'guard' && ready(shelf, id, view.record)) { this.handlers.claim(shelf, id); return; }
      if (steps && !ownedOn(shelf, id, view.record)) { this.handlers.play(steps.find(step => !done(step))?.mode ?? null); return; }
      this.handlers.wear(shelf, id);
      this.view = shelf === 'kit' ? (isSuper10Kit(id) ? { ...view, wearingSuper10: id } : { ...view, wearing: id as OutfitId }) : shelf === 'bat' ? { ...view, holding: id as BatId } : { ...view, wearingGuard: id as GuardId };
      this.draw();
    }
  };

  private key = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    (this.root.querySelector('#dressing-back') as HTMLElement).click();
  };
}
