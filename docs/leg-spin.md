# Leg-spinner

`SPIN_ACTION_V3`, drawn by `legSpinPose` in `src/entities/legSpin.ts` on the fast bowlers' machinery (`studyPose` in `fastBowling.ts`). Read from a slow-motion clip filmed from the batter's end; the clip is not in the repository. Frame `f` is `(f - 12) * 8` ms, so the ball leaves on frame 117 at 840 ms, like every other action, and all but the first step of the clip's walk in fits. Depth is an estimate, since the clip has one view. The start from standing and the last steps are ours.

| Time | Frame | Motion |
| --- | --- | --- |
| 0 ms | 12 | Both hands together at the chest, the left foot about to come through |
| 336 ms | 54 | Elbow out at the shoulder, wrist curled so the ball sits by his ear; left elbow low, palm up |
| 464 ms | 70 | Hops off the left foot |
| 512 ms | 76 | The hands meet again at his collar, in the air |
| 568 ms | 83 | Right foot lands, side-on |
| 624 ms | 90 | Deep crouch, left arm up |
| 752 ms | 106 | Left boot flat, the arm coming up straight behind him |
| 840 ms | 117 | Release, leaning well to his left |
| 1,024 ms | 140 | Right boot above his hips, left arm flung up behind |
| 1,208 ms | 163 | Right boot lands |
| 1,424 ms | 190 | Walks off to his left |

The curl is a wrist bend (`wrists` in the study, `Figure.pace.wrists`), which no other bowler uses; it is straight again before the arm comes over.

The clip's arm is a little bent as it comes up. Ours is straight, by the rule for every bowler (`tests/bowling-arm.test.ts`).

He is the spinner's first action, in about half his overs (`spinVersionOf`), in place of the one that shared the fast bowler's style; the off-spinner (`docs/off-spin.md`) has the rest. `?spinv=1` puts him in all of them.

```sh
npx vitest run --dir tests leg-spin
node scripts/fast-bowler-clearance.mjs over spin
node scripts/fast-bowler-clearance.mjs round spin
```
