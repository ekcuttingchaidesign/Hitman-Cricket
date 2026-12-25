# Sling bowler, second action

`EXPRESS_ACTION_V3`, drawn by `rapidPose` in `src/entities/rapidFast.ts` on the machinery of the other fast bowlers (`studyPose` in `fastBowling.ts`). Read from two slow-motion clips of one man, neither in the repository: the first has the front and the side of the same ball next to each other, so depth is seen, not estimated; the second is closer, from the front.

Both clips change speed as he goes, so their frames give the poses and the order, and the times are ours, on the match's clock: a step every 112 ms, back foot to release in 206 ms, front foot to release in 77.

| Time | Frame of the first clip | Motion |
| --- | --- | --- |
| to 223 ms | to 31 | Sprints in leaning forward, both arms pumping |
| 351 ms | 53 | Ball up beside his head, coming upright |
| 414 ms | 61 | Right knee driven up to the hip, both hands together by his chin |
| 430 ms | 63 | Takes off from the left foot |
| 515 ms | 71 | Top of the leap, both boots over half a metre up, the left arm in front of his face |
| 634 ms | 83 | Back foot down, leaning back, the front arm going up |
| 664 ms | 93 | Front arm straight up, front knee high |
| 678 to 704 ms | 97 to 105 | Front leg thrown out ahead at hip height |
| 763 ms | 123 | Front foot braces, both arms level |
| 840 ms | 147 | Release, high and straight, leaning to his left |
| 950 ms | 174 | Folded until his back is level |
| 1,085 to 1,140 ms | 202 to 212 | Front arm straight up behind him |
| 1,140 ms | 212 | Back foot through and down |
| from 1,330 ms | 266 | Runs on low and pulls up |

He sets off 430 ms before the run-up's clock (`RAPID_LEAD`). The first steps, and the pull-up at the end, are ours.

The front arm is near straight from its top until after the ball, and its elbow is carried round with it: worked out from the arm's own path, so the arm never rolls about itself, which reads as a twist. The front knee is held up on top of the leg while it is thrown out level (`kneeLift`), as in the clip: pointed ahead, like every other knee, it fell out sideways.

The leap is drawn a little higher than the clips', as the owner asked. Two things differ from them. The bowling arm is one straight arm's circle from the hip to after the ball, since a bent arm that straightens is a throw. And it hangs a little wider of the hip in the leap than his does, as our sleeves and trousers are thicker.

He shares the sling bowler's overs turn about with the first action (`DeliveryGenerator.slingVersion`): in Super10 the first bowls the fifth and he the ninth, in a Marathon every other sling over is his, and Super Knockout's one is a coin off the seed, the same for everyone in the room. `?slingv=1` or `2` keeps to one: `?mode=marathon&express=1&slingv=2` shows him from the first over of a Marathon.

```sh
npx vitest run --dir tests rapid-fast
node scripts/fast-bowler-clearance.mjs over rapid
node scripts/fast-bowler-clearance.mjs round rapid
```
