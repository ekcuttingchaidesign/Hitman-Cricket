import { describe, expect, it } from 'vitest';
import { Box3, Vector3 } from 'three';
import { ADVANCE, GAME } from '../src/config/gameplay';
import { Batter, CHARGE_MEETS_AT, CHARGE_ODDS, chargeMeetsAt, chargeSwing, chargeVersionOf, CLIP_VERSION } from '../src/entities/Batter';
import { STEP_OUT, STEP_OUT_CONTACT_MS, STEP_OUT_FINISH_MS, STEP_OUT_MEETS_AT, STEP_OUT_STRANDED_MS, STEP_OUT_TOTAL_MS } from '../src/entities/stepOut';

const LINES = [-.17, 0, .17], HEIGHTS = [.577, .524];
const charge = (x = 0, y = .577) => {
  const batter = new Batter(); batter.reset(); batter.prepare(1); batter.update(0);
  batter.swing('COVER_LONG_OFF', 0, x, y, GAME.contactZ + STEP_OUT_MEETS_AT, true, false, false, false, CLIP_VERSION);
  return batter;
};
const at = (batter: Batter, ms: number) => { batter.update(ms); batter.root.updateMatrixWorld(true); return batter.inspect(); };
/** On the ground, not in the rig, which goes down the pitch with him. */
const ground = (batter: Batter, p: readonly number[]) => p[2] + batter.root.position.z - GAME.stanceZ;

describe('the charge over cover, version two', () => {
  it('is played seven times in ten, the first version the other three', () => {
    expect(CHARGE_ODDS).toEqual({ 1: .3, 2: .7 });
    let second = 0; const n = 20000;
    for (let i = 0; i < n; i++) if (chargeVersionOf(i * 7919, i % 120) === 2) second++;
    expect(second / n).toBeGreaterThan(.68); expect(second / n).toBeLessThan(.72);
    expect(chargeVersionOf(42, 7)).toBe(chargeVersionOf(42, 7));
  });
  it('is only the one over cover: the other two charges meet the ball where they did', () => {
    expect(chargeMeetsAt('COVER_LONG_OFF', chargeSwing(2))).toBe(STEP_OUT_MEETS_AT);
    for (const shot of ['STRAIGHT', 'LONG_ON', 'COVER_LONG_OFF'] as const) expect(chargeMeetsAt(shot, chargeSwing(1))).toBe(CHARGE_MEETS_AT);
    for (const shot of ['STRAIGHT', 'LONG_ON'] as const) expect(chargeMeetsAt(shot, CLIP_VERSION)).toBe(CHARGE_MEETS_AT);
  });
  it('hits it with the middle of the flat, opened to cover, without a pause', () => {
    for (const x of LINES) for (const y of HEIGHTS) {
      const batter = charge(x, y), p = at(batter, STEP_OUT_CONTACT_MS);
      expect(batter.strikeAt).toBe(STEP_OUT_CONTACT_MS);
      const met = batter.bat.localToWorld(new Vector3(0, -.55, .059));
      expect(met.distanceTo(new Vector3(x, y, GAME.contactZ + STEP_OUT_MEETS_AT)), `x=${x} y=${y}`).toBeLessThan(.003);
      expect(p.batFace[0]).toBeGreaterThan(.4); expect(p.batFace[1]).toBeGreaterThan(.2); expect(p.batFace[2]).toBeGreaterThan(.7);
      let z = -Infinity;
      for (let ms = STEP_OUT_CONTACT_MS - 8; ms <= STEP_OUT_CONTACT_MS + 8; ms++) { const tip = at(batter, ms).bladeTip[2]; expect(tip - z).toBeGreaterThan(.009); z = tip; }
    }
  });
  it('takes two steps out, and keeps the front heel where it lands', () => {
    for (const x of LINES) {
      const batter = charge(x), stood = at(batter, 0).frontFoot[2];
      expect(ground(batter, at(batter, STEP_OUT.step).frontFoot) - stood).toBeCloseTo(.365, 2);
      expect(ground(batter, at(batter, STEP_OUT.plant).frontFoot) - stood).toBeCloseTo(1, 2);
      const heel = () => batter['legs'][0].shoe.localToWorld(new Vector3(0, -.0725, -.11)), landed = heel();
      for (let ms = STEP_OUT.plant; ms <= STEP_OUT.hold; ms += 4) { at(batter, ms); expect(heel().distanceTo(landed), `x=${x} @${ms}`).toBeLessThan(1e-6); }
    }
  });
  it('finishes with both hands high over the front shoulder, then goes home', () => {
    const batter = charge(), finish = at(batter, STEP_OUT_FINISH_MS);
    expect(finish.grip[1]).toBeGreaterThan(1.85); expect(finish.grip[0]).toBeLessThan(finish.chest[0]);
    expect(finish.downPitch).toBeCloseTo(ADVANCE.stride, 1);
    const home = at(batter, STEP_OUT_TOTAL_MS + 1);
    expect(home.downPitch).toBe(0);
    expect(home.frontFoot[2]).toBeCloseTo(.27, 3);
  });
  it('keeps his joints and gloves together, his boots on top of the turf and nothing jumping', () => {
    for (const x of LINES) for (const beaten of [false, true]) {
      const batter = charge(x); if (beaten) batter.afterBall('down', 200);
      let last: Record<string, Vector3[]> | null = null;
      for (let ms = 0; ms <= (beaten ? STEP_OUT_FINISH_MS + STEP_OUT_STRANDED_MS + 40 : STEP_OUT_TOTAL_MS + 40); ms += 2) {
        const p = at(batter, ms), name = `x=${x} beaten=${beaten} @${ms}`;
        for (const [thigh, shin] of p.legLengths) { expect(thigh, name).toBeCloseTo(.43, 3); expect(shin, name).toBeLessThan(.445); }
        for (const [upper, lower] of p.armLengths) { expect(upper, name).toBeCloseTo(.32, 3); expect(lower, name).toBeLessThan(.345); }
        expect(p.bladeTip[1], name).toBeGreaterThan(.01);
        for (const leg of batter['legs']) expect(new Box3().setFromObject(leg.shoe, true).min.y, name).toBeGreaterThan(.004);
        const now = Object.fromEntries((['knees', 'elbows', 'wrists'] as const).map(joint => [joint, p[joint].map(q => new Vector3(...q).add(new Vector3(0, 0, p.downPitch)))]));
        if (last) for (const joint in now) now[joint].forEach((q, i) => expect(q.distanceTo(last![joint][i]), `${name} ${joint}`).toBeLessThan(.045));
        last = now;
      }
    }
  });
  it('stays down the pitch when he is beaten and stumped', () => {
    const batter = charge(); batter.afterBall('down', 200);
    const out = at(batter, STEP_OUT_FINISH_MS).downPitch;
    for (const ms of [STEP_OUT_FINISH_MS + 200, STEP_OUT_FINISH_MS + STEP_OUT_STRANDED_MS, 2500, 4000]) expect(at(batter, ms).downPitch).toBeCloseTo(out, 6);
    // And is in his crease again for the next one.
    batter.reset(); expect(at(batter, 5000).downPitch).toBe(0);
  });
});
