import type { ShotOutcome } from './types';
import { GROAN_SHAPE, type Cheer, type CheerSize, type Groan } from './crowd';
type Sound = 'hit' | 'boundary' | 'bounce' | 'wicket' | 'sledge' | 'edge' | 'stumps' | 'defeat' | KnockoutSound;
/** Super Knockout's glass break (the owner's clips): three cracks spreading, then the shatter. */
export type KnockoutSound = 'crack1' | 'crack2' | 'crack3' | 'shatter';
/**
 * The music, and the screen each piece belongs to.
 *
 * Played through the same audio context as the impacts, decoded whole — half
 * a minute a track, a dozen megabytes each once decoded. It used to be an
 * audio element apiece, and on Android that was the bug: an element that
 * plays is a player the phone pauses everything else for, muted or not, and
 * the first tap on the cover was enough to stop a player's own music. The
 * context is not a player to the phone, so the game's music now plays over
 * theirs rather than instead of it, and the key turns ours off.
 *
 * The element is still here as the fallback, for a browser with no context or
 * one that will not decode the file.
 */
/**
 * `knockout` is KNOCKED OUT's: Moye moye, the owner's pick, from the lights
 * going out. `winner` is Super Knockout's winner, the owner's clip (18 November
 * 2026), cut to its first sixteen bars so it loops on the beat: under WINNER
 * when the player takes the room, and from MATCH OVER to the room's Results
 * when somebody else does.
 */
export type Track = 'cover' | 'result' | 'knockout' | 'winner' | 'recap';
/**
 * Bare relative paths, the same reasoning as the kit pictures in
 * `config/board.ts`: the browser resolves them against the page's own URL,
 * which is right at a domain root and right under a GitHub Pages subdirectory,
 * where a leading slash would look for the file at the top of github.io.
 *
 * They sit in `public/` rather than being bundled so that the single-file build
 * does not try to carry two megabytes of music as a data URI.
 */
const TRACKS: Record<Track, string> = {
  cover: 'cover_theme.mp3',
  result: 'test_survival_glory.aac',
  knockout: 'moye_moye.mp3',
  winner: 'winner.mp3',
  // The year recap's: Come Alive (FMLYBND), the owner's pick (1 December 2026),
  // its intro and then bars 8 to 33 round and round (`LOOPS`).
  recap: 'recap_theme.mp3',
};
/**
 * Where a track goes round, in seconds into its file: played from the top, and
 * from `end` back to `start` for as long as it plays, sample for sample in the
 * context. The recap's is the song's first chorus, verse and build, 25 bars at
 * 117.76 to the minute (2.03801 s a bar), from the downbeat of bar 8 to the
 * downbeat of bar 33, where the song itself goes into its second chorus, so the
 * jump back lands where the music was going anyway. The file was cut with the
 * quarter second before `end` crossfaded into the quarter second before
 * `start`, and the tenth before `end` and the second after it copied from
 * around `start`, so the jump is seamless even where a decoder shifts the
 * file a few milliseconds; the intro plays once, under the cover poster.
 */
export const LOOPS: Partial<Record<Track, readonly [number, number]>> = { recap: [16.788, 67.73825] };
/** Where a track has got to `elapsed` seconds after starting at `from`, going round its loop. */
export function loopedAt(track: Track, from: number, elapsed: number, duration: number): number {
  const loop = LOOPS[track], at = from + elapsed;
  if (!loop) return at % duration;
  const [start, end] = loop;
  return at < end ? at : start + (at - start) % (end - start);
}
/**
 * Under the calls rather than over them. A gain in the context, so iOS obeys it
 * too; only the fallback element is left at the device's own volume there.
 */
const MUSIC_GAIN = .5;
/**
 * Each track's own level under that, so two files mastered differently play at
 * the loudness the game was tuned to. The cover's theme measures −10.0 LUFS,
 * 2.9 dB hotter than Shining Down (−12.9) before it, which was itself let
 * through at a fifth of the gain against the −26.0 track the game was tuned
 * on; so it is let through at under three quarters of that: the cover is as
 * loud as it always has been. An MP3 as it came rather than an AAC made from
 * it, which would have been a second loss on a file already small.
 */
// Moye moye measures −8.9 LUFS, 7.3 dB hotter than the card's track (−16.2): let through at a little over its
// share of that, the sting being the point.
// The winner's clip measures −11.0 LUFS, 5.2 dB over the card's: let through a touch over its share, as a celebration.
// The recap's cut measures −8.6 LUFS, 7.6 dB over the card's: let through at a touch over its share, under the posters' sounds.
const LEVEL: Record<Track, number> = { cover: .16, result: 1, knockout: .5, winner: .62, recap: .45 };
const gainOf = (track: Track) => MUSIC_GAIN * LEVEL[track];
/** How long a track started off a tap stays silent before it is let through. */
const FADE_IN_MS = 220;
/** What counts as the tap that lets a refused track through. */
const GESTURES = ['pointerdown', 'keydown', 'touchend'] as const;
/**
 * The sound key's three settings, in the order it steps through them.
 *
 * A phone has one speaker and gives it to whichever app last asked, so the
 * cover's music starting is a player's own music stopping — and Android does
 * not hand it back when the page goes quiet again. The middle setting is for
 * the player with their own songs on: the game's music is the part that takes
 * the speaker, and the bat on the ball is the part they still want to hear.
 * The impacts come from an audio context rather than an audio element, and a
 * context is not something the phone counts as a player to pause for.
 */
export type SoundSetting = 'on' | 'effects' | 'off';
const SETTINGS: readonly SoundSetting[] = ['on', 'effects', 'off'];
/**
 * Kept between visits. A player who has told us once that our music is not
 * wanted should not have to say it again at every visit, after the first tap
 * has already taken the speaker.
 */
const SOUND_KEY = 'hitman-sound';
function settingBefore(): SoundSetting {
  try { const held = localStorage.getItem(SOUND_KEY); return held === 'effects' || held === 'off' ? held : 'on'; } catch { return 'on'; }
}
/**
 * The crowd's clips (see `assets/crowd/CREDITS.txt`): a murmur that loops, the
 * same ground in both games and let through at a level of each one's own; a
 * groan; and two cheers of each size, cut from Gregor Quendel's Free Crowd
 * Cheering Sounds (CC BY 4.0), each starting just short of its peak.
 */
const MURMUR_CLIP = 'murmur', GROAN_CLIP = 'groan';
const CROWD_FILES: readonly [string, URL][] = [
  [MURMUR_CLIP, new URL('../assets/crowd/murmur.mp3', import.meta.url)],
  [GROAN_CLIP, new URL('../assets/crowd/groan.mp3', import.meta.url)],
  ['soft-1', new URL('../assets/crowd/cheer-soft-1.mp3', import.meta.url)], ['soft-2', new URL('../assets/crowd/cheer-soft-2.mp3', import.meta.url)],
  ['mid-1', new URL('../assets/crowd/cheer-mid-1.mp3', import.meta.url)], ['mid-2', new URL('../assets/crowd/cheer-mid-2.mp3', import.meta.url)],
  ['big-1', new URL('../assets/crowd/cheer-big-1.mp3', import.meta.url)], ['big-2', new URL('../assets/crowd/cheer-big-2.mp3', import.meta.url)],
];
/**
 * Stops whatever a level was doing at `when`, keeping the value it had got to.
 * Cancelling alone sends it back to the last value it was set to, which in
 * the middle of a fade is a jump.
 */
function holdAt(param: AudioParam, when: number) {
  if (typeof param.cancelAndHoldAtTime === 'function') { param.cancelAndHoldAtTime(when); return; }
  const value = param.value;
  param.cancelScheduledValues(when);
  param.setValueAtTime(value, when);
}
/** A cheer is held at its peak this long before it starts to fall. */
const CHEER_HOLD = .5;
/** How quickly the murmur comes and goes with the innings. */
const MURMUR_FADE = 1.2;
export function outcomeSound(
  outcome: Pick<ShotOutcome, 'isWicket' | 'madeBatContact' | 'runs'> & { edged?: boolean; wicketType?: ShotOutcome['wicketType'] },
): Sound | null {
  // An edge has its own sound, and it is the sound of the wicket: the thin
  // noise off the face is the whole story of the dismissal, so it is read
  // before the general one for a wicket falling.
  if (outcome.edged) return 'edge';
  // A wicket broken is heard when it breaks — the stumps' rattle, played by the
  // scene the moment the ball reaches them — not when the call goes up.
  if (outcome.isWicket && breaksStumps(outcome.wicketType)) return null;
  if (outcome.isWicket) return 'wicket';
  if (!outcome.madeBatContact) return null;
  return outcome.runs === 4 || outcome.runs === 6 ? 'boundary' : 'hit';
}
/** The wickets that end with the bails flying, and so with the stumps' rattle. */
export const breaksStumps = (wicketType: ShotOutcome['wicketType'] | undefined) => wicketType === 'BOWLED' || wicketType === 'STUMPED';
/**
 * The pause sheet's two switches, kept between visits like the sound key: the
 * crowd (its cheers and groans) and the ambience (the murmur under them). Each
 * is on until it is turned off, and is only a choice within the sound key's,
 * which still silences everything.
 */
const CROWD_KEY = 'hitman-crowd', AMBIENCE_KEY = 'hitman-ambience';
function switchedOn(key: string) { try { return localStorage.getItem(key) !== 'off'; } catch { return true; } }
function keepSwitch(key: string, on: boolean) { try { if (on) localStorage.removeItem(key); else localStorage.setItem(key, 'off'); } catch { /* Not kept: on again next visit. */ } }
export class GameAudio {
  private context: AudioContext | null = null;
  /** The crowd's cheers and groans: see `setCrowd`. */
  crowdOn = switchedOn(CROWD_KEY);
  /** The murmur: see `setAmbience`. */
  ambienceOn = switchedOn(AMBIENCE_KEY);
  private buffers = new Map<Sound, AudioBuffer>();
  private sources = new Set<AudioBufferSourceNode>();
  /** The crowd's clips, decoded: see `CROWD_FILES`. Fetched at the first tap, not with the page. */
  private crowdClips = new Map<string, AudioBuffer>();
  private crowdLoading: Promise<void> | null = null;
  /** The murmur, while an innings is on. */
  private murmur: { source: AudioBufferSourceNode; gain: GainNode } | null = null;
  /** Its level, and nought for no innings. */
  private murmurLevel = 0;
  /** Paused: the murmur held at nothing until the game goes on. */
  private crowdHeld = false;
  /** Cheers still sounding, which a wicket cuts short. */
  private cheers = new Set<{ source: AudioBufferSourceNode; gain: GainNode }>();
  /** Groans still sounding: kept apart from the cheers, which a wicket cuts short and its own groan it must not. */
  private groans = new Set<{ source: AudioBufferSourceNode; gain: GainNode }>();
  /** The clip each size last played, so the next is the other one. */
  private lastClip = new Map<CheerSize, string>();
  private loading: Promise<void> | null = null;
  private disposed = false;
  setting = settingBefore();
  /** Whether the game's music is off. Everything else is still allowed a noise. */
  get musicOff() { return this.setting !== 'on'; }
  /** Whether nothing at all is to be heard. */
  get muted() { return this.setting === 'off'; }
  /** Each track fetched and decoded, asked for once. Null for one that would not. */
  private tracks = new Map<Track, Promise<AudioBuffer | null>>();
  private decoded = new Map<Track, AudioBuffer>();
  /** Where a track was stopped, for a track handed back rather than rewound. */
  private positions = new Map<Track, number>();
  /** The track sounding through the context, and the clock it started on. */
  private playing: { track: Track; source: AudioBufferSourceNode; gain: GainNode; from: number; at: number } | null = null;
  /** Tracks left to an element, because there is no context or it would not decode them. */
  private plain = new Set<Track>();
  /** One element per fallback track, built the first time that track is asked for. */
  private elements = new Map<Track, HTMLAudioElement>();
  /** The track the screen the player is on wants. Null while they are batting. */
  private wanted: Track | null = null;
  /** Tracks the fallback element has already refused to play. Asked for once only. */
  private broken = new Set<Track>();
  private gesture: (() => void) | null = null;
  private fade = 0;
  private backgrounded = false;
  private files = [
    ['hit', new URL('../assets/normal-hit.mp3', import.meta.url)],
    ['boundary', new URL('../assets/boundary-hit.mp3', import.meta.url)],
    ['sledge', new URL('../assets/sledge.mp3', import.meta.url)],
    ['edge', new URL('../assets/bat-edge.mp3', import.meta.url)],
    ['stumps', new URL('../assets/stumps-rattle.aac', import.meta.url)],
    // A challenge's DEFEAT: its hit lands with the L on the face (`Verdict`).
    ['defeat', new URL('../assets/defeat.mp3', import.meta.url)],
    // KNOCKED OUT's glass: three cracks out of one clip, and the shatter (`KnockoutMoment`).
    ['crack1', new URL('../assets/knockout/crack-1.mp3', import.meta.url)],
    ['crack2', new URL('../assets/knockout/crack-2.mp3', import.meta.url)],
    ['crack3', new URL('../assets/knockout/crack-3.mp3', import.meta.url)],
    ['shatter', new URL('../assets/knockout/shatter.mp3', import.meta.url)],
  ] as const;
  // The setting a returning player left behind applies before anything plays.
  constructor() { this.share(); }
  // Fetch before the innings; decoding and playback are unlocked by Start's tap.
  private downloads = this.files.map(async ([kind, url]) => {
    try { const response = await fetch(url); if (!response.ok) return null; return { kind, data: await response.arrayBuffer() }; }
    catch { return null; }
  });
  unlock() {
    // Nothing is opened while the sound is off. An audio context holds an
    // output stream whether or not it is making a noise, and that is enough for
    // some phones to count the page as something playing.
    if (this.disposed || this.muted || !this.open()) return;
    try {
      if (this.context!.state !== 'running') void this.context!.resume().catch(() => {});
      const silent = this.context!.createBufferSource();
      silent.buffer = this.context!.createBuffer(1, 1, this.context!.sampleRate);
      silent.connect(this.context!.destination); silent.start(); silent.onended = () => silent.disconnect();
      this.loading ??= this.load();
      this.crowdLoading ??= this.loadCrowd();
    } catch { /* Unsupported audio must not stop the innings. */ }
  }
  /** The context, opened the first time anything needs one. Null where there is none. */
  private open() {
    if (this.disposed) return null;
    try { this.context ??= new AudioContext(); } catch { return null; }
    return this.context;
  }
  private async load() {
    for (const download of this.downloads) {
      const file = await download;
      if (!file || !this.context || this.disposed) continue;
      try { this.buffers.set(file.kind, await this.context.decodeAudioData(file.data)); }
      catch { /* Keep the synthesized impact as an offline fallback. */ }
    }
  }
  private async loadCrowd() {
    await Promise.all(CROWD_FILES.map(async ([name, url]) => {
      try {
        const response = await fetch(url);
        if (!response.ok || !this.context || this.disposed) return;
        this.crowdClips.set(name, await this.context.decodeAudioData(await response.arrayBuffer()));
      } catch { /* A crowd that will not load stays quiet. */ }
    }));
    // An innings that started before the murmur arrived gets it now.
    if (this.murmurLevel > 0) this.startMurmur();
  }
  stop() { this.sources.forEach(source => { try { source.stop(); } catch { /* Already ended. */ } }); this.sources.clear(); }
  /** The key's next setting: on, then the music off, then everything off. */
  step() { this.set(SETTINGS[(SETTINGS.indexOf(this.setting) + 1) % SETTINGS.length]); }
  set(setting: SoundSetting) {
    this.setting = setting;
    try { if (setting === 'on') localStorage.removeItem(SOUND_KEY); else localStorage.setItem(SOUND_KEY, setting); } catch { /* Asked again next visit, then. */ }
    this.share();
    // Switching the music off stops it where it stands rather than rewinding
    // it: a player who muted to take a call and unmuted afterwards has not
    // asked to hear the opening bar again.
    if (this.musicOff) this.hush(false); else this.resume();
    if (this.muted) {
      this.stop(); this.silenceCrowd();
      // And lets go of the speaker, which `unlock` takes back when it is on.
      try { void this.context?.suspend().catch(() => {}); } catch { /* Already closed. */ }
    }
  }
  /**
   * Tells an iPhone the impacts are to be mixed in with whatever else is
   * playing rather than stop it. Only Safari has the switch, and it is only
   * thrown while the music is off: the price of mixing is that the ring switch
   * silences the page, which is right for a noise laid over somebody's own
   * songs and wrong for a game that has music of its own to offer.
   */
  private share() {
    try {
      const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
      if (session) session.type = this.musicOff ? 'ambient' : 'auto';
    } catch { /* A browser without it plays as it always has. */ }
  }
  /**
   * The music for the screen the player is on, or nothing at all while they are
   * batting.
   *
   * Asking for the track that is already playing does nothing, which is the
   * whole of what keeps the card's music running when the board goes up over
   * it: the sheet is a screen on top of the innings-end card, not a screen
   * instead of it, so nothing tells the music to stop and it does not.
   */
  /**
   * `fadeMs` crosses over rather than cutting: what is playing fades out over
   * it and the track asked for fades in over it, as the year recap opens over
   * the cover's music and hands it back (a cut there was a jolt, the owner
   * found, 1 December 2026). Without it, the cut every other screen has.
   */
  music(track: Track | null, fadeMs = 0) {
    // Music means a screen that is not the innings, so the crowd goes.
    if (track) this.crowd(null);
    if (this.disposed || track === this.wanted) return;
    // KNOCKED OUT's music is a sting, and the winner's a fanfare: each from its top every time.
    // The recap opens on its intro every time.
    if (track === 'knockout' || track === 'winner' || track === 'recap') this.positions.delete(track);
    if (fadeMs > 0) this.letGo(fadeMs); else this.hush(true);
    this.wanted = track;
    this.resume(false, fadeMs);
  }
  /** What is playing faded out over `ms` and rewound, rather than stopped dead. */
  private letGo(ms: number) {
    const playing = this.playing, context = this.context;
    if (!playing || !context) { this.hush(true); return; }
    this.disarm();
    this.playing = null;
    this.positions.set(playing.track, 0);
    const now = context.currentTime, gain = playing.gain.gain, end = now + ms / 1000;
    gain.cancelScheduledValues?.(now);
    gain.setValueAtTime(gain.value, now);
    gain.linearRampToValueAtTime(0, end);
    playing.source.onended = () => { playing.source.disconnect(); playing.gain.disconnect(); };
    try { playing.source.stop(end + .05); } catch { playing.source.disconnect(); playing.gain.disconnect(); }
  }
  /**
   * Fetches a track without playing it. The card's music is a megabyte, and a
   * card that goes up in silence while it arrives is worse than a load nobody
   * sees: this is called when the innings starts, so by the time it ends the
   * file is already here.
   */
  warm(track: Track) {
    if (this.disposed || this.musicOff) return;
    if (!this.plain.has(track) && this.open()) void this.track(track);
    else if (!this.broken.has(track)) { this.plain.add(track); this.element(track); }
  }
  /** Fetches and decodes a track, once. A track that will not decode goes to the element. */
  private track(track: Track) {
    let pending = this.tracks.get(track);
    if (!pending) {
      pending = (async () => {
        const context = this.open();
        const response = context ? await fetch(TRACKS[track]) : null;
        if (!context || !response?.ok) throw new Error('unavailable');
        return context.decodeAudioData(await response.arrayBuffer());
      })().then(buffer => { this.decoded.set(track, buffer); return buffer; }, () => { this.plain.add(track); return null; });
      this.tracks.set(track, pending);
    }
    return pending;
  }
  /** A tab that goes away takes the music with it, and gives it back. */
  background(hidden: boolean) {
    if (this.disposed || hidden === this.backgrounded) return;
    this.backgrounded = hidden;
    if (hidden) this.hush(false); else this.resume();
    // The crowd too: a tab nobody is looking at should not be a stadium.
    if (hidden) this.silenceCrowd(); else this.startMurmur();
  }
  /**
   * Starts the wanted track, if there is one and anything is willing to play it.
   *
   * `afterGesture` is the start that follows a refused autoplay, and it comes up
   * silent for a beat. The tap that let it through is very often a tap that is
   * leaving this screen — the play key is on the cover and the board key is on
   * the card — and by the time the fade is over, whatever that tap started has
   * already taken the music away if it was going to.
   */
  private resume(afterGesture = false, fadeMs = 0) {
    const track = this.wanted;
    if (!track || this.musicOff || this.backgrounded || this.disposed || this.broken.has(track)) return;
    if (this.playing?.track === track) return;
    const context = this.plain.has(track) ? null : this.open();
    if (!context) { this.plain.add(track); this.resumeElement(track, afterGesture); return; }
    const buffer = this.decoded.get(track);
    // Still arriving: it starts itself when it lands, if it is still wanted.
    if (!buffer) { void this.track(track).then(() => { if (this.wanted === track) this.resume(afterGesture, fadeMs); }); return; }
    // A context that is not running yet is asked to, and armed for the next
    // touch in case asking is not enough — nobody has touched the page yet.
    // Whichever lets it through first starts the track, faded in, since either
    // way it is starting late and very possibly under somebody's tap.
    if (context.state !== 'running') {
      this.arm();
      try {
        void context.resume().then(() => {
          if (context.state === 'running' && this.wanted === track) { this.disarm(); this.resume(true); }
        }, () => {});
      } catch { /* Closed. */ }
      return;
    }
    const source = context.createBufferSource(), gain = context.createGain(), now = context.currentTime;
    source.buffer = buffer; source.loop = true;
    const loop = LOOPS[track];
    if (loop && loop[1] < buffer.duration) { source.loopStart = loop[0]; source.loopEnd = loop[1]; }
    if (afterGesture) {
      gain.gain.setValueAtTime(0, now);
      gain.gain.setValueAtTime(0, now + FADE_IN_MS / 1000);
      gain.gain.linearRampToValueAtTime(gainOf(track), now + FADE_IN_MS / 1000 + .25);
    } else if (fadeMs > 0) {
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(gainOf(track), now + fadeMs / 1000);
    } else gain.gain.value = gainOf(track);
    source.connect(gain); gain.connect(context.destination);
    const from = loopedAt(track, this.positions.get(track) ?? 0, 0, buffer.duration);
    source.start(0, from);
    this.playing = { track, source, gain, from, at: now };
  }
  /** The fallback: the same track from an element, for a browser the context cannot serve. */
  private resumeElement(track: Track, afterGesture: boolean) {
    const element = this.element(track);
    element.muted = afterGesture;
    try {
      void element.play().catch((error: unknown) => {
        // A browser refusing to autoplay is a browser waiting to be asked: the
        // page has not been touched yet, and the next touch is what lets this
        // through. Anything else is a file it cannot play — raw AAC is not
        // universal — and retrying that on every tap for the rest of the
        // session would be a fetch a second for a screen that stays silent.
        if ((error as DOMException | null)?.name === 'NotAllowedError') this.arm();
        else this.broken.add(track);
      });
    } catch { this.arm(); }
    // Muted rather than turned down, because iOS ignores a volume a page sets
    // for an element.
    if (afterGesture) this.fade = window.setTimeout(() => { this.fade = 0; element.muted = false; }, FADE_IN_MS);
  }
  /**
   * Stops whatever is playing. Rewound when the screen it belongs to is done
   * with it, left where it stands when it is only the tab going away or the
   * sound being switched off.
   */
  private hush(rewind: boolean) {
    this.disarm();
    if (this.fade) { clearTimeout(this.fade); this.fade = 0; }
    const playing = this.playing;
    if (playing) {
      this.playing = null;
      const elapsed = (this.context?.currentTime ?? playing.at) - playing.at;
      this.positions.set(playing.track, rewind ? 0 : loopedAt(playing.track, playing.from, elapsed, playing.source.buffer!.duration));
      try { playing.source.stop(); } catch { /* Already stopped. */ }
      playing.source.disconnect(); playing.gain.disconnect();
    } else if (rewind && this.wanted) this.positions.delete(this.wanted);
    const element = this.wanted ? this.elements.get(this.wanted) : null;
    if (!element) return;
    element.pause();
    if (rewind) { try { element.currentTime = 0; } catch { /* Nothing decoded to seek in yet. */ } }
  }
  private element(track: Track) {
    let element = this.elements.get(track);
    if (!element) {
      element = new Audio(TRACKS[track]);
      element.loop = true; element.preload = 'auto'; element.volume = gainOf(track);
      // An element cannot loop inside its file: past the loop's end it is put
      // back by the loop's length, onto the same music (the file carries on as
      // the loop's start does), as near seamless as an element's seek gets.
      const loop = LOOPS[track];
      if (loop) element.addEventListener?.('timeupdate', () => { if (element!.currentTime >= loop[1]) element!.currentTime -= loop[1] - loop[0]; });
      this.elements.set(track, element);
    }
    return element;
  }
  /**
   * Autoplay was refused. The next touch of the page is what lets it through.
   *
   * A context is asked inside the touch itself, which is the only place a
   * browser listens, and stays armed until it is actually running: a phone's
   * first touch is often a pointerdown, which Chrome and Safari do not count,
   * and the touchend after it is the one they do.
   */
  private arm() {
    if (this.gesture || this.disposed) return;
    const through = () => {
      const context = this.context, track = this.wanted;
      if (!context || !track || this.plain.has(track)) { this.disarm(); this.resume(true); return; }
      try {
        void context.resume().then(() => {
          if (context.state !== 'running' || this.gesture !== through) return;
          this.disarm(); this.resume(true);
        }, () => {});
      } catch { this.disarm(); }
    };
    this.gesture = through;
    GESTURES.forEach(type => window.addEventListener(type, through, { passive: true }));
  }
  private disarm() {
    const through = this.gesture;
    if (!through) return;
    this.gesture = null;
    GESTURES.forEach(type => window.removeEventListener(type, through));
  }
  /** Every impact asked for, and the state the context was in when it was. */
  private struck = 0;
  private lastStrike = '—';
  /**
   * What the sound is doing, for `?debug=1`. On an iPhone the part that goes
   * wrong is the part no desktop can show — Safari holding the page's sound
   * after another app has taken the speaker — so the overlay says what Safari
   * says, and a screenshot from the phone is the bug report.
   */
  describe() {
    const session = (navigator as Navigator & { audioSession?: { type: string; state?: string } }).audioSession;
    return {
      sound: this.setting, context: this.context?.state ?? 'none', rate: this.context?.sampleRate ?? '—',
      clips: this.buffers.size, struck: this.struck, lastStrike: this.lastStrike,
      music: this.playing?.track ?? '—', fallback: [...this.plain].join(',') || '—',
      session: session ? `${session.type}/${session.state ?? '?'}` : 'none',
      // The crowd: its clips decoded, the murmur's level as it is this
      // moment, and how many cheers are sounding.
      crowdClips: this.crowdClips.size, murmur: this.murmur ? +this.murmur.gain.gain.value.toFixed(3) : 0, cheering: this.cheers.size, groaning: this.groans.size, crowdOn: this.crowdOn, ambienceOn: this.ambienceOn,
    };
  }
  /**
   * The crowd for an innings: the murmur at `level` (see `MURMUR`), faded in,
   * or nothing, faded out. Every screen that is not the innings asks for
   * music, and asking for music sends the crowd home.
   */
  crowd(level: number | null) {
    this.murmurLevel = level ?? 0;
    if (level && this.murmur && this.context) {
      // Already there: just its level.
      this.crowdHeld = false;
      holdAt(this.murmur.gain.gain, this.context.currentTime);
      this.murmur.gain.gain.setTargetAtTime(level, this.context.currentTime, MURMUR_FADE / 3);
      return;
    }
    this.fadeMurmur();
    if (level) { this.crowdHeld = false; this.startMurmur(); return; }
    this.fadeCheers(.4);
  }
  private fadeMurmur() {
    const murmur = this.murmur, ctx = this.context;
    this.murmur = null;
    if (murmur && ctx) {
      const now = ctx.currentTime;
      holdAt(murmur.gain.gain, now);
      murmur.gain.gain.setTargetAtTime(0, now, MURMUR_FADE / 3);
      try { murmur.source.stop(now + MURMUR_FADE * 1.5); } catch { /* Already stopped. */ }
    }
  }
  /** The crowd's cheers and groans on or off, kept for the next visit; off cuts short any still sounding. */
  setCrowd(on: boolean) {
    this.crowdOn = on;
    keepSwitch(CROWD_KEY, on);
    if (!on) this.fadeCheers(.3);
  }
  /** The murmur on or off, kept likewise: off fades it, on brings it back if an innings wants it. */
  setAmbience(on: boolean) {
    this.ambienceOn = on;
    keepSwitch(AMBIENCE_KEY, on);
    if (on) this.startMurmur(); else this.fadeMurmur();
  }
  /** Paused, and on again: the stands hold their breath while the card is up. */
  holdCrowd(held: boolean) {
    this.crowdHeld = held;
    const murmur = this.murmur, ctx = this.context;
    if (!murmur || !ctx) return;
    const now = ctx.currentTime;
    holdAt(murmur.gain.gain, now);
    murmur.gain.gain.setTargetAtTime(held ? 0 : this.murmurLevel, now, .25);
    if (held) this.fadeCheers(.2);
  }
  private startMurmur() {
    const ctx = this.context, buffer = this.crowdClips.get(MURMUR_CLIP);
    if (this.murmur || !ctx || !buffer || this.muted || !this.ambienceOn || this.disposed || this.backgrounded || this.murmurLevel <= 0) return;
    const source = ctx.createBufferSource(), gain = ctx.createGain(), now = ctx.currentTime;
    // The file is its own loop, its tail crossfaded into its head. The ends are
    // trimmed a touch inside it anyway, for a decoder that leaves the encoder's
    // few milliseconds of silence at the front.
    source.buffer = buffer; source.loop = true;
    source.loopStart = .05; source.loopEnd = buffer.duration - .05;
    gain.gain.setValueAtTime(0, now);
    gain.gain.setTargetAtTime(this.crowdHeld ? 0 : this.murmurLevel, now, MURMUR_FADE / 3);
    source.connect(gain); gain.connect(ctx.destination);
    source.start(now, Math.random() * (buffer.duration - 1));
    this.murmur = { source, gain };
  }
  /**
   * The murmur lifted to `times` its level, on a curve of time constant `rise`, held for `hold` seconds
   * and let back down on an exponential over about `settle`: the bowler running
   * in, or a cheer's swell.
   */
  swellCrowd(times: number, hold: number, settle: number, at = 0, rise = .12) {
    const murmur = this.murmur, ctx = this.context;
    if (!murmur || !ctx || this.crowdHeld) return;
    const now = ctx.currentTime + at, gain = murmur.gain.gain;
    holdAt(gain, now);
    gain.setTargetAtTime(this.murmurLevel * times, now, rise);
    gain.setTargetAtTime(this.murmurLevel, now + hold, settle);
  }
  /**
   * A cheer (see `crowd.ts`'s `Cheer`), `at` seconds from now: a clip of its
   * size, the other one from last time, up to its peak in a tenth of a second
   * from silence — the clip is cut in just before its own peak — held, and
   * falling away on an exponential. It is laid over whatever is already going
   * rather than stopping it, so the cheers of a streak run into each other.
   */
  cheer(cheer: Cheer, at = 0) {
    const ctx = this.context;
    if (!ctx || this.muted || !this.crowdOn || this.disposed || this.crowdHeld) return;
    if (ctx.state !== 'running') { try { void ctx.resume().catch(() => {}); } catch { /* Closed. */ } }
    const name = this.lastClip.get(cheer.size) === `${cheer.size}-1` ? `${cheer.size}-2` : `${cheer.size}-1`;
    const buffer = this.crowdClips.get(name);
    if (!buffer) return;
    this.lastClip.set(cheer.size, name);
    const source = ctx.createBufferSource(), gain = ctx.createGain(), now = ctx.currentTime + at;
    source.buffer = buffer;
    gain.gain.setValueAtTime(.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(.001, cheer.peak), now + .1);
    gain.gain.setTargetAtTime(0, now + .1 + CHEER_HOLD, cheer.decay);
    source.connect(gain); gain.connect(ctx.destination);
    source.start(now); source.stop(now + Math.min(buffer.duration, .1 + CHEER_HOLD + cheer.decay * 5));
    const voice = { source, gain };
    this.cheers.add(voice);
    source.onended = () => { source.disconnect(); gain.disconnect(); this.cheers.delete(voice); };
    this.swellCrowd(1 + cheer.swell, CHEER_HOLD + 1.2, cheer.decay * 1.6, at);
  }
  /**
   * A wicket: the murmur down to `depth` of itself almost at once, any cheer
   * still going cut short with it, and the murmur back over `recover` seconds
   * after `hold`. With a groan, `at` seconds from now: as the groan dies away,
   * so the stands go from the groan into the quiet rather than the groan
   * playing over a silence that is not its own.
   */
  hushCrowd(depth: number, hold: number, recover: number, at = 0) {
    const murmur = this.murmur, ctx = this.context;
    this.fadeVoices(this.cheers, .25);
    if (!murmur || !ctx || this.crowdHeld) return;
    const now = ctx.currentTime + at, gain = murmur.gain.gain;
    holdAt(gain, now);
    gain.setTargetAtTime(this.murmurLevel * depth, now, .3);
    gain.setTargetAtTime(this.murmurLevel, now + hold, recover);
  }
  /**
   * The groan (`crowd.ts`'s `Groan`), `at` seconds from now: a wicket, or in a
   * Test a ball that only just missed the bat. It is the same crowd as the
   * murmur and has to sound it, so the two are crossfaded: the groan comes up
   * over a fifth of a second as the murmur gives way to it, and goes as the
   * murmur comes back. Switched on at full over a murmur that stayed where it
   * was, or that had already dropped away, it was a second recording laid on.
   */
  groan(groan: Groan, at = 0) {
    const ctx = this.context, buffer = this.crowdClips.get(GROAN_CLIP);
    if (!ctx || !buffer || this.muted || !this.crowdOn || this.disposed || this.crowdHeld) return;
    if (ctx.state !== 'running') { try { void ctx.resume().catch(() => {}); } catch { /* Closed. */ } }
    const { rise, falls, fall } = GROAN_SHAPE;
    const source = ctx.createBufferSource(), gain = ctx.createGain(), now = ctx.currentTime + at;
    source.buffer = buffer;
    gain.gain.setValueAtTime(0, now);
    gain.gain.setTargetAtTime(Math.max(0, Math.min(1, groan.level)), now, rise);
    gain.gain.setTargetAtTime(0, now + falls, fall);
    source.connect(gain); gain.connect(ctx.destination);
    source.start(now); source.stop(now + Math.min(buffer.duration, falls + fall * 5));
    const voice = { source, gain };
    this.groans.add(voice);
    source.onended = () => { source.disconnect(); gain.disconnect(); this.groans.delete(voice); };
    const murmur = this.murmur;
    if (!murmur) return;
    holdAt(murmur.gain.gain, now);
    murmur.gain.gain.setTargetAtTime(this.murmurLevel * groan.under, now, rise * 1.5);
    murmur.gain.gain.setTargetAtTime(this.murmurLevel, now + falls, fall * 1.5);
  }
  private fadeCheers(over: number) { this.fadeVoices(this.cheers, over); this.fadeVoices(this.groans, over); }
  private fadeVoices(voices: Set<{ source: AudioBufferSourceNode; gain: GainNode }>, over: number) {
    const ctx = this.context;
    if (!ctx) return;
    const now = ctx.currentTime;
    voices.forEach(({ source, gain }) => {
      holdAt(gain.gain, now);
      gain.gain.setTargetAtTime(0, now, over / 3);
      try { source.stop(now + over * 1.5); } catch { /* Already stopped. */ }
    });
  }
  /** Everything from the stands stopped where it stands: the sound off, the tab gone, the page closing. */
  private silenceCrowd() {
    if (this.murmur) { try { this.murmur.source.stop(); } catch { /* Already ended. */ } this.murmur = null; }
    for (const voices of [this.cheers, this.groans]) {
      voices.forEach(({ source }) => { try { source.stop(); } catch { /* Already ended. */ } });
      voices.clear();
    }
  }
  /**
   * `voice` is how a stroke was hit (`contact.ts`): the clip a touch faster or
   * slower and louder or softer, so no two balls off the bat sound the same,
   * and a low knock under a middled one.
   */
  play(kind: Sound, voice?: { rate: readonly [number, number]; gain: number; thock: number }) {
    if (!this.context || this.muted || this.disposed) return;
    const ctx = this.context, buffer = this.buffers.get(kind);
    this.struck++; this.lastStrike = `${kind}@${ctx.state}`;
    // Safari holds a page's sound when another app takes the speaker — music
    // started from the control centre is enough — and leaves the context in
    // 'interrupted' until something asks for it back. Asking is what lets go:
    // a resume goes through the same admission a first play does, and that
    // admission ends the interruption. So an impact that finds the context held
    // asks, rather than striking into a context nobody will hear.
    if (ctx.state !== 'running') { try { void ctx.resume().catch(() => {}); } catch { /* Closed. */ } }
    if (buffer) {
      this.stop();
      const source = ctx.createBufferSource(); source.buffer = buffer;
      if (voice) source.playbackRate.value = voice.rate[0] + Math.random() * (voice.rate[1] - voice.rate[0]);
      const gain = ctx.createGain(); gain.gain.value = .85 * (voice?.gain ?? 1);
      source.connect(gain); gain.connect(ctx.destination); this.sources.add(source); source.start();
      if (voice?.thock) this.thock(voice.thock);
      source.onended = () => { this.sources.delete(source); source.disconnect(); gain.disconnect(); };
      return;
    }
    // The synthesized fallback is an impact, not a voice: there is nothing
    // sensible to make of a sledge or a defeat without its clip, so they stay silent.
    if (kind === 'sledge' || kind === 'defeat') return;
    const now = ctx.currentTime, osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = kind === 'hit' || kind === 'edge' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(kind === 'edge' ? 1550 : kind === 'hit' ? 720 : kind === 'wicket' || kind === 'stumps' ? 170 : kind === 'boundary' ? 540 : 240, now);
    osc.frequency.exponentialRampToValueAtTime(kind === 'boundary' ? 980 : 55, now + .18);
    gain.gain.setValueAtTime(kind === 'bounce' ? .025 : .09, now); gain.gain.exponentialRampToValueAtTime(.001, now + (kind === 'edge' ? .09 : .25));
    osc.connect(gain); gain.connect(ctx.destination); osc.start(); osc.stop(now + .26);
    osc.onended = () => { osc.disconnect(); gain.disconnect(); };
  }
  /**
   * A clip laid over whatever is sounding, where `play` stops the last one:
   * the glass's cracks run into each other and into the shatter. Silent
   * without its clip; nothing is synthesized for glass.
   */
  layer(kind: KnockoutSound, gain = .85) {
    if (!this.context || this.muted || this.disposed) return;
    const ctx = this.context, buffer = this.buffers.get(kind);
    if (!buffer) return;
    if (ctx.state !== 'running') { try { void ctx.resume().catch(() => {}); } catch { /* Closed. */ } }
    const source = ctx.createBufferSource(), level = ctx.createGain();
    source.buffer = buffer; level.gain.value = gain;
    source.connect(level); level.connect(ctx.destination); this.sources.add(source); source.start();
    source.onended = () => { this.sources.delete(source); source.disconnect(); level.disconnect(); };
  }
  /** The weight under a middled stroke: a short low knock, felt more than heard. */
  private thock(level: number) {
    const ctx = this.context;
    if (!ctx) return;
    const now = ctx.currentTime, osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(170, now); osc.frequency.exponentialRampToValueAtTime(58, now + .11);
    gain.gain.setValueAtTime(.0001, now); gain.gain.exponentialRampToValueAtTime(.32 * level, now + .006);
    gain.gain.exponentialRampToValueAtTime(.001, now + .19);
    osc.connect(gain); gain.connect(ctx.destination); osc.start(now); osc.stop(now + .2);
    osc.onended = () => { osc.disconnect(); gain.disconnect(); };
  }
  dispose() {
    this.disposed = true; this.stop(); this.silenceCrowd(); this.hush(true);
    // Whatever is still arriving is arriving for a page that is going away.
    this.elements.forEach(element => { element.pause(); element.removeAttribute('src'); element.load(); });
    this.elements.clear();
    void this.context?.close();
  }
}
