import type { GloveDesign } from '../entities/gloves';
import type { HeritagePattern } from '../entities/heritagePrint';
import type { KitPrint, Mark } from '../entities/kitPrint';
import type { BatSkin, Outfit } from './dressing';

/**
 * What the Weekly Slogger's rewards look like: twenty kits and twenty-one
 * bats, on the Dressing Room's WEEKLY tab. How each is won is
 * `week-rewards.ts`'s, which also writes its line; nothing here says.
 *
 * Twelve kits are Astra's (`weeklyPrint.ts` paints them), eight in the
 * colours of football's old houses (`heritagePrint.ts`: the colours and one
 * idea of each one's own, never a crest, a sponsor or a club's name). The bats
 * are drawn on the Figma template, their sheets in `src/assets/bats`.
 *
 * Each kit comes with gloves and pads of its own, worn while the guard picked
 * in the room is the free one (`guardWith` in `gloves.ts`).
 */
type Kit = Omit<Outfit, 'line' | 'short'>;
type Bat = Omit<BatSkin, 'line' | 'short' | 'stickers'>;

const bar = (x: number, w: number, colour: string): Mark => ({ shape: 'bar', x, y: .46, w, h: .96, lean: 0, colour });
/** A stripe down the outside of each leg with a line either side of it. */
const piped = (colour: string, line: string): Mark[] => [bar(0, .05, line), bar(0, .03, colour)];
const print = (heritage: HeritagePattern, rest: Partial<KitPrint>): KitPrint => ({ chest: [], back: [], heritage, ...rest });

const WHITE = '#FFFFFF', GOLD = '#C9A64B', TEAL = '#0B4A52', INK = '#14121A', CORAL = '#E8506A', GOLD_THREAD = '#E9B93C';


/** The gloves and pads that go with one of Astra's kits: white padding, rolls and a cuff in the kit's colours. */
const matching = (id: string, base: string, roll: string, pads: string, trim: string): GloveDesign<string> => ({
  id, name: id, line: '', glow: roll, pads: { body: pads, trim },
  base: '#FFF9F1', rolls: [base, roll, base, roll], index: [roll, base, roll], sideBar: true, thumb: '#FFF9F1', thumbTip: roll, ridges: base,
  knuckleBar: { colour: base, badge: roll }, flash: { colour: '#FFF9F1', count: 2, fingers: [1, 2] },
  cuff: { base, bands: [{ at: .05, depth: .013, colour: roll }], strap: base, badge: roll, rim: roll },
});

/** Twenty kits. */
export const WEEKLY_KITS: readonly Kit[] = [
  {
    id: 'imperial', name: 'Imperial', shirt: '#11131B', helmet: '#11131B', trousers: '#1F222D', trim: '#E7B653', number: '#E7B653', glow: '#E7B653', pads: '#11131B',
    gloves: matching('imperial', '#1F222D', '#E7B653', '#11131B', '#E7B653'),
    print: { chest: [], back: [], weekly: { pattern: 'imperial', dyes: ['#11131B', '#1F222D', '#E7B653', '#FFF1BA'] }, leg: [{ shape: 'bar', x: 0, y: .35, w: .042, h: .64, lean: 0, colour: '#E7B653' }, { shape: 'bar', x: .038, y: .31, w: .012, h: .58, lean: 0, colour: '#11131B' }, { shape: 'bar', x: 0, y: .56, w: .115, h: .035, lean: -20, colour: '#FFF1BA' }, { shape: 'bar', x: 0, y: .614, w: .115, h: .035, lean: -20, colour: '#E7B653' }, { shape: 'bar', x: 0, y: .668, w: .115, h: .035, lean: -20, colour: '#FFF1BA' }], number: '#E7B653', numberEdge: '#1F222D', collar: { colour: '#E7B653', inner: '#FFF1BA' }, hem: { colour: '#E7B653', line: '#FFF1BA' } },
  },
  {
    id: 'ghost', name: 'Ghost', shirt: '#FAFAF8', helmet: '#FAFAF8', trousers: '#DDE2E9', trim: '#191E28', number: '#191E28', glow: '#C9D3DE', pads: '#FAFAF8',
    gloves: matching('ghost', '#FAFAF8', '#191E28', '#FAFAF8', '#8493A8'),
    print: { chest: [], back: [], weekly: { pattern: 'ghost', dyes: ['#FAFAF8', '#DDE2E9', '#191E28', '#8493A8'] }, leg: [{ shape: 'bar', x: 0, y: .35, w: .042, h: .64, lean: 0, colour: '#191E28' }, { shape: 'bar', x: .038, y: .31, w: .012, h: .58, lean: 0, colour: '#191E28' }, { shape: 'bar', x: 0, y: .56, w: .115, h: .035, lean: -20, colour: '#FAFAF8' }, { shape: 'bar', x: 0, y: .614, w: .115, h: .035, lean: -20, colour: '#191E28' }, { shape: 'bar', x: 0, y: .668, w: .115, h: .035, lean: -20, colour: '#FAFAF8' }], number: '#191E28', numberEdge: '#FAFAF8', collar: { colour: '#191E28', inner: '#FAFAF8' }, hem: { colour: '#191E28', line: '#191E28' } },
  },
  {
    id: 'sakura', name: 'Sakura', shirt: '#FFB8CE', helmet: '#601634', trousers: '#601634', trim: '#601634', number: '#601634', glow: '#FDF4EA', pads: '#601634',
    gloves: matching('sakura', '#601634', '#FFB8CE', '#601634', '#FFB8CE'),
    print: { chest: [], back: [], weekly: { pattern: 'sakura', dyes: ['#FFB8CE', '#601634', '#FDF4EA', '#D8295B'] }, leg: [{ shape: 'bar', x: 0, y: .35, w: .042, h: .64, lean: 0, colour: '#FDF4EA' }, { shape: 'bar', x: .038, y: .31, w: .012, h: .58, lean: 0, colour: '#FFB8CE' }, { shape: 'diamond', x: 0, y: .56, w: .115, h: .035, lean: -20, colour: '#D8295B' }, { shape: 'diamond', x: 0, y: .614, w: .115, h: .035, lean: -20, colour: '#FDF4EA' }, { shape: 'diamond', x: 0, y: .668, w: .115, h: .035, lean: -20, colour: '#D8295B' }], number: '#601634', numberEdge: '#FFB8CE', collar: { colour: '#601634', inner: '#D8295B' }, hem: { colour: '#601634', line: '#D8295B' } },
  },
  {
    id: 'retro', name: 'Retro 90', shirt: '#17D9D4', helmet: '#3D1989', trousers: '#3D1989', trim: '#FFD529', number: '#3D1989', glow: '#FFD529', pads: '#3D1989',
    gloves: matching('retro', '#3D1989', '#FFD529', '#3D1989', '#17D9D4'),
    print: { chest: [], back: [], weekly: { pattern: 'retro', dyes: ['#17D9D4', '#3D1989', '#FFD529', '#FAF8E9'] }, leg: [{ shape: 'bar', x: 0, y: .35, w: .042, h: .64, lean: 0, colour: '#FFD529' }, { shape: 'bar', x: .038, y: .31, w: .012, h: .58, lean: 0, colour: '#17D9D4' }, { shape: 'chevron', x: 0, y: .56, w: .115, h: .035, lean: 0, colour: '#FAF8E9' }, { shape: 'chevron', x: 0, y: .614, w: .115, h: .035, lean: 0, colour: '#FFD529' }, { shape: 'chevron', x: 0, y: .668, w: .115, h: .035, lean: 0, colour: '#FAF8E9' }], number: '#3D1989', numberEdge: '#FAF8E9', collar: { colour: '#FFD529', inner: '#FAF8E9' }, hem: { colour: '#FFD529', line: '#FAF8E9' } },
  },
  {
    id: 'emerald', name: 'Emerald', shirt: '#00654E', helmet: '#00654E', trousers: '#05352E', trim: '#EFA169', number: '#FFF0CE', glow: '#EFA169', pads: '#05352E',
    gloves: matching('emerald', '#05352E', '#EFA169', '#05352E', '#EFA169'),
    print: { chest: [], back: [], weekly: { pattern: 'emerald', dyes: ['#00654E', '#05352E', '#EFA169', '#FFF0CE'] }, leg: [{ shape: 'bar', x: 0, y: .35, w: .042, h: .64, lean: 0, colour: '#EFA169' }, { shape: 'bar', x: .038, y: .31, w: .012, h: .58, lean: 0, colour: '#00654E' }, { shape: 'diamond', x: 0, y: .56, w: .115, h: .035, lean: -20, colour: '#FFF0CE' }, { shape: 'diamond', x: 0, y: .614, w: .115, h: .035, lean: -20, colour: '#EFA169' }, { shape: 'diamond', x: 0, y: .668, w: .115, h: .035, lean: -20, colour: '#FFF0CE' }], number: '#FFF0CE', numberEdge: '#05352E', collar: { colour: '#EFA169', inner: '#FFF0CE' }, hem: { colour: '#EFA169', line: '#FFF0CE' } },
  },
  {
    id: 'miami', name: 'Miami', shirt: '#FF5197', helmet: '#111D49', trousers: '#111D49', trim: '#39F1EE', number: '#111D49', glow: '#39F1EE', pads: '#111D49',
    gloves: matching('miami', '#111D49', '#39F1EE', '#111D49', '#39F1EE'),
    print: { chest: [], back: [], weekly: { pattern: 'miami', dyes: ['#FF5197', '#111D49', '#39F1EE', '#FFC485'] }, leg: [{ shape: 'bar', x: 0, y: .35, w: .042, h: .64, lean: 0, colour: '#39F1EE' }, { shape: 'bar', x: .038, y: .31, w: .012, h: .58, lean: 0, colour: '#FF5197' }, { shape: 'bar', x: 0, y: .56, w: .115, h: .035, lean: -20, colour: '#FFC485' }, { shape: 'bar', x: 0, y: .614, w: .115, h: .035, lean: -20, colour: '#39F1EE' }, { shape: 'bar', x: 0, y: .668, w: .115, h: .035, lean: -20, colour: '#FFC485' }], number: '#111D49', numberEdge: '#FFC485', collar: { colour: '#39F1EE', inner: '#FFC485' }, hem: { colour: '#39F1EE', line: '#FFC485' } },
  },
  {
    id: 'redline', name: 'Redline', shirt: '#F51735', helmet: '#F51735', trousers: '#101018', trim: '#101018', number: '#FFF6E8', glow: '#A10423', pads: '#F51735',
    gloves: matching('redline', '#101018', '#F51735', '#F51735', '#101018'),
    print: { chest: [], back: [], weekly: { pattern: 'redline', dyes: ['#F51735', '#101018', '#A10423', '#FFF6E8'] }, leg: [{ shape: 'bar', x: 0, y: .35, w: .042, h: .64, lean: 0, colour: '#A10423' }, { shape: 'bar', x: .038, y: .31, w: .012, h: .58, lean: 0, colour: '#F51735' }, { shape: 'bar', x: 0, y: .56, w: .115, h: .035, lean: -20, colour: '#FFF6E8' }, { shape: 'bar', x: 0, y: .614, w: .115, h: .035, lean: -20, colour: '#A10423' }, { shape: 'bar', x: 0, y: .668, w: .115, h: .035, lean: -20, colour: '#FFF6E8' }], number: '#FFF6E8', numberEdge: '#101018', collar: { colour: '#101018', inner: '#FFF6E8' }, hem: { colour: '#101018', line: '#FFF6E8' } },
  },
  {
    id: 'cyclone', name: 'Cyclone', shirt: '#104FF0', helmet: '#104FF0', trousers: '#041C67', trim: '#20EEFC', number: '#F3FFFE', glow: '#20EEFC', pads: '#041C67',
    gloves: matching('cyclone', '#041C67', '#20EEFC', '#041C67', '#20EEFC'),
    print: { chest: [], back: [], weekly: { pattern: 'cyclone', dyes: ['#104FF0', '#041C67', '#20EEFC', '#F3FFFE'] }, leg: [{ shape: 'bar', x: 0, y: .35, w: .042, h: .64, lean: 0, colour: '#20EEFC' }, { shape: 'bar', x: .038, y: .31, w: .012, h: .58, lean: 0, colour: '#104FF0' }, { shape: 'bar', x: 0, y: .56, w: .115, h: .035, lean: -20, colour: '#F3FFFE' }, { shape: 'bar', x: 0, y: .614, w: .115, h: .035, lean: -20, colour: '#20EEFC' }, { shape: 'bar', x: 0, y: .668, w: .115, h: .035, lean: -20, colour: '#F3FFFE' }], number: '#F3FFFE', numberEdge: '#041C67', collar: { colour: '#20EEFC', inner: '#F3FFFE' }, hem: { colour: '#20EEFC', line: '#F3FFFE' } },
  },
  {
    id: 'outlaw', name: 'Outlaw', shirt: '#A9ADB2', helmet: '#19191E', trousers: '#19191E', trim: '#FF650E', number: '#FF650E', glow: '#FF650E', pads: '#19191E',
    gloves: matching('outlaw', '#19191E', '#FF650E', '#19191E', '#FF650E'),
    print: { chest: [], back: [], weekly: { pattern: 'outlaw', dyes: ['#A9ADB2', '#19191E', '#FF650E', '#FFF4DB'] }, leg: [{ shape: 'bar', x: 0, y: .08, w: .104, h: .035, lean: -33, colour: '#FF650E' }, { shape: 'bar', x: 0, y: .137, w: .104, h: .035, lean: -33, colour: '#FF650E' }, { shape: 'bar', x: 0, y: .194, w: .104, h: .035, lean: -33, colour: '#FF650E' }, { shape: 'bar', x: 0, y: .251, w: .104, h: .035, lean: -33, colour: '#FF650E' }, { shape: 'bar', x: 0, y: .308, w: .104, h: .035, lean: -33, colour: '#FF650E' }, { shape: 'bar', x: 0, y: .365, w: .104, h: .035, lean: -33, colour: '#FF650E' }, { shape: 'bar', x: 0, y: .422, w: .104, h: .035, lean: -33, colour: '#FF650E' }, { shape: 'bar', x: 0, y: .479, w: .104, h: .035, lean: -33, colour: '#FF650E' }, { shape: 'bar', x: 0, y: .536, w: .104, h: .035, lean: -33, colour: '#FF650E' }, { shape: 'bar', x: 0, y: .593, w: .104, h: .035, lean: -33, colour: '#FF650E' }], number: '#FF650E', numberEdge: '#19191E', collar: { colour: '#FF650E', inner: '#FFF4DB' }, hem: { colour: '#FF650E', line: '#FFF4DB' } },
  },
  {
    id: 'candy', name: 'Candy', shirt: '#FF94C7', helmet: '#6CDBFF', trousers: '#80479A', trim: '#FFF8DC', number: '#FFF8DC', glow: '#6CDBFF', pads: '#FF94C7',
    gloves: matching('candy', '#FF94C7', '#6CDBFF', '#FF94C7', '#6CDBFF'),
    print: { chest: [], back: [], weekly: { pattern: 'candy', dyes: ['#FF94C7', '#80479A', '#6CDBFF', '#FFF8DC'] }, leg: [{ shape: 'bar', x: 0, y: .35, w: .042, h: .64, lean: 0, colour: '#6CDBFF' }, { shape: 'bar', x: .038, y: .31, w: .012, h: .58, lean: 0, colour: '#FF94C7' }, { shape: 'bar', x: 0, y: .56, w: .115, h: .035, lean: -20, colour: '#FFF8DC' }, { shape: 'bar', x: 0, y: .614, w: .115, h: .035, lean: -20, colour: '#6CDBFF' }, { shape: 'bar', x: 0, y: .668, w: .115, h: .035, lean: -20, colour: '#FFF8DC' }], number: '#FFF8DC', numberEdge: '#80479A', collar: { colour: '#FFF8DC', inner: '#FFF8DC' }, hem: { colour: '#6CDBFF', line: '#FFF8DC' } },
  },
  {
    id: 'solaris', name: 'Solaris', shirt: '#B11D36', helmet: '#540D2B', trousers: '#540D2B', trim: '#FFBE36', number: '#FFBE36', glow: '#FFBE36', pads: '#FFBE36',
    gloves: matching('solaris', '#540D2B', '#FFBE36', '#FFBE36', '#540D2B'),
    print: { chest: [], back: [], weekly: { pattern: 'solaris', dyes: ['#B11D36', '#540D2B', '#FFBE36', '#FF6843'] }, leg: [{ shape: 'bar', x: 0, y: .35, w: .042, h: .64, lean: 0, colour: '#FFBE36' }, { shape: 'bar', x: .038, y: .31, w: .012, h: .58, lean: 0, colour: '#B11D36' }, { shape: 'bar', x: 0, y: .56, w: .115, h: .035, lean: -20, colour: '#FF6843' }, { shape: 'bar', x: 0, y: .614, w: .115, h: .035, lean: -20, colour: '#FFBE36' }, { shape: 'bar', x: 0, y: .668, w: .115, h: .035, lean: -20, colour: '#FF6843' }], number: '#FFBE36', numberEdge: '#540D2B', collar: { colour: '#FFBE36', inner: '#FF6843' }, hem: { colour: '#FFBE36', line: '#FF6843' } },
  },
  {
    id: 'prism', name: 'Prism', shirt: '#5F35DE', helmet: '#5F35DE', trousers: '#1B1057', trim: '#42F9FF', number: '#F3FBFF', glow: '#42F9FF', pads: '#1B1057',
    gloves: matching('prism', '#1B1057', '#42F9FF', '#1B1057', '#FA46DA'),
    print: { chest: [], back: [], weekly: { pattern: 'prism', dyes: ['#5F35DE', '#1B1057', '#42F9FF', '#FA46DA'] }, leg: [{ shape: 'bar', x: 0, y: .35, w: .042, h: .64, lean: 0, colour: '#42F9FF' }, { shape: 'bar', x: .038, y: .31, w: .012, h: .58, lean: 0, colour: '#5F35DE' }, { shape: 'diamond', x: 0, y: .56, w: .115, h: .08, lean: 0, colour: '#FA46DA' }, { shape: 'diamond', x: 0, y: .614, w: .115, h: .08, lean: 0, colour: '#42F9FF' }, { shape: 'diamond', x: 0, y: .668, w: .115, h: .08, lean: 0, colour: '#FA46DA' }], number: '#F3FBFF', numberEdge: '#1B1057', collar: { colour: '#42F9FF', inner: '#FA46DA' }, hem: { colour: '#42F9FF', line: '#FA46DA' } },
  },
  {
    id: 'majesty', name: 'His Majesty',
    shirt: '#FBFAF7', helmet: TEAL, trousers: '#FBFAF7', trim: TEAL, number: TEAL, glow: '#5FC7C4', pads: '#FDFCF4', gloves: 'sterling',
    print: print({ kind: 'mail', scale: '#0E6E70', line: '#FBFAF7', pop: CORAL, side: '#0E5F65', pipe: CORAL }, { number: TEAL, numberEdge: CORAL, collar: { colour: TEAL, inner: CORAL }, hem: { colour: TEAL, cuff: true, scales: '#2A8C8E', line: CORAL }, shoulder: CORAL, leg: [bar(0, .085, CORAL), bar(0, .055, '#0E5F65')] }),
  },
  {
    id: 'rambla', name: 'La Rambla',
    shirt: '#17439B', helmet: '#123680', trousers: '#143C8C', trim: '#F3C531', number: '#F7CF3E', glow: '#5B86FF', pads: '#FDFCF4', gloves: 'midnight',
    print: print({ kind: 'paving', stripe: '#A3143F', edge: '#F3C531' }, { number: '#F9D24A', numberEdge: '#0C2257', collar: { colour: '#F3C531', inner: '#A3143F' }, hem: { colour: '#F3C531', cuff: true, line: '#A3143F' }, leg: piped('#A3143F', '#F3C531') }),
  },
  {
    id: 'devils', name: 'Rage Devils',
    shirt: '#CF1020', helmet: INK, trousers: '#F6F3EC', trim: WHITE, number: WHITE, glow: '#FF5A5A', pads: '#FDFCF4', gloves: 'sterling',
    print: print({ kind: 'knit', dark: '#C60E1E' }, {
      chest: [{ shape: 'bar', x: 0, y: .39, w: .042, h: .13, lean: 0, colour: WHITE }, { shape: 'bar', x: 0, y: .39, w: .03, h: .124, lean: 0, colour: INK }, { shape: 'bar', x: 0, y: .386, w: .008, h: .116, lean: 0, colour: GOLD_THREAD }],
      number: WHITE, numberEdge: INK, collar: { colour: WHITE, edges: ['#CF1020', INK] }, hem: { colour: WHITE, cuff: true, ring: GOLD_THREAD, tip: INK },
      shoulder: [{ to: .16, colour: GOLD_THREAD }, { to: 1.2, colour: INK }, { to: 1.45, colour: WHITE }, { to: 1.85, colour: '#CF1020' }, { to: 2.1, colour: WHITE }],
      leg: [bar(0, .085, '#CF1020'), bar(0, .055, INK)],
    }),
  },
  {
    id: 'vendetta', name: 'Vendetta',
    shirt: '#C8141F', helmet: INK, trousers: '#F6F3EC', trim: INK, number: WHITE, glow: '#FF3B3B', pads: '#FDFCF4', gloves: 'carbon',
    print: print({ kind: 'cut', stripe: INK, blade: WHITE }, { number: WHITE, numberEdge: INK, collar: { colour: INK, inner: '#C8141F' }, hem: { colour: INK, cuff: true, line: WHITE }, leg: piped(INK, '#C8141F') }),
  },
  {
    id: 'oktober', name: 'Oktober',
    shirt: '#CB0A24', helmet: '#F6F3EC', trousers: '#C00A22', trim: WHITE, number: WHITE, glow: '#FF6B6B', pads: '#FDFCF4', gloves: 'sterling',
    print: print({ kind: 'ribs', dark: '#A00A1C' }, { number: WHITE, collar: { colour: WHITE, inner: GOLD }, hem: { colour: WHITE, cuff: true, line: GOLD }, shoulder: WHITE, leg: piped(WHITE, GOLD) }),
  },
  {
    id: 'gunpowder', name: 'Gunpowder',
    shirt: '#E0101F', helmet: '#E0101F', trousers: '#F8F5EF', trim: '#13264F', number: WHITE, glow: '#FF6A5A', pads: '#FDFCF4', gloves: 'sterling',
    print: print({ kind: 'powder', sleeve: '#FBF9F4', grain: '#E0101F', dark: '#B30A17' }, { number: WHITE, numberEdge: '#13264F', collar: { colour: WHITE, inner: '#13264F' }, hem: { colour: '#13264F', cuff: true, line: '#E0101F' }, leg: piped('#E0101F', '#13264F') }),
  },
  {
    id: 'metal', name: 'Heavy Metal',
    shirt: '#B30D1C', helmet: '#B30D1C', trousers: '#A60B19', trim: '#EBC04F', number: '#F3CC62', glow: '#FFB04A', pads: '#FDFCF4', gloves: 'sterling',
    print: print({ kind: 'strings', line: '#EBC04F', glow: '#7E0611' }, { number: '#FFDA78', numberEdge: '#5E030B', collar: { colour: '#EBC04F', inner: '#B30D1C' }, hem: { colour: '#EBC04F', cuff: true, line: '#7E0611' }, leg: [bar(-.02, .008, '#EBC04F'), bar(0, .008, '#EBC04F'), bar(.02, .008, '#EBC04F')] }),
  },
  {
    id: 'blueblood', name: 'Blue Blood',
    shirt: '#0B46B8', helmet: '#0A3FA8', trousers: '#0A3FA8', trim: WHITE, number: WHITE, glow: '#5C9BFF', pads: '#FDFCF4', gloves: 'glacier',
    print: print({ kind: 'check', dark: '#06297A', light: '#5E93F2', fine: '#2F68DB' }, { number: WHITE, numberEdge: '#06297A', collar: { colour: WHITE, inner: '#D9243B' }, hem: { colour: WHITE, cuff: true, line: '#D9243B' }, leg: piped(WHITE, '#06297A') }),
  },
];

/** Twenty-one bats. */
export const WEEKLY_BATS: readonly Bat[] = [
  { id: 'laced', name: 'Laced', grip: '#FF4B3E', glow: '#FF4B3E' },
  { id: 'panther', name: 'Panther', grip: '#7A28D8', glow: '#7A28D8' },
  { id: 'undisputed', name: 'Undisputed', grip: '#8E0820', glow: '#8E0820' },
  { id: 'phoenix', name: 'Phoenix', grip: '#FF6517', glow: '#FF6517' },
  { id: 'dragonfire', name: 'Dragonfire', grip: '#E43727', glow: '#E43727' },
  { id: 'fullthrottle', name: 'Full Throttle', grip: '#FF2939', glow: '#FF2939' },
  { id: 'mwah', name: 'Mwah', grip: '#E2A536', glow: '#E2A536' },
  { id: 'hyperdrive', name: 'Hyperdrive', grip: '#FFDA00', glow: '#FFDA00' },
  { id: 'micdrop', name: 'Mic Drop', grip: '#FFD21E', glow: '#FFD21E' },
  { id: 'spartan', name: 'Spartan', grip: '#C6382D', glow: '#C6382D' },
  { id: 'kraken', name: 'Kraken', grip: '#6134B0', glow: '#6134B0' },
  { id: 'samurai', name: 'Samurai', grip: '#B91038', glow: '#B91038' },
  { id: 'phantom', name: 'Phantom', grip: '#5C41A8', glow: '#5C41A8' },
  { id: 'trident', name: 'Trident', grip: '#008DAA', glow: '#008DAA' },
  { id: 'glitch', name: 'Glitch', grip: '#20E7BF', glow: '#20E7BF' },
  { id: 'flex', name: 'Flex', grip: '#E5162F', glow: '#E5162F' },
  { id: 'threesixty', name: '360°', grip: '#000000', glow: '#3FD9B4' },
  { id: 'ace', name: 'Ace', grip: '#CA1233', glow: '#CA1233' },
  { id: 'koi', name: 'Koi', grip: '#FF531B', glow: '#FF531B' },
  { id: 'supernova', name: 'Supernova', grip: '#9558FF', glow: '#9558FF' },
  { id: 'aura', name: '+1000', grip: '#2B5BFF', glow: '#2B5BFF' },
];
