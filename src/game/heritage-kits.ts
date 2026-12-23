import type { HeritagePattern } from '../entities/heritagePrint';
import type { KitPrint, Mark } from '../entities/kitPrint';
import type { GuardId } from './dressing-ids';

/**
 * Eight kits in the colours of football's old houses, for looking at on
 * `heritage-kits.html`: not on the Dressing Room's shelf, and nothing in the
 * game wears one. Each takes the colours and one idea of its own for the
 * cloth, and none copies a shirt: no crest, no sponsor, no maker's stripes,
 * no club's name or nickname, here or on screen.
 */
export interface HeritageKit {
  id: string; name: string; line: string;
  shirt: string; helmet: string; trousers: string; trim: string; number: string; glow: string;
  print: KitPrint; guard: GuardId;
  /** The number on his back on the page. */
  back: string;
}

const bar = (x: number, w: number, colour: string): Mark => ({ shape: 'bar', x, y: .46, w, h: .96, lean: 0, colour });
/** A stripe down the outside of each leg with a line either side of it. */
const piped = (colour: string, line: string): Mark[] => [bar(0, .05, line), bar(0, .03, colour)];
const print = (heritage: HeritagePattern, rest: Partial<KitPrint>): KitPrint => ({ chest: [], back: [], heritage, ...rest });

const WHITE = '#FFFFFF', GOLD = '#D9AE4F', PURPLE = '#4A2A8C', INK = '#14121A';

export const HERITAGE_KITS: readonly HeritageKit[] = [
  {
    id: 'majesty', name: 'His Majesty', line: 'White brocade with a crown woven into every diamond, finished in purple and gold.',
    shirt: '#F8F5EF', helmet: PURPLE, trousers: '#F8F5EF', trim: PURPLE, number: PURPLE, glow: '#B79BFF', guard: 'sterling', back: '7',
    print: print({ kind: 'brocade', line: '#E4DBEF', light: '#D5C9E6' }, { number: PURPLE, numberEdge: GOLD, collar: { colour: PURPLE, inner: GOLD }, hem: { colour: PURPLE, line: GOLD }, leg: piped(PURPLE, GOLD) }),
  },
  {
    id: 'rambla', name: 'La Rambla', line: 'Blue and garnet stripes that sway like the wavy paving of the street they are named after.',
    shirt: '#17439B', helmet: '#123680', trousers: '#143C8C', trim: '#F3C531', number: '#F7CF3E', glow: '#5B86FF', guard: 'midnight', back: '10',
    print: print({ kind: 'paving', stripe: '#A3143F', edge: '#F3C531' }, { number: '#F9D24A', numberEdge: '#0C2257', collar: { colour: '#F3C531', inner: '#A3143F' }, hem: { colour: '#F3C531', line: '#A3143F' }, leg: piped('#A3143F', '#F3C531') }),
  },
  {
    id: 'rain', name: 'Red Rain', line: 'Rain driving across a red shirt, a black helmet, and a green and gold cuff from the oldest days.',
    shirt: '#D51F2B', helmet: INK, trousers: '#F6F3EC', trim: INK, number: WHITE, glow: '#FF5A5A', guard: 'sterling', back: '7',
    print: print({ kind: 'rain', dark: '#A40D1A', mid: '#7C0813', light: '#FFB3AC' }, { number: WHITE, numberEdge: INK, collar: { colour: INK, inner: WHITE }, hem: { colour: '#0F6B3A', line: '#F0B323' }, leg: piped('#D51F2B', INK) }),
  },
  {
    id: 'vendetta', name: 'Vendetta', line: 'Red and black stripes, sliced across by one clean cut and slipped out of line.',
    shirt: '#C8141F', helmet: INK, trousers: '#F6F3EC', trim: INK, number: WHITE, glow: '#FF3B3B', guard: 'carbon', back: '3',
    print: print({ kind: 'cut', stripe: INK, blade: WHITE }, { number: WHITE, numberEdge: INK, collar: { colour: INK, inner: '#C8141F' }, hem: { colour: INK, line: WHITE }, leg: piped(INK, '#C8141F') }),
  },
  {
    id: 'oktober', name: 'Oktober', line: 'Lozenges packed at the hem and rising up the shirt like bubbles in a glass, a sky blue one here and there.',
    shirt: '#DC0E2A', helmet: '#F6F3EC', trousers: '#C90C25', trim: WHITE, number: WHITE, glow: '#FF6B6B', guard: 'sterling', back: '9',
    print: print({ kind: 'bubbles', white: '#FFFDF8', blue: '#6FBDEB' }, { number: WHITE, numberEdge: '#9A061A', collar: { colour: WHITE, inner: '#6FBDEB' }, hem: { colour: WHITE }, leg: piped(WHITE, '#6FBDEB') }),
  },
  {
    id: 'gunpowder', name: 'Gunpowder', line: 'A red body and white sleeves, the red breaking into grains of powder down the arms.',
    shirt: '#E0101F', helmet: '#E0101F', trousers: '#F8F5EF', trim: '#13264F', number: WHITE, glow: '#FF6A5A', guard: 'sterling', back: '14',
    print: print({ kind: 'powder', sleeve: '#FBF9F4', grain: '#E0101F', dark: '#B30A17' }, { number: WHITE, numberEdge: '#13264F', collar: { colour: WHITE, inner: '#13264F' }, hem: { colour: '#13264F', line: '#E0101F' }, leg: piped('#E0101F', '#13264F') }),
  },
  {
    id: 'metal', name: 'Heavy Metal', line: 'Red from helmet to boots, its gold pinstripes shaking like struck guitar strings.',
    shirt: '#B30D1C', helmet: '#B30D1C', trousers: '#A60B19', trim: '#EBC04F', number: '#F3CC62', glow: '#FFB04A', guard: 'sterling', back: '8',
    print: print({ kind: 'strings', line: '#EBC04F', glow: '#7E0611' }, { number: '#FFDA78', numberEdge: '#5E030B', collar: { colour: '#EBC04F', inner: '#B30D1C' }, hem: { colour: '#EBC04F', line: '#7E0611' }, leg: [bar(-.02, .008, '#EBC04F'), bar(0, .008, '#EBC04F'), bar(.02, .008, '#EBC04F')] }),
  },
  {
    id: 'blueblood', name: 'Blue Blood', line: 'Royal blue cut from a tailor’s check, white at the collar and cuff.',
    shirt: '#0B46B8', helmet: '#0A3FA8', trousers: '#0A3FA8', trim: WHITE, number: WHITE, glow: '#5C9BFF', guard: 'glacier', back: '11',
    print: print({ kind: 'check', dark: '#06297A', light: '#5E93F2', fine: '#2F68DB' }, { number: WHITE, numberEdge: '#06297A', collar: { colour: WHITE, inner: '#D9243B' }, hem: { colour: WHITE, line: '#D9243B' }, leg: piped(WHITE, '#06297A') }),
  },
];
