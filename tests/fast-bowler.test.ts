import { describe, expect, it } from 'vitest';
import { Box3, Group, Vector3 } from 'three';
import { ACTION_MS, Bowler, PACE_ACTION, SEAM_ACTION } from '../src/entities/Bowler';
import { BUILD, SPINE } from '../src/entities/Cricketer';
import { SEAM, seamFlight } from '../src/entities/fastBowling';
import { GAME } from '../src/config/gameplay';
import { ballPosition, drawnAt } from '../src/game/DeliveryTrajectory';
import type { Delivery } from '../src/game/types';

function fast() {
  const b = new Bowler();
  b.action(SEAM_ACTION);
  b.reset();
  return b;
}

/** A time on the clip's own clock, on the match's: he is bowled 1.2 times as fast (`hurried`). */
const clock = (ms: number) => GAME.runupMs + (ms - GAME.runupMs) / 1.2;

describe('Regular pace', () => {
  it('gathers high, drives the front arm, braces and folds over the planted leg', () => {
    const b = fast();
    const pose = (ms:number) => { b.animate(ms); return b.figure.inspect(); };
    const bound = pose(SEAM.bound);
    expect(bound.hands[1][1]).toBeGreaterThan(bound.chest[1]+.45);
    expect(bound.feet[1][1]).toBeGreaterThan(.32);
    const point = pose(SEAM.point);
    expect(point.hands[0][1]).toBeGreaterThan(1.98);
    expect(point.hands[1][1]).toBeLessThan(point.hip[1]);
    expect(point.feet[0][1]).toBeGreaterThan(.4);
    expect(pose(SEAM.brace).hands[1][2]).toBeGreaterThan(.54);
    const release = pose(SEAM.release);
    expect(release.legReach[0]).toBeGreaterThan(.98);
    expect(release.shoulders[1][1]).toBeGreaterThan(release.shoulders[0][1]+.055);
    expect(release.hands[0][1]).toBeLessThan(release.chest[1]);
    const fold = pose(SEAM.fold);
    expect(fold.hands[1][0]).toBeGreaterThan(.15);
    expect(fold.chest[2]).toBeLessThan(-.36);
    const trail = pose(SEAM.trail);
    expect(trail.armReach[0]).toBeGreaterThan(.94);
    expect(trail.feet[0][1]).toBeGreaterThan(.45);
  });

  it('runs in on one line, without swaying from side to side', () => {
    const b=fast(), head=new Vector3(), xs:number[]=[], hips:number[]=[];
    for(let t=0;t<=498;t+=5){
      b.animate(t);b.root.updateMatrixWorld(true);
      xs.push(b.figure['head'].getWorldPosition(head).x);
      hips.push(b.figure['posed'].yaw-Math.PI);
    }
    expect(Math.max(...xs)-Math.min(...xs)).toBeLessThan(.015);
    expect(Math.max(...hips.map(Math.abs))).toBeLessThan(.1);
  });

  it('runs in with even steps, a level body and the opposite arm to each leg', () => {
    const b=fast(), landed:number[]=[], heights:number[]=[], up=[false,false];
    for(let t=0;t<=512;t++){
      b.animate(t);
      const p=b.figure['posed'], feet=[p.leftFoot,p.rightFoot], hands=[p.leftHand,p.rightHand];
      heights.push(p.hip.y);
      feet.forEach((f,i)=>{
        if(f.y>.12) up[i]=true;
        if(!up[i] || f.y>.0725) return;
        up[i]=false; landed.push(t);
        // Forward is -z: the other hand is the one in front, until both gather for the leap.
        if(t<SEAM.gather) expect(hands[1-i].z).toBeLessThan(hands[i].z-.2);
      });
    }
    expect(landed).toHaveLength(4);
    expect(Math.abs((landed[2]-landed[1])-(landed[1]-landed[0]))).toBeLessThan(12);
    expect(Math.max(...heights)-Math.min(...heights)).toBeLessThan(.045);
  });

  it('keeps both delivery plants fixed in world space and the front boot behind the line', () => {
    const b=fast();
    for (const [i,start,end] of [[1,SEAM.back+1,Math.floor(clock(654))],[0,SEAM.brace+1,Math.floor(clock(916))],[1,SEAM.land+1,Math.floor(clock(1150))]]) {
      b.animate(start);
      const shoe=b.figure['legs'][i].end;
      const plant=shoe.getWorldPosition(new Vector3());
      if (i===0) expect(new Box3().setFromObject(shoe,true).min.z).toBeGreaterThan(18.7-GAME.creaseZ);
      for(let ms=start;ms<=end;ms++){
        b.animate(ms);
        expect(plant.distanceTo(shoe.getWorldPosition(new Vector3()))).toBeLessThan(1e-6);
      }
    }
  });

  it('keeps the ball on the fingers up to release and carries the arm straight through it', () => {
    expect(SEAM.release).toBe(GAME.runupMs);
    const b=fast();
    for(let t=735;t<=918;t++) {
      b.animate(t);
      expect(b.figure.inspect().armReach[1]).toBeGreaterThan(.997);
      expect(b['ball'].visible).toBe(t<SEAM.release);
    }
    const angle = (t:number) => {
      b.animate(t);
      const p=b.figure.inspect();
      const axis=new Vector3(...p.hands[1]).sub(new Vector3(...p.shoulders[1]));
      return Math.atan2(-axis.z,axis.y);
    };
    expect(angle(840)-angle(820)).toBeGreaterThan(.45);
    expect(angle(860)-angle(840)).toBeGreaterThan(.45);
  });

  it('hands over at the measured point on either side, with the original bounce and batting target', () => {
    const b=fast(), holder=new Group();
    holder.add(b.root);
    for (const round of [true,false]) for (const mirror of [1,-1]) {
      b.round(round);
      holder.scale.x=mirror;
      holder.updateMatrixWorld(true);
      b.animate(501);
      const before=b.figure.inspect();
      const hand=b.releaseOrigin();
      expect(b.figure.inspect()).toEqual(before);
      hand.x*=mirror;
      b.runup(1);
      expect(b.releasePoint().distanceTo(hand)).toBeLessThan(1e-6);
      const d={round,baseTargetX:-.28,finalTargetX:.15,bounceZ:GAME.bounceZ,rise:GAME.rise} as Delivery;
      const first=seamFlight(d,0,hand);
      expect(hand.distanceTo(new Vector3(first.x,first.y,first.z))).toBeLessThan(1e-6);
      for(const t of [(GAME.releaseZ-d.bounceZ)/(GAME.releaseZ-GAME.contactZ),1,1.1]) {
        expect(seamFlight(d,t,hand)).toEqual(round?drawnAt(d,t,hand.x):ballPosition(d,t));
      }
    }
  });

  it('retains segment lengths, continuous joints and shoe clearance at 1 ms intervals', () => {
    const b=fast();
    let gap=0,error=0,lowest=Infinity;
    const last=b.figure.inspect();
    for(let t=0;t<=ACTION_MS;t++){
      b.animate(t);
      const p=b.figure.inspect();
      error=Math.max(error,Math.abs(new Vector3(...p.chest).distanceTo(new Vector3(...p.hip))-SPINE));
      for(const i of [0,1]){
        const [u,l]=p.armLengths[i], [th,sh]=p.legLengths[i];
        error=Math.max(error,Math.abs(u-BUILD.upperArm),Math.abs(l-BUILD.foreArm),Math.abs(th-BUILD.thigh),Math.abs(sh-BUILD.shin));
        for(const k of ['hands','feet','knees','elbows'] as const) {
          gap=Math.max(gap,new Vector3(...p[k][i]).distanceTo(new Vector3(...last[k][i])));
          last[k][i]=p[k][i];
        }
        lowest=Math.min(lowest,new Box3().setFromObject(b.figure['legs'][i].end,true).min.y);
      }
    }
    expect(gap).toBeLessThan(.036);
    expect(error).toBeLessThan(1e-6);
    expect(lowest).toBeGreaterThan(.004);
  });

  it('brings the lead arm down in one sweep after the ball, the elbow never springing back up', () => {
    const b=fast();
    let low=Infinity;
    for(let t=SEAM.trail;t<=1390;t+=5){
      b.animate(t);
      const p=b.figure.inspect(), elbow=p.elbows[0][1]-p.shoulders[0][1];
      expect(elbow).toBeLessThan(low+.004);
      low=Math.min(low,elbow);
      if(t>=1307) expect(elbow).toBeLessThan(-.15);
    }
  });

  it('restores the original figure on a change to spin', () => {
    const b=fast(), baseline=new Bowler();
    b.animate(810);
    for(const player of [b,baseline]){
      player.spinner(true);
      player.action(PACE_ACTION);
      player.animate(630);
      player.figure.drape();
    }
    expect(b.figure.inspect()).toEqual(baseline.figure.inspect());
    expect(b.figure['head'].scale.x).toBe(1);
    expect(b.figure['grips'][1]?.visible).toBe(false);
    expect(b.releasePoint()).toEqual(baseline.releasePoint());
  });
});
