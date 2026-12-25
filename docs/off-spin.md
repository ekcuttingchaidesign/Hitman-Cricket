# Off-spinner

`SPIN_ACTION_V4`, drawn by `offSpinPose` in `src/entities/offSpin.ts` on the fast bowlers' machinery (`studyPose` in `fastBowling.ts`). Read from a slow-motion clip with two takes of one action, both from the batter's end; the clip is not in the repository. Frame `f` is `(f - 321) * 8` ms, so the ball leaves on frame 426 at 840 ms, like every other action. The first take is 317 frames earlier and gives the end of the follow-through. Depth is an estimate, since both takes are from the one side, and the last steps are ours.

| Time | Frame | Motion |
| --- | --- | --- |
| 0 ms | 321 | Walks in, both hands on the ball at his belly |
| 240 ms | 351 | Left foot down, the hands up by his face, right elbow high |
| 344 ms | 364 | Right knee driven up and out to the side |
| 424 ms | 374 | Hops off the left foot |
| 568 ms | 392 | On the right foot, left arm folded over his head, left knee coming up |
| 664 ms | 404 | Turned past side-on, left arm up, left leg swung out across him |
| 764 ms | 416 | Left boot flat, the arm coming up straight behind him |
| 840 ms | 426 | Release, leaning well to his left |
| 928 ms | 437 | Folds, the right knee coming through bent |
| 1,068 ms | 454 | Right boot lands in front |
| 1,156 ms | 465 | Swung round to his left, the left arm up behind |
| 1,312 ms | 485 | Left boot lands, and he walks off that way |

The clip's arm bends a little on the way up. Ours is straight, by the rule for every bowler (`tests/bowling-arm.test.ts`). His lane is wider than the leg-spinner's (`.52`), as the front leg swings out towards the stumps.

He is the spinner's second action, in about half his overs (`spinVersionOf`), in place of `SPIN_ACTION_V2`. `?spinv=2` puts him in all of them.

```sh
npx vitest run --dir tests off-spin
node scripts/fast-bowler-clearance.mjs over spin2
node scripts/fast-bowler-clearance.mjs round spin2
```
