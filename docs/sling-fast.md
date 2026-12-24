# Sling bowler

`SLING_ACTION_V2`, drawn by `slingPose` in `src/entities/slingFast.ts` on the machinery of the two fast bowlers (`studyPose` in `fastBowling.ts`). Read from a front-on slow-motion clip at 30 frames a second; the clip is not in the repository. Frame `f` is `(f - 258) * 8` ms, so the ball leaves on frame 363 at 840 ms, like every other action. Depth is an estimate, since the clip has one view. The start from standing and everything after 1,536 ms are ours.

| Time | Frame | Motion |
| --- | --- | --- |
| 296 ms | 295 | Ball low and wide, the left arm starting across |
| 376 ms | 305 | Takes off from the left foot |
| 520 ms | 323 | Side-on in the air, the left foot tucked up behind |
| 592 ms | 332 | Right foot plants across the crease |
| 616 ms | 335 | Left arm straight up, his back showing |
| 732 ms | 349 | Left boot braces |
| 760 ms | 353 | Arm level behind him, straight |
| 840 ms | 363 | Release, the body fallen about forty degrees to his left |
| 1,032 ms | 387 | Right boot kicked up hip high |
| 1,204 ms | 408 | Right boot lands |
| 1,448 ms | 439 | Pulls up in a wide crouch |

Before that he runs in as in the clip, the ball low at his right hip and the other arm swinging, over six steps from nearly ten metres back, so he sets off 400 ms before the run-up's clock (`SLING_LEAD`).

The table is on the clip's clock. In the game he is played 1.2 times as fast about the release (`rate`), so a mark at `t` comes at `840 + (t - 840) / 1.2`.

The clip's arm bends behind his head and whips out. The game's does not: from 664 ms, below the shoulder, to well after the ball it is a straight arm's circle, since a bent arm that straightens is a throw. He is the sling bowler's first action, and shares his overs turn about with the second (`rapid-fast.md`), in place of the old action (`EXPRESS_ACTION`, kept only in the viewers to compare). `?express=1` brings them on from the first over of a Marathon.

```sh
npx vitest run --dir tests sling-fast
node scripts/fast-bowler-clearance.mjs over sling
node scripts/fast-bowler-clearance.mjs round sling
```
