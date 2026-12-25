# Left-arm fast bowling action

`LEFT_ARM_ACTION`, drawn by `leftArmPose` in `src/entities/leftArmFast.ts` on the same machinery as the right-armer (`studyPose` in `fastBowling.ts`). Read from a front-on slow-motion clip at 24 frames a second; the clip is not in the repository. Frame `f` is `(f - 83) * 8` ms, so the ball leaves on frame 188 at 840 ms, like every other action. Depth is an estimate, since the clip has one view. The start from standing and everything after 1,240 ms are ours.

| Time | Frame | Motion |
| --- | --- | --- |
| 280 ms | 118 | Ball lifted beside the head, the right hand still low |
| 416 ms | 135 | Takes off, both hands by the face |
| 488 ms | 144 | Top of the jump, hips about 23 cm above the run, both boots off the ground |
| 568 ms | 154 | Right arm straight up, ball dropping past the chest |
| 600 ms | 158 | Left foot plants |
| 760 ms | 178 | Right boot braces |
| 840 ms | 188 | Release, the body fallen well away to his right |
| 936 ms | 200 | Deep fold, the left arm down by the front shin |
| 1,064 ms | 216 | Right arm flung up behind |

The tracks are written as a right-armer's and mirrored at the end. `Cricketer.paceBuild(on, leftArm)` puts the grip on the left hand, and `Bowler.action` moves the ball there. Round the wicket he keeps a wider lane, because his front arm swings down on the stumps' side.

He is the fast bowler's second action, in half his overs by the innings' seed and the over (`paceVersionOf`). `?bowlv=2` bowls him in all of them.

```sh
npx vitest run --dir tests left-arm fast-bowler
node scripts/fast-bowler-clearance.mjs over left
node scripts/fast-bowler-clearance.mjs round left
```

The times above are the clip's. In the game he is played 1.2 times as fast about the release (`rate`), so a mark at `t` comes at `840 + (t - 840) / 1.2`.
