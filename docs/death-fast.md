# Death bowler

`DEATH_ACTION_V2`, drawn by `deathPose` in `src/entities/deathFast.ts` on the fast bowlers' machinery (`studyPose` in `fastBowling.ts`). Read from two slow-motion clips of one action, both from the batter's end; the clips are not in the repository. In the first a frame is 8 ms of play and the ball leaves on frame 167. The second is closer and slower, 3.35 ms a frame, and the ball leaves on frame 438. Both put the release at 840 ms, like every other action, and they agree on the rest to a few hundredths of a second. Depth is an estimate, since neither is from the side, and the last steps are ours.

| Time | First clip | Second clip | Motion |
| --- | --- | --- | --- |
| −480 to 20 ms | 2 to 65 | 44 to 193 | Runs in, a step every 115 ms, both hands on the ball at his belly |
| 237 ms | 92 | 258 | The ball arm swings out to the side, straight, level with his shoulder |
| 344 ms | 105 | 290 | The ball up over his head, the other arm straight out at the batter, right knee up |
| 432 ms | 116 | 316 | Leaps off the left foot, the arm waiting up there |
| 518 ms | 127 | 342 | On the right foot, still open to the batter |
| 592 ms | 136 | 364 | The ball arm starts forward and down, the left arm goes up |
| 648 ms | 143 | 381 | Front leg lifted high in front, sole to the batter |
| 750 ms | 156 | 411 | Front foot, the arm level behind him |
| 840 ms | 167 | 438 | Release, from a high arm, leaning to his left |
| 1,000 ms | 187 | 486 | Folded right over, back leg and left arm up behind |
| 1,126 ms | 203 | 523 | Right foot lands |
| 1,400 ms | 237 | | Runs on, the right arm flung out wide |

His run is longer than the run-up's 840 ms holds, so he sets off 216 ms before it (`DEATH_LEAD`, `Bowler.lead`): the wait for his ball is that much longer, and the release, the flight and the timing are everybody's. A fist at the chin in the clips is a straight arm seen end on.

The table is on the clips' clock. In the game he is played 1.25 times as fast about the release (`rate`), so a mark at `t` comes at `840 + (t - 840) / 1.25`.

The clips' arm bends as it comes down in front of him, and ours a little. From his hip, round behind and over to the ball, ours is straight, by the rule for every bowler (`tests/bowling-arm.test.ts`).

It bowls all the death bowler's overs, Super10's eighth and tenth and the Super Knockout's last, in place of `DEATH_ACTION`, which only the viewers show. `?deathv=1` draws it on the fast bowler's balls in any mode; the balls are unchanged.

```sh
npx vitest run --dir tests death-fast
node scripts/fast-bowler-clearance.mjs over death
node scripts/fast-bowler-clearance.mjs round death
```
