# Sling bowler, second action

`SLING_ACTION_V2`, drawn by `slingPose` in `src/entities/slingFast.ts` on the machinery of the two fast bowlers (`studyPose` in `fastBowling.ts`). Read from a front-on slow-motion clip at 30 frames a second; the clip is not in the repository. Frame `f` is `(f - 258) * 8` ms, so the ball leaves on frame 363 at 840 ms, like every other action. Depth is an estimate, since the clip has one view. The start from standing and everything after 1,536 ms are ours.

| Time | Frame | Motion |
| --- | --- | --- |
| 296 ms | 295 | Ball low and wide, the left arm starting across |
| 376 ms | 305 | Takes off from the left foot |
| 520 ms | 323 | Side-on in the air, the left foot tucked up behind |
| 592 ms | 332 | Right foot plants across the crease |
| 616 ms | 335 | Left arm straight up, his back showing |
| 732 ms | 349 | Left boot braces |
| 784 ms | 356 | Arm bent, the ball behind his head |
| 840 ms | 363 | Release, the body fallen about forty degrees to his left |
| 1,032 ms | 387 | Right boot kicked up hip high |
| 1,204 ms | 408 | Right boot lands |
| 1,448 ms | 439 | Pulls up in a wide crouch |

The bowling arm is its hand's own track all the way, not a straight arm's circle, because it bends and whips. No over asks for him yet: `?slingv=2` puts him in the sling bowler's overs (`?express=1` brings those on from the first over of a Marathon).

```sh
npx vitest run --dir tests sling-fast
node scripts/fast-bowler-clearance.mjs over sling
node scripts/fast-bowler-clearance.mjs round sling
```
