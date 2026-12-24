# Regular fast bowling action

The standard fast bowler uses `SEAM_ACTION` in `GameScene.express`. The second pace version still plays according to the per-over seed. Spin keeps its existing short approach. Express and death actions keep their own motions. The original `PACE_ACTION` is available for comparison and is still the base for the first spinner.

## Review

Run from the repository root.

```sh
node scripts/fast-bowler-artifact.mjs
node scripts/fast-bowler-artifact.mjs "path/to/bhuvi bowling action.mp4"
npx vitest run --dir tests fast-bowler bowler character-polish super10
```

The first command builds an offline comparison with the original game action. The second also uses FFmpeg to embed silent frames 198–440 of the supplied clip in `artifacts/fast-bowler/Fast Bowler Comparison.html`. Keep that local review file separate from game assets. The preview starts on the release frame. Click Approach and play to see the full action. Use the arrow keys to step through the replay, or Shift and an arrow for one millisecond.

The single front view shows the closing run and delivery in slow motion. Depth and joint angles are estimates. The review aligns the closing strides by pose to the game's 840 ms approach. The opening stance, deceleration and recovery are authored to suit the match clock. The source holds on the last usable frame after 1,230 ms. The game's follow-through continues to 2,240 ms.

| Time | Reference frame | Motion |
| --- | --- | --- |
| 372 ms | 262 | Gather at waist height (the study has it at 330) |
| 460 ms | 294 | Ball rises past the face into the bound |
| 590 ms | 321 | Right foot plants and left knee drives |
| 652 ms | 331 | Lead arm points up, ball drops past the hip |
| 764 ms | 351 | Left boot braces and shoulders unwind |
| 840 ms | 368 | Ball leaves the fingertips |
| 955 ms | 390 | Bowling arm sweeps across the front knee |
| 1,045 ms | 404 | Right foot lands beyond the crease |
| 1,120 ms | 420 | Left arm trails high as the body folds forward |

## Game integration

The times above are the study's. In the game he is played 1.2 times as fast about the release (`rate`), so a mark at `t` comes at `840 + (t - 840) / 1.2`.

`src/entities/fastBowling.ts` samples the two boots in pitch coordinates. The pelvis height is limited by both leg lengths. The trunk turns independently of the feet. Before the bound he runs on one line: the study's side-to-side lean is taken out and its hip and shoulder turn cut to about a third, because it read as a wobble from the batter's end. The run itself is the game's own, not the study's: four even steps 140 ms apart on the study's clock onto the takeoff foot, the opposite arm forward with each, and the hips level to three centimetres. The study stepped unevenly, with the arm and leg of the same side together. The right arm follows a continuous arc through release. After it the lead arm comes down in one sweep, its elbow passing over the arm and round behind him (`lead`); in the study it dipped and sprang back up to the shoulder about 480 ms after the ball. `Cricketer.paceBuild` adjusts the hand and shoe proportions (the study's smaller head is not used) and preserves kit colours. The seamer uses rounded bends from `BendingLimb.ts` and a separate wrist orientation to prevent a flip at the hip.

`Bowler.releaseOrigin()` measures the ball centre in the hand. `seamFlight` puts the drawn ball on its ordinary path within 8 in 100 of the way. Round-the-wicket deliveries keep the game's lateral path from the wider lane. Input, scoring, delivery speed and wicket decisions retain their existing clocks and trajectory.
