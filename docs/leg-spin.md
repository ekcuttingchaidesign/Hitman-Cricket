# Leg-spinner

`SPIN_ACTION_V3`, drawn by `legSpinPose` in `src/entities/legSpin.ts` on the fast bowlers' machinery (`studyPose` in `fastBowling.ts`). Read from a slow-motion clip filmed from the batter's end; the clip is not in the repository. Frame `f` is `(f - 12) * 8` ms, so the ball leaves on frame 117 at 840 ms, like every other action, and all but the first step of the clip's walk in fits. Depth is an estimate, since the clip has one view. The start from standing and the last steps are ours.

| Time | Frame | Motion |
| --- | --- | --- |
| 112 ms | 26 | Both hands at the chest, stepping onto the left foot |
| 336 ms | 54 | Ball curled up beside his right ear, left hand across his chest |
| 464 ms | 70 | Hops off the left foot |
| 568 ms | 83 | Right foot lands, side-on |
| 624 ms | 90 | Deep crouch, left arm up |
| 752 ms | 106 | Left boot flat, the arm coming up straight behind him |
| 840 ms | 117 | Release, leaning well to his left |
| 1,024 ms | 140 | Right boot above his hips, left arm flung up behind |
| 1,208 ms | 163 | Right boot lands |
| 1,424 ms | 190 | Walks off to his left |

The clip's arm is a little bent as it comes up. Ours is straight, by the rule for every bowler (`tests/bowling-arm.test.ts`).

No over has him yet. `?spinv=3` puts him in all the spinner's overs, and `?spin=1` makes every over a spinner's.

```sh
npx vitest run --dir tests leg-spin
node scripts/fast-bowler-clearance.mjs over spin
node scripts/fast-bowler-clearance.mjs round spin
```
