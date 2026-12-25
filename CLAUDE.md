# Hitman Cricket

A browser cricket game: Vite, TypeScript and three.js on the front, Vercel
serverless functions over Upstash Redis behind them. `README.md` is the long
document and explains the game, the boards and the careers; this file is only
the things a session needs to know before it touches anything.

## Telling the owner what to look at

When a change is behind a switch on the link (`?bowlv=2`, `?howout=1`,
`?polish=0`), give the owner the whole link for each one, preview address
and switches together, ready to tap: never the bare switch with "add this to
the link". They test on a phone, and editing an address by hand there is a
nuisance (the owner asked for this on 10 November 2026). One link a line,
with what it shows; where two switches belong together, one link carrying
both.

A branch's preview address is not the branch's name with the team's on the
end: Vercel cuts a long one. It is the first 33 characters of
`hitman-cricket-git-<branch, its slash a dash>`, then a dash and the first
six hex digits of the SHA-256 of `git-<branch>hitman-cricket` (the branch as
it is, slash and all), then `-ek-cutting-chai-design.vercel.app`. For
`claude/confident-faraday-puyn02` that is
`hitman-cricket-git-claude-confide-1142c4-ek-cutting-chai-design.vercel.app`.
Work it out, never guess it: a made-up address ending `-puyn02-ek.vercel.app`
was given to the owner for two days and opened nothing (20 November 2026). A
cloud session cannot open it to check (its proxy turns `vercel.app` away), so
the rule is the check: it gives `…-claude-keen-ha-570be4-…` for
`claude/keen-hamilton-81xri8`, which Vercel's own comment on that branch's
pull request named.

## Going live

`docs/LAUNCH.md` is the running order for shipping the career update: seed the
careers, merge, deploy, rotate the token. Two of its steps cannot be undone,
and one of them takes the leaderboard down while it runs, so follow the order
rather than the summary.

## Production is the default branch

`hitman-cricket.vercel.app` serves `codex/cricket-batting-game`, the
repository's default branch. Feature branches get their own Vercel preview and
their own `preview:`-prefixed database keys, so a change is invisible on the
live URL until it is merged. Development happens on the branch named in the
session prompt, never straight onto the default branch.

## Credentials never enter the repository or the conversation

`KV_REST_API_TOKEN` can write. It belongs in Vercel and in the terminal of
whoever is running a script, and nowhere else — not in a commit, not in a
transcript, not in a screenshot. Where a command in a document needs one,
write `…` and let the reader paste their own. A token that has been seen
should be rotated by the four steps in `docs/LAUNCH.md`.

`KEY_SEAL_SECRET` is the same kind of thing. It is the secret career keys are
sealed with (`sealKey` in `src/server/career-key.ts`): thirty-two random bytes,
base64, set in Vercel — a different value for Production and Preview — and in
the terminal of whoever runs `scripts/key-show.ts`. With it and the database
together somebody holds every key, which is why it lives nowhere else. Make
one in your own terminal and paste it straight into Vercel:

    node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

Changing it later means every key sealed before can no longer be read back
(they still restore: a restore checks the hash, never the seal), so set it once.

## A player id never leaves the store

The player id is the only proof of who is writing — a score, a name, a
Dressing Room save, a password — so it is a secret between a browser and the
store. Anything the store answers about other players carries a handle instead
(`handleOf` in `src/game/handle.ts`: the first sixteen hex digits of a SHA-256
of the id, which cannot be turned back into it): every board row, the career
ladders, the Rivals ranking, and a challenge room, whose answer sits in the
edge cache for anybody holding the link. A browser finds its own row by
hashing its own id (`ownsHandle`), so code that says "is this row you" passes
the real id and lets the comparison hash it. A new answer that names other
players sends handles, never ids; `tests/handle.test.ts` holds the hash to
Node's own.

## Player profiles, the chase, and My profile

Figma section 14, "Player profiles" (node `333:11508`), four lanes; the
README's "Player profiles" is the long version.

- **A, another player**: any named row, podium step or chip on a board opens
  `src/ui/PlayerSheet.ts` over it (`openPlayer` in the HUD), drawn first from
  what the row knew (`PlayerSeed`) and then from `GET /api/profile?handle=`.
  Stats only, the face free on the rung's ground (`groundMarkup`, the colours
  in `src/profile.css`). Your own row opens My profile.
- **B, the chase**: CHASE holds their best (`Chase` in `src/game/chase.ts`,
  `this.chase` in `src/Game.ts`), and `chaseFor` in `board-api.ts` sends the
  handle with the next post of that mode. The intro holds the first ball on
  `bannerUntil`; the chip is `#chase-chip` under the scoreboard; PASSED waits
  for the dead ball and holds on `celebrating`; the end strip is `#chase-strip`,
  which stands in for the player card for a named player. A chase won is let go
  at the next start; one fallen short makes the key CHASE N AGAIN. The store
  judges it again, on runs, and that is what reaches the other player.
  CHASE walks out to the mode's own innings through `inningsOf`, the one map
  from a board's or profile's mode to an innings that board PLAY and My
  Stats' key share too: each had its own, which sent Super10 to Survival and
  let the chase go. In Super10 the chip counts the sixty balls, as the
  Blast's counts thirty (`chipLine`); `profile-check`'s lane T walks it.
- **C, My profile**: `statsSheetMarkup` is the page, still the rail it was (the
  career cards keep `.stats-dot` and `data-slide`, so the rail's wiring is
  unchanged); the hero and ground per mode switch with it. The activity comes
  from `GET /api/profile?player=` when the page opens (`askActivity`), the
  headline is `src/ui/Activity.ts`, and behind it is Notifications on Board
  (below), where WIN IT BACK chases the runs that took it.
  The headline is Rank down, about the player and never who did it, and it
  stands two days at most (`HEADLINE_MS`): a WIN IT BACK innings played to
  its end card takes it down sooner, won or not (`src/game/answered.ts`, kept
  in the browser by handle and mode), and the cover's line goes with it. The
  mode switch is quiet tabs, the badge and the name with the pick underlined
  in its colour (Figma `367:12950`); no figures on them. They run the
  Blast, Super10, the Marathon, Survival (`railStats`), on one line that
  scrolls sideways, the picked one brought into the row.
  The cover's `beaten` line reads the same.
- **D, the bio**: `bioFieldMarkup` in Your details, on the edit only, held to
  `bioProblem` (`src/server/bio-rules.ts`) in the browser and the store, and
  saved only where it changed, so a field drawn before the store answered
  never clears one.

A name runs to fourteen letters, too long for a key or the chip's lines, so
everything that puts their name on one line carries a form without it
(`data-short`: CHASE THEIR 187, OUTLAST THEM, TO BEAT THEIR 48-BALL WIN).
`fitLabels` in `src/ui/Kit.ts` measures the drawn line and swaps it in only
where the name does not fit; their face or name always stands beside it.

Looking is private and acting is public: a view is a count of handles a day
(`seen:<id>:<day>`), never a name; a chase or a pass carries the name, as a
score on a board does. Profiles open by handle; the store keeps handle → id
(`handles`), written on every post, counted innings and name claim. Players
named before it shipped need `scripts/handle-backfill.ts --write` once
(`docs/LAUNCH.md`), or their rows open nothing.

What the profiles are used for is `scripts/profile-report.ts`, read-only:
the store's tally (`profile-view`, `chase-beat`, `chase-short`, `passed`,
raised in `countView` and `afterPost`) beside the looks and events it holds.
The taps are GoatCounter's (`profile-open-…`, `activity-headline`,
`winback-…`), in the README's table.

`scripts/profile-check.mjs` walks all four lanes in a browser against the dev
server: a profile opened off a row, a chase fallen short and one won with the
store putting the beat on the other player's profile, then that player's My
profile, the sheet, the bio and WIN IT BACK in a second browser. It seeds its
own players under new letters each run.

An innings that passed somebody before profiles were live noted nothing, so
their My profile never led with Rank down. `scripts/note-pass.ts "Who went
past" "Who was passed"` writes the one event the store would have (`--mode`
for Survival or the Marathon, `--write` and the passed name typed again to
do it), dated when the innings was posted if that is inside the card's two
days and now otherwise, so the card shows. Run it after the merge: before,
the live site has no profile to show it on.

## Who's around: online and batting

Figma section 23, lane A. A named player's browser checks in with `/api/live`
every couple of minutes while the page is on screen, and at once when an
innings starts or ends (`Presence` in `src/game/live-api.ts`, started in
`startPresence` and told of every phase in `setPhase`); never from a private
window or a build with no board. The store keeps the last check-in under the
handle, with the name checked against the registry (`checkIn` in
`src/server/live-store.ts`), and the list answers handles only, in the edge
cache for half a minute. Around for five minutes; a batting check-in older
than four is only online. No last seen, and nobody can hide yet.

What it looks like is painted, not drawn: `watchLive` (`src/ui/LiveMarks.ts`)
marks every face on the page that names a player (`data-handle`, `data-rival`,
`data-mine`) with a green dot or an amber bat badge, and a profile's photo
ring takes the colour with one line under the name. Boards keep their design
and only gain the mark. Who is around, all of them, is on Rival Matches: the
Around now card and its sheet (`src/ui/AroundNow.ts`), a row opening the
profile over Rival Matches (`playerHost` in the HUD). `scripts/live-check.mjs`
walks it. A check-in is two Redis commands; the list is one per half minute.

## Challenges from a profile

Figma section 23, lanes B to D. A Rival Match room made for one player by
their handle (`StoredInvite` in `src/server/challenge-store.ts`): the host bats
first, the challenge is sent when that innings ends, and only that player can
accept, within a day of it (`ANSWER_MS`). Declined, unanswered or withdrawn, it
closes with no result for anybody (`inviteStateOf`; a link's room still counts
a decline as a loss). Walking out of an accepted chase is a loss there and then
(`walkOut`, `walked` on the player); a host who leaves before the total is set
sends nothing. One challenge going between two players either way round, ten
waiting a sender (`INVITES_OPEN`), a day's wait after a decline, one nudge from
three hours. Nothing in a room is an id: the invite answers with the handle.
Both innings are bowled from the room's code (`roomSeed`), so the chaser faces
the same balls; link rooms keep their own seed. Scores are never hidden.

A chase is over on the ball that passes the setter's total, as well as when
the balls or wickets run out: `ended` takes the total as its `target`, the
store reads it through `chaseTargetOf` and `statusIn` and takes no ball after
it, and the game ends the innings on `targetPassed`. Only a challenge's chase
has a target; the setter and every link room play their innings out. On that
ball the gameplay screen says it (`chaseEndOf` in `src/game/match-end.ts`,
`#chase-end`): TARGET CHASED with the balls to spare, FELL SHORT by how many,
or SCORES LEVEL when sixes and fours decide it. Then the first time each
player opens the settled match (`settle`, the same first look that marks it
seen) its verdict plays over the result (`verdictOf`, `Verdict` in
`src/ui/MatchEnd.ts`, `#verdict`): VICTORY and DRAW open on the two faces
clashing — VICTORY crowns yours with paper, DRAW throws both back level in
silver. DEFEAT is a scene of its own, a sting to bat again on, never the
winner's scene turned round (`renderDefeat`): your face drops in alone, a
big red L is stamped across it with a thud, to its own sound
(`src/assets/defeat.mp3`, a clip the owner supplied, started 0.81s in so
its hit lands with the L; `audio.play('defeat')`, no crowd groan) (a rain cloud was tried first and
looked bad) and it greys and sags, DEFEAT lands
with a thud and its last letter comes loose and hangs, the winner pops up
small in the corner, crowned and laughing, with a line in a bubble (`TAUNTS`,
a roast about the game, never the player, picked off the scores), and WIN IT BACK rises
under it (`winItBack`: a challenge straight back at the winner, the loser
batting first, or a link room's REMATCH; its confirm sheet stands on the
room). The chaser gets it straight off the gameplay
screen, the setter whenever they next open it, from Rival Matches or
Notifications; once a match, never on a second look. Drawn from one clock as
New #1 is; a tap skips. `__cricket.chaseEnd('won' | 'short' | 'level')` puts
up both over a made-up chase. An innings finished here whose last send failed
is held to be sent again (`holdUnsent`) and is not walked out on by
`leftBehind`, which spares a held card that is over.

A challenge is the Blast or Super10, and the room keeps which (`mode`). A
Super10 room's innings is ten overs and five wickets, read off the room's mode
wherever a card is read (`limitsOf` in `ball-string.ts`, `cleanCard` and
`statusOf` in the store); a room with no mode is the Blast's thirty balls and
three wickets, as every link room is. Both sides bat it as Super10 proper —
its ground, kits, field and bowlers (`startMatchInnings`, `plan`) — and it
counts toward the Super10 career as a Blast match counts toward the Blast's.

On screen (`src/game/invite.ts` says what each piece says, in
`tests/invite.test.ts`; `src/ui/ChallengeCards.ts` draws it): CHALLENGE beside
CHASE on a profile, or the one state between the two above CHASE (`footState`);
the confirm sheet with the Blast and Super10 (`SUPER10_CHALLENGES` in
`src/Game.ts`: wherever Super10 is played and there is a board); CHALLENGE on
every row of Around now where a profile's foot would offer it; the card before
the first ball, the setter's with the record between the two in that mode
(`recordIn`, kept on the device per mode) and an aim (`aimFor`, none without
an average of theirs in the mode), the chaser's with the total and that
leaving or closing the game is a loss, Super10's named by its logo on violet;
the coachmarks a first innings or a first Super10 owes wait behind that card
and come up on LET'S BAT (`cardFirst`, `afterCard`); the cover's line
taken by a challenge waiting (`coverChallenge`); the invite sheet, decline with
five seconds of UNDO; ANSWER, NUDGE and AGAIN on Rival Matches rows; CHALLENGE AGAIN on a
settled challenge's result, the same sheet at the same player (a link room's
key is still REMATCH, a new room); the leave
sheets on the pause sheet's keys (`guardLeave`). A challenge innings left by
closing the game is walked out on the next time the list is read
(`leftBehind`). The list is asked again every two minutes on the cover and the
card, and retried when it fails. `scripts/invite-check.mjs` walks both sides
in two browsers, and with `MODE=super10` does it in Super10, the two innings on
one seed.

## Notifications: the bell on Choose a mode

Figma section 23, lane E. A bell beside the avatar on Choose a mode
(`#modes-bell`) opens Notifications (`src/ui/Notices.ts`, `#notices`): All,
Challenges, Results and Board, then NEEDS YOU, TODAY and EARLIER. Nothing new
is stored for it: it is gathered in the browser from the player's rooms and
their profile's activity (`noticesOf` in `src/game/notices.ts`, every case in
`tests/notices.test.ts`), thirty days, newest fifty (`EVENTS_KEPT` is fifty
for it). A challenge waiting on them is NEEDS YOU with ANSWER; theirs being
batted, declined or unanswered (AGAIN) is Challenges; a settled match is a
result with its W, L or D; chased, beaten, surpassed or the top taken is the
Board, with WIN IT BACK. A row opens the room it is about, or the player's
profile over the screen (`playerHost`). Seen is by time, in this browser
(`hitman-notices-seen`): the bell counts what is newer than the last look and
every challenge still waiting, 1 to 9 then 9+ (`unseenCount`, `bellLabel`),
so opening clears the first and answering the second. My profile's Rank down
card opens it on Board (`onActivityOpen`), which replaced the activity sheet
behind it. A challenge waiting that the visit has not shown gets a banner over
the posters with ANSWER for a few seconds (C8, `modesAlert`,
`bannerChallenge`). Never for a player with no name, a private window or a
build with no board (`noticed`). `scripts/notices-check.mjs` walks it.

## The rank hero: the end card's player card

For a named player, once the store has said where the innings left them, the
end card's player card is the rank hero (Figma section 14E, V1): the place
big with a chip under it (UP and how far, NEW for a first row on the board,
or a grey HOLDS), the name and board over a headline (New best 181, Best 181
stands, or a chase's verdict with their name in gold) and a line under it,
then two answers side by side: who the innings surpassed, faces and names,
or the innings itself where it moved nobody; and who is next with what it
takes ("3 runs to surpass"), or Nobody ahead at #1. A chase fallen short has
its near miss the whole width instead (`chaseBarMarkup`). What it says is
`heroView` (`src/game/rank-hero.ts`, every case in `tests/rank-hero.test.ts`),
drawn by `rankHeroMarkup` (`src/ui/RankHero.ts`) into `#card-hero` at the top
of `.ec-player`, and `drawHero` in `src/Game.ts` draws it whenever the card is
offered again or the store answers. While it is up the old rank header, its
line of who was surpassed, the Next row and the chase's strip step aside
(`.has-hero`); they are still written, so guests, private windows, practice
and a Rival Match keep the card as it was, and so does the moment before the
store answers. Its first draw an innings arrives: the place counting from
where it was, the chip popping, the faces sliding in, and for a chase won one
wave of paper from the card's top corners. Player-facing copy says surpassed,
never passed; the store's event kind is still `'passed'`.

## New #1: the top of a board taken

When the store's answer to a post says the innings took the top of a board it
was not the top of before (`tookTheTop`: place 1, was not 1) and somebody was
there to take it from, New #1 plays over the end card before handing back
(Figma section 15, `src/ui/TopSpot.ts`, its view `topSpotView` in
`src/game/top-spot.ts`). Four acts on one clock, about four and a half
seconds: the card steps back and the board's top rows rise in with yours
below them, winding up; your row climbs past every row that stood above it,
flicking each down a place, and takes the top (one soft flash, gold rings, a
shake, the crowd); your face lifts out, a crown drops on, paper fountains up
from both bottom corners under turning rays and crossing spotlights; then the
lockup, #1 in gold foil, TOP OF THE BLAST and by how much, the podium rising
under you. Then #1 flies down on an arc into the rank hero's place figure,
which pops as it lands. A tap, Escape or Enter skips to that last move; under
reduced motion the lockup stands still for a moment. Haptics through the climb,
at the takeover and as the crown lands. A named player's real innings only:
never practice, a Rival Match or a demo, and once an innings. One innings
ends on one celebration at a time, New #1 first: a Level Up the same innings
earned waits for the store's answer to the post and then for New #1
(`levelUpAfter`; one already up has New #1 follow it, `topAfter`), and an
unlock the innings earned never goes up at all: it is noted as seen and
waits in the Dressing Room with its dot and its own UNLOCK key
(`celebrateUnlocks`, which also waits for the answer, a few tries). Every frame is drawn from
the clock, so the motion is the prototype's exactly (claude.ai artifact "New
#1 Celebration").

`?topspot=1` is a row of keys, BLAST, MARATHON and SURVIVAL, putting it up
over a made-up board, counting and sending nothing (`tests/practice.test.ts`
names it), and `__cricket.topSpot('marathon')` does the same for the checks,
with `__cricket.topSpotOpen()` to wait it out. A check that finishes an
innings on a dev server where it may take the top waits for that before it
clicks, or its click is a skip. `scripts/topspot-check.mjs` seeds three rivals
on the Blast board and bats past them with ninety career sixes counted
beforehand, so the innings earns Rage and a Level Up too (the ladder, the
lockup, the hand back to a #1 hero, Level Up after it, no unlock and Rage
waiting in the room, a tap to skip), then an innings under them (the hero, no New
#1), then the preview keys. Start the dev server fresh for it: its player
makes 180, the most a Blast can, so a board that already has one leaves
nobody to take the top from.

## The Weekly Slogger Leaderboard (being built)

The plan is `reports/Weekly leaderboard engagement strategy.md` and the Figma
page "Weekly Leaderboard" (`1356:4879`; the homescreen it lives on is `1702:15180`).
Slice 1, the store, is in: what an innings is worth and how a week adds up is
`src/game/week-race.ts` (each mode's table, best two a day, best five a week,
+2 a finished innings to +100, +25 for a new best once a mode, ties on days
batted, then 100-point innings, then who got there first; every case in
`tests/week-race.test.ts`), kept by `src/server/week-store.ts`. Written in
`api/innings.ts` only when the career counts the innings, never failing it,
and answered back as `week` on the post; read at `/api/board?week=1`
(`&ago=1` or `2`, `&player=` uncached), which settles a closed week on its
first read after Monday 00:02 in India with the token that can write. The
Blast, the Marathon and Super10 only; declared innings and a newcomer's first
three count. Only a name the registry confirms is ranked, and the race's first
innings in a mode sets the best to beat rather than earning the +25.
The crown goes to the best placed who batted on three days with a career a week
old or ten innings deep, once three players are on the board (`settle`,
`CROWN_FROM`): the three days are asked of the winner alone, the owner's call of
25 December 2026. Asked of three players, a week had no Slogger because somebody
else missed a day. No crown says why: `few` (under three on the board) or `days`.
`WEEK_LEFT_OUT` in Vercel is a comma list of player ids kept off the ranking
(the owner's own). A player who claims a name mid-week is ranked from their
next innings; `&player=` takes `&ago=` too, for a closed week's own line.

Slice 2, on screen, is in. The week's card is on Choose a mode, under the
modes (`weekCardMarkup` in `src/ui/WeekBoard.ts`, `#modes-week`, dressed in
`src/modes.css` as the homescreen's design has it: YOU'RE 3RD, the week's
points and what it is to the name above, a bar running to that player's face,
the top three on plinths with the crown on last week's Slogger alone, the time
left, and ALL BOARDS for the boards there always were). It opens the weekly board (`weekBoard` in the HUD), the
leaderboard's own screen (`boardScreenMarkup` with `filters` in place of the
pills) so the podium's fold, rows opening profiles and live marks are the
boards'; its tabs are THIS WEEK, LAST WEEK and 2 WEEKS AGO, a closed week read
only with its Slogger or why there was none, last week's Slogger a banner over
the new week's first two days, the dock the player's place and what one
100-point innings does (`topGain`), and the player's own row or card opening
Your week (S6). What every piece says is `src/game/week-view.ts`, every state
in `tests/week-view.test.ts`; it is fetched by `src/game/week-api.ts`, and
`askWeek` and `openWeek` in `src/Game.ts` draw it.

Slice 3, the week in the game (Figma section R, `1416:5412`), is in. What one
innings does to a week, part by part, is `gainOf` in `week-race.ts` (its
points, the innings it pushed out of the five, the +2, the +25, the net, the
five after it, and why it did not count with the runs that would have); the
store answers it on the post as `gain`, with `was`, the place before, and
`runs`, and a player's standing carries `today`, the day's best two. The chip
under the scoreboard (R4, R6: `weekChip`, `#week-chip`, under a chase's chip)
measures the innings so far against the standing asked for as it starts
(`wouldGain`, `startWeek` and `weekBall` in `src/Game.ts`), for a named player
in the Blast, the Marathon or Super10, a Rival Match in either included (its
innings count toward the career, so the week takes them; the owner's call,
11 December 2026, over leaving them out): never Survival, the tutorial, a
demo or Super Knockout (`raceMode`), and practice says it earns nothing. Red only in the final six hours (`FINAL_HOURS_MS`). A band crossed
that adds to the week pops gold once at the dead ball, after any fifty or
hundred, with one tick in the hand (R5, `weekPopNow`). The pause card's two
boxes (R9, `pauseWeekView`, `#pause-week`) come once the innings is worth 10
points. The end card's widget (R7, R8, `endWeekView`, `#week-end`, under the
score card and above the rank hero) says ADDING TO YOUR WEEK… until the
store answers (twenty seconds at most), then the net figure, each part, the
best five as boxes and the place with how far it moved; a guest's is dashed
green with CLAIM A NAME, and a tap on a named one opens the weekly board. A
Rival Match ends on its room, not the end card, so there the widget stands
under the room's note (`#room-week`, `weekWhere`), for the innings just
batted only. The
cover's widget turns over to the week's line (R3, `coverWeekLine`, `kind:
'week'`), its mini podium in the trophy's place, first in the final hours and
the morning a Slogger is crowned, and a tap on it opens the weekly board.
`scripts/week-check.mjs` walks all of it against the dev server.

Slice 4, the week's end (Figma section P, `1403:5273`, its motion section U,
`1419:5626`), is in. The first time a named player who scored in a closed
week reaches Choose a mode after it, one screen says where they finished
(`weekOverDue` in `src/Game.ts`, once a week, kept in `hitman-week-over`;
what it says `weekEndView` in `week-view.ts`, every case in the tests): the
winner's banner (P2), their batter arms aloft on their kit's colour between
the 2nd's and 3rd's strips, the name slammed in over SLOGGER OF THE WEEK,
SHARE; 2nd and 3rd as a monument (P3, P4), the place a numeral in their kit's
colour with their batter landing beside it and the Slogger under it; 4th
onwards from the crease (P5, P6), their batter from behind with the podium at
the far end and how far off it they were, or how many they beat. The batters
are the game's own renders (`recap-render.ts`, cut out by `dieCut`, now
`src/ui/die-cut.ts`, shared with the recap), in the kit and bat each played
the week in: the store keeps the last look an innings was batted in on the
week's record (`look`), and the settled result carries the podium's
(`src/ui/WeekEnd.ts`, `.wo-*` in `week.css`). A tap skips to the end, Escape
puts it away. No points last week, no screen. `?weekend=1` is a row of keys
(WINNER, 2ND, 3RD, 4TH, 23RD) putting it up over a made-up week in the
player's own kit, remembering nothing; `week-check` walks all five. On a short
screen the batters and the monument are drawn in a smaller unit (`--m`) and
the words keep their size. The end card's widget names who an innings
went past, on a line of its own under the boxes with their faces (`passed` on
the post, the nearest three, `passedLine` in `week-view.ts`): Surpassed Kabir
and 2 more, or Took #1 from Riya at the top; nobody passed, no line.

SHARE on that screen sends a picture (section AC, `1452:7236`;
`src/game/WeekCard.ts`, what it says `weekCard`, in `tests/week-card.test.ts`),
painted in a canvas as the Knockout finish is (`card-paint.ts` is what the two
share) at 1080 by 1918: the winner's banners with their batter at the cover
drive's finish (`WEEK_CARD_POSE`, near enough to read in a chat's thumbnail,
where the screen has the bat aloft), their points, days and which crown it is;
or second's or third's place as a monument in their kit's colour, said in
their name, with nothing of who won and TOP 3 ×N. Fourth onwards has none.
Beat me this week, the site and its QR code are on it, and never a handle. It
is made while the screen plays, off the screen's own renderer, since a phone
will not open its share sheet long after a tap; one that is late asks for the
tap again (`is-again`) rather than saving a file nobody asked for. Saved where
the sheet will not open, WhatsApp's link with the words where no file can leave
the browser (`shareWeek` in the HUD). `?weekend=1` shares a made-up week's;
`PART=share` walks it in `week-check`.

The week on Notifications (section AE, `1456:7826`; `weekNotices` in
`src/game/notices.ts`, every case in `tests/week-notices.test.ts`) is in: four
kinds of row under Board, Weekly Slogger in gold, each a fact with one key and
never one an innings. Kabir surpassed you, with the place they are on; Final
hours: 9 pts to #2, from Sunday 6 PM, only while the place above can still be
won; how last week ended for somebody who scored in it (VIEW, last week's
board; the winner's on gold with SHARE, and second's and third's SHARE too,
since they have a picture); and the new week on its first day, until they bat
in it. PLAY is Choose a mode, a tap on a row the weekly board, whose back key is
Notifications again. SHARE puts the week's end screen up again, which is where
its picture is made ahead of the tap: that screen shows itself only once, and
until this there was no second way to the picture. All of it is worked out in
the browser off what Choose a mode's card asks for and the player's own line
for last week (`&ago=1`, once a visit), but one thing: who went past them is
noted by the store as it happens (`notePass`, `weekpass:<week>`, one a player,
the latest, the nearest 25 under a new place, never failing the innings) and
answered as `passed` on their own standing, by handle, only while that player
is still above them. The words are shorter than the design's so that a row
stays two lines in the game's face. `?weekbell=1` is a row of keys (SUNDAY,
MONDAY, WINNER, 2ND) putting it up over a made-up week; `PART=bell` walks it in
`week-check`.

What the race leaves on a player (Figma section AB, `1450:7086`;
`src/ui/WeekCrown.ts`) is in. For good: a gold pill, 3× SLOGGER OF THE WEEK,
and TOP 3 ×6 beside it, under the rung on My profile and on another player's
(`honoursMarkup`; a count of nought says nothing). `crowns` and `top3` are the
race's own record of a player (`WeekMeta`), carried on `/api/profile`
(`week` on `ProfileStores`; the race out of reach never fails a profile), and
on My profile off the player's standing. For their week only: the gold crown
badge on last week's Slogger's face, at its lower left, painted wherever a face
names them by the pass that paints the online dot (`paintCrown` in
`LiveMarks.ts`), and on their own walk-on card with SLOGGER OF THE WEEK over
the name; never on the weekly board, where the crown is on top already, and
leading during a week earns nothing. Whose it is comes with the week's board
(`reigningSlogger` in `week-api.ts`), so it is on nobody until a visit has
asked for that, and goes two minutes after the week closes. This week is a card
on My profile (`profileWeekView`, `#mp-week-open`): the place, the points and
the best five; it opens the weekly board, whose back key is My profile again
(`onBoardBack`, `leaveBoard` in the HUD). `?crown=1` puts the badge on the
player and a count on every profile, for looking at them. `PART=crown` walks it
in `week-check`.

The weekly board's podium is the top three as batters (`src/ui/WeekPodium.ts`,
Figma P1 and S1 to S5; `podium` on `BoardScreen` in place of the faces): each on
a plinth in their kit's shirt colour, in the kit and bat they last batted in
that week (`look` on the week's row; OG Navy and Plain where none was kept), the
name, points and face over them, last week's Slogger crowned while the week runs
and the week's own once it is settled (`crowned` in `week-view.ts`). First
is in the pull's version three on its way up into the wrap, seen from the
bowler's end (`PODIUM_POSES`, `PULL_V3` in `recap-render.ts`): 480 ms after the
swipe, which is 864 on the study's clock, the moment the owner stopped it at on
23 December 2026. Second is in cover drive version three 225 ms after the swipe,
the long stride with the blade hanging under a high front elbow ("Kohli's"),
which the owner had first for a few hours; the design has the drive's finish for
first and the sky for second. Third is in his guard. They are rendered once the
board is up (`drawPodium`, a second WebGL context let go after), first
place first, and kept for the visit; until then, and where the renderer cannot run, the plinth stands with the name over it. The
board is everybody's copy from the edge and can be a minute old, so the player's
own row is brought up to their standing first (`withStanding`): the dock said #1
over a podium without them. The
What's new story builds its podium out of the same step (`podiumStep`), from
pictures kept for it: `story-batter-1` to `-3`, the winner's banner on its third
card being `story-winner.webp`, the cover drive's finish. A still is framed the
same whatever was drawn before it: the stage's mirroring is worked out before
the first, and he is measured vertex by vertex (`render`), or the first batter
made had his bat cut off at the edge. A short screen draws the whole
podium smaller (`--pu` in `week.css`) so the list shows under it.

Sunday night (Figma section AD, `1454:7239`: AD4, AD7, AD8, AD9) is in. From
11:30 PM in India the chip says only when to finish by, all red (`LATE_CHIP_MS`,
tone `late`). A Test Marathon begun in the week's last 40 minutes or a Super10
in its last 15 (`TAKES_MIN`) is told before its first ball, ahead of the walk-on
and the coachmarks, that it will likely count for next week, with PLAY A BLAST
INSTEAD while a Blast would still be over in time (`weekLateView`, `weekLate` in
the HUD and `src/Game.ts`): once a visit for a mode, a named player's alone,
never a Rival Match, and it stops nobody. For the two minutes after midnight
"this week" is still the closed one in every answer (`weekAgo` in
`week-store.ts` reads `GRACE_MS` behind), and the board, the card on Choose a
mode and the cover say it is closed and that the Slogger is named at 12:02
(`closing`); the board left open draws itself again at each turn
(`watchWeek`). The browser sends when the innings ended (`endedAt`), so one that
ended by 11:59 PM and landed in those two minutes counts for its week. An
innings across midnight is measured against the new week, from 0 (`standingAt`),
and its end card says NEW WEEK and when it ended. Every deadline is said in the
player's own time (`clockTime`), never India's to somebody elsewhere; the tests
name the zone. `?sunday=1` is a row of keys putting each up over a made-up week,
and the card before the first ball needs it under `?debug=1`. `PART=sunday`
walks only this half of `week-check`.

The week has a referee (`src/server/week-guard.ts`, `tests/week-guard.test.ts`).
An innings is worth points only if the store saw it start: the browser says so
as it begins, named or not (`InningsStart` in `src/game/week-start.ts`, begun
in `startWeek`, `POST /api/live` with `start`), trying again every few seconds
through the innings while it does not get through, and the store writes its own
clock down (`weekstart:<mode>:<id>`, a day). `/api/innings` takes that start,
once, and wants a least time a ball (`BALL_FLOOR_MS`, about three fifths of the
quickest the game's clock can bowl, so a start that landed late off a bad signal
still counts). One start open a mode, so they cannot be waited out side by side.
Turned away, only the week's points are withheld, never the career or the
boards: the post's `week` is `{ held: 'unseen' | 'quick' }`, the end card's
widget says +0, not counted, and the store counts it (`week-unseen`,
`week-quick` in `TALLIES`). It is not proof an innings was batted: somebody who
bats a real innings and changes the runs on the way out gets past it. The seed
on the start and the balls on the post, replayed on the server, is the second
phase in the report. An innings' post is given fifteen seconds
(`COUNT_TIMEOUT_MS`), not the four a read gets, and one sent twice is told of
the week what it was told the first time (`answerWeek`, `weekpost:<id>`, ten
minutes): given up on at four seconds and told nothing on the retry, a slow
answer left the end card loading and then empty with the points in the store.
The dev server wants the start but not the time, since the
checks write an innings in seconds; a script that posts an innings for the week
posts its start first (`seed` in `week-check`).

What the race gives is kits and bats (Figma section 12B, `1768:14553`;
`src/game/week-rewards.ts`, every case in `tests/week-rewards.test.ts`):
forty-one of them, twenty kits and twenty-one bats, on the ladder the owner
ranked on 23 December 2026. No week needs a new asset: each has one place on a
ladder that goes on for years. Three ladders (`REWARDS`). **Weeks batted**, on
three days or more, in any order and never set back by a missed week: one for
each of the first ten, then one every second week to the forty-second. **Top
three finishes**, a win among them: nine, from the first to the twentieth.
**Weeks won**: the Champion's six, all six the reigning Slogger's to wear till
Monday and one kept for good for each week won, in order. To add one, put it
on the shelf and give it the next place; to move one, change `WEEKS`, `TOP3` or
`CROWNS` there.

Nothing owned is stored: it is worked out from the three counts every time
(`rewardKept`, `rewardLent`), so taking a week off a cheat (`voidWeek`) takes
back what it brought. The store counts the weeks (`weeks` and `stamped` on
`WeekMeta`, `stampWeek`: on the third day's innings, once a week) and answers
the counts as `rewards` on an innings' `week` and on `&player=`, with `until`
for whoever reigns; the browser keeps its last copy (`week-rewards-store.ts`,
`hitman-week-rewards`), so the room opens with no signal. The count began with
this update: weeks batted before it are not in it. The days are the race's, so
Survival and Super Knockout are not among them.

The kits and bats are `src/game/weekly-shelf.ts`, their ids `WEEKLY_OUTFIT_IDS`
and `WEEKLY_BAT_IDS`; the kits' prints are `src/entities/weeklyPrint.ts` and
`heritagePrint.ts`, painted in code, a texture and no draw call each. They are
in `ALL_OUTFITS` and `ALL_BATS` and never in `OUTFITS` or `BATS`, the career's
shelves. A kit is worn where the room's kits are (never a Test or Super10), a
bat everywhere; a kit's own gloves and pads stand in for the free guard and
give way to one the player picked (`guardWith`). Redline was drawn
as Crimson, which the shelf already had. The fielding side is never in a shirt that could be
taken for his (`shirtsClash`: Redline came up against a side in Crimson).

On screen, WEEKLY is the Dressing Room's fourth tab: the rail is the ladder of
the piece in front, opening on the next one (the reigning Slogger's on their six), the grid key the Weekly Locker
(`src/ui/WeeklyLocker.ts`, `src/weekly-locker.css`): this week's days as
stumps, the three ladders, and the Champion's Locker, first and in gold in the
champion's week. A piece won is on its own shelf too, before what is locked.
One won is an unlock like any other, over the end card on the third day's
innings; a bat's key is EQUIP IT everywhere (it was TAKE IT IN, and PICK IT UP
on the shelf). The Slogger's Monday is the Champion's Locker, once a week
(`weekRewardsDue`, `hitman-champion-locker`), after the week's end screen and
before what else the week brought. An unlock is marked as had only
as it goes up (`playUnlocks`' `up`), never when it is asked for: its pieces take
seconds on a slow phone, and one asked for on Choose a mode landed over the
first ball of an innings begun meanwhile and cost the owner a wicket (24
December 2026). Gone from that screen by then, it is let go unmarked and plays
on the next card, and one still up as an innings starts is put away, what it
had left waiting in the room (`unlocksToRoom`). The tiles are one sheet
(`src/assets/weekly/pictures.webp`, `scripts/weekly-pictures.mjs <dev
server>`): run it again when a piece, the order or the batter's look changes.
`?dressing=1` has keys for it: 6 WEEKS, 3RD DAY, MONDAY and CHAMPION, over
made-up counts. `PART=rewards` walks the third day and the Monday in
`week-check` (`SCALE=1` for a slow machine), the store's counts stood in for,
since its clock cannot be moved.

On the live site `?debug=1` and `?seed=` do nothing (`LIVE_SITE` in
`src/Game.ts`): the debug hooks write an innings ball by ball and it counted, and
a fixed seed is the same balls learnt by heart. They work everywhere else.

Two scripts, for the week something looks wrong, run by the owner.
`scripts/weekly-report.ts` (`--ago 1`, `--top 25`) only reads: the top of a
week, each counted innings with how long it took and what that player usually
makes, marked QUICK or BIG where it is worth a look, and how many innings were
turned away a day; a rise there is honest players losing points.
`scripts/weekly-void.ts "Name"` (`--ago 1`, `--write` and the name typed again)
takes a player off one week for good (`voidWeek`): off its board whatever they
bat after, and a crown comes off their count and goes to nobody. No undo.

## Scripts that write are opt-in

`scripts/career-seed.ts` and `scripts/board-fill.mjs` both refuse to write
without an explicit flag, and both default to the harmless development keys
unless `VERCEL_ENV` says otherwise. Keep that shape for anything new: a script
that touches real players should have to be asked twice.

## Career passwords: the way back players keep

Players did not save their career keys, so a named player sets a password of
their own. The design is Figma section 13, "Career password · user journeys"
(node `303:9720`): five lanes, A to E, every screen coded (A5, D3a).

Nothing about a password is asked before the first ball: the name screen asks
for a name, a kit and a hand, and a new player's gate carries Played before?
top right (`#profile-played`) for a browser that forgot them. When it is asked
for is `src/game/password-nudge.ts`, in `tests/password-nudge.test.ts`:

- **My Stats**, from the first visit, for any named player with none: the Set
  a password card on every card of the rail, under the career card and above
  Road to Hitman (`passwordCardMarkup`, `place: 'stats'`). The career key is
  the last thing on the page.
- **The end of an innings**, once the career passes 50 runs, every mode added
  up (`NUDGE_RUNS`): the same card straight under the score card (and the
  Marathon's batting card), above the board's place and Career stats, with a
  solid orange CREATE A PASSWORD (`cta({ kind: 'solid' })`) so it is never
  taken for PLAY AGAIN. Survival's card is a screen of its own, so the card
  travels to it with the board's strip (`hostStrip`), first in it. Never on practice, a Rival Match, a demo or in a
  private window. The career key no longer stands on the end card at all.
- **The nudge sheet**, after three end cards walked past, then every five,
  never twice a visit (`sheetDue`, counted in `hitman-password-nudge`), and not
  over the stars or an unlock. No hard stop: a player can always bat.

Every way in opens the one sheet (`src/ui/Password.ts`, the `#password-overlay`
in the HUD): password and confirm with SHOW, the rules said live (`ruleStates`)
and again by the store, and an optional security question from eight
(`src/game/password-questions.ts`, kept by position: add on the end, never
reword). A hidden username field holds the name, so Safari and Chrome offer to
save it and the restore sheet's password field fills itself in. Your details,
from the edit key on My Stats, has the password row (`passwordRowMarkup`) that
opens it to change: a blank field keeps what is there.

The rules (`passwordProblem`, `src/server/password-rules.ts`): six or more
characters, not one character over and over, not the commonest few (123456,
abcdef, password, cricket123…), and not the player's name exactly, in any
case: Shashank is refused, Shashank123 is fine.

Kept against the player id (`${SCOPE}passwords`, and the question and its
answer in `${SCOPE}questions`), so every name they hold opens with it, as
salted scrypt hashes (`src/server/career-password.ts`). Answers fold capitals,
spaces and punctuation. Neither is sealed or ever read back. The store says
whether a player has one (`?status=1`, with the question's place) once a load,
after a claim and after a restore; until it answers nothing is asked, so an
outage never nags a player who has one.

Restoring (`src/ui/Restore.ts`): a few letters of the name list the players
with a password (`${SCOPE}findable`, `ZRANGE BYLEX`; a name, a kit and an
innings count, never an id), the player taps themselves and enters it. Forgot
password? beside the field asks the store for the player's question
(`?question=1`) and puts it (`answerSheetMarkup`); the right answer
(`?recover=1`, the same tries as a password and a key) asks for a new password
and brings them back. With no question, the career key is the way back
(`noQuestionMarkup`); brought back by a key with no password, Welcome back
offers one. A browser inside Instagram or Facebook is told its saved passwords
are out of reach there (`insideAnApp`). A restored id is written to all three
stores (`adoptPlayerId`): before it lived only in memory and was lost on the
next visit.

Every step is counted on GoatCounter (`restore-open-profile` is Played
before?, `password-created`, `restore-done-password`; the README's table has
them all), and what reaches the store is counted there too, exactly, by day
(`src/server/tally.ts`, raised in `api/restore.ts`, never failing the request).
`scripts/password-report.ts` prints those beside how many players hold a
password now; it is read-only. A new tally goes on the end of `TALLIES`.

`tests/password.test.ts` holds the store's rules; `scripts/password-check.mjs`
walks lanes A to E in a browser. The dev server's restore tries are real and
shared by every check, ten an hour: restart it between runs of the restore and
password checks.

## A friend who lost their career key

A key is kept as a slow hash, which a restore is checked against, and — for
every key issued since `KEY_SEAL_SECRET` was set — sealed as well, so the owner
can read it back. Two scripts, both run by the owner in their own terminal,
never reachable from the game (`src/server/key-admin.ts` is what they decide
with, in `tests/key-seal.test.ts`):

    VERCEL_ENV=production npx vite-node scripts/key-show.ts "Dhruv"
    VERCEL_ENV=production npx vite-node scripts/key-reset.ts "Dhruv" --write

`key-show` reads a sealed key back and writes nothing; a key issued before
sealing has only its hash, and it says so. `key-reset` gives one name a new key
and the old one stops opening it — nothing else is touched, not the record,
which is filed under the player id, and not anybody else's key. Without
`--write` it says who it found and stops; with it, it asks for the name again.
It also clears the tries already spent on that name, so the new key works at
once. Both print how many innings the player has, so the owner can be sure it
is the right one — and the owner has to be sure the person asking is that
player, because whoever is sent the key holds the career.

## Checks

`npx vitest run` and `npx tsc --noEmit -p .` cover most of it, but the card is
painted into a canvas and the sheets are wired by hand, so neither sees the
screen. Five scripts drive a real browser against a dev server and are what
catch those — `stats-check.mjs` for the card and its rail, `whatsnew-check.mjs`
for the stories, `end-card-check.mjs` for the end of an innings and the keys
that live only there, `career-count-check.mjs` for the rule that only a
finished innings counts toward a career, `restore-check.mjs` for what a player
with no name is offered and the screen that takes a key back, `key-check.mjs`
for what a player who has one is shown, `password-check.mjs` for the career
password's journeys.

`scripts/return-check.mjs` is the return ticket: the cookie `/api/me` sets so
that Safari, which deletes everything a page's script wrote after a week away,
still has something to bring the player back from. It wipes the browser the
way Safari does — localStorage, the script's cookie, IndexedDB — and expects
the same player back under the same name and kit, and `?fresh=1` to take the
ticket too. The page reads the ticket but must never write it: a cookie written
by script is one Safari caps at seven days, which would turn the one copy that
survives into another that does not. What no check can do is wait a week on a
real iPhone; the `identity-recovered` count on the dashboard is that test.

Those last two are split by whose screen it is, and that is the point. A check
that registers and then deletes its way back to nameless is testing its own
teardown: the key card was missing from My Stats for every registered player
and three browser checks walked past it, because all three reached that screen
by finishing an innings and none by opening the board from the cover. (Both
now reach My Stats by the cover's profile chip, the board having lost its My
Stats tab in the redraw.)

That last one holds a rule about *when* something happens rather than what a
function answers, so no unit test can reach it. A career is a sum, so an
innings walked out on counting would let a player stack runs by restarting
whenever the over went badly. There is one call that counts an innings and it
is in `end`. Keep it that way.

**Run the dev server with `VITE_SHOW_SURVIVE=1`.** Without it the build plays
one game, and a build with one card cannot draw a rail of three — the Blast,
and off production the Test Marathon, then Test Survival — so the whole
carousel goes unchecked while the checks report success. A carousel bug shipped
to a preview exactly that way.

    VITE_SHOW_SURVIVE=1 npx vite --port 5201 &
    CHROMIUM_PATH=/opt/pw-browsers/chromium node scripts/end-card-check.mjs

The other two take the server's URL as their argument, so point them at the
same one rather than at their own defaults.

Reach the screen the way a player does. The checks that open the board from the
cover missed two bugs on the end card, because nothing had ever finished an
innings — which is how most players get to that card in the first place.

A check has to pass on a GPU as well as in software. Most were written against
software rendering, where the game runs in slow motion against the wall clock,
and some leaned on it without saying so: two Blasts written a second apart
were more than the store's ten seconds apart (`MIN_INNINGS_MS`), a flash put up
in the moment before a ball outlived the next ball's reset, a doodle was still
at its first frame when the grass under it was measured. On a machine with a
GPU the game keeps real time and each of those failed, on production as on the
branch. Wait on what the game says (`snapshot()`, its phase), not on how slow
the machine is; and a box measured off a screenshot is in the page's pixels,
so scale it by `devicePixelRatio`.

A check that seeds `hitman-whatsnew` seeds a count of nine (`rivals:9`
still does: nine of any update keeps every update's stories away), or the
stories stand in front of Choose a mode.

`scripts/scene-check.mjs` is the ground itself: the sky and the painted turf
are canvases and a shader no unit test runs, and it holds the draw-call budget
a frame. Lower its `BUDGET` when a change brings the count down. It walks all five
grounds — the stadium every mode plays in, the bowl before it,
which `?ground=bowl` still builds and which is kept for that, Super10's
arena under its own `ARENA_BUDGET`, and the pavilion and the canopy under
the stadium's — and the stadium, the pavilion and the canopy both by day and
by night, and Super10 at the canopy under its own `SUPER10_BUDGET`
(`ONLY=super10` walks that row alone). The Blast follows the
device's clock — night from six in the evening to seven in the morning — so a
check that judges the ground's colours in a Blast innings without saying
which is judging whatever the machine's clock says; `?lights=day` or
`?lights=night` asks for one. Build new
scenery through `Batch` (`src/scene/build.ts`), one mesh a colour, not a box
at a time.

`scripts/milestone-check.mjs` is the fifty, the hundred, six sixes, and the
Test innings' marks after them — 150 with the raised bat and the sticker, and
the double, the triple and four hundred, each with a celebration and a doodle
of its own: the grey is measured off the pixels of the grass, and the doodles
are judged on their own clock, because a headless browser rendering the ground
in software can hold CSS animations at their first frame. The big three put a
layer up behind him and draw him back out over it (GameScene's `cutout`); the
check reads his outline off the cut-out canvas's own pixels, and takes all of
it in the one look at 650ms: in software the next look can land seconds later,
after a moment as short as 150's is already down. A moment is asked
for by name (`__cricket.milestone('triple')`); which ball earns it is
`milestoneOf`'s, in the unit tests.

`scripts/power-check.mjs` is the flash for a special stroke played on a full
meter: the ground greyed round the batter and the ball, focus lines running
out from him and off the screen, a burst either side of his boots, and the
call for the ball left in place. The charge and the sweep get it whenever
they find the bat and he is not out; the scoops only for six
(`landedSpecial`). All of it is drawn *behind* him: the doodle is the stage's
back layer and he is cut back out over it with his stumps and the ball
(`Cutout.ball`, GameScene's `cutout`), a thin line of the pen's ink round him.
Drawn over him, the bursts, dirt and sparks at his boots painted over the
stroke itself — a scoop is played from a squat and a reverse scoop from a
knee, and the ink landed on the shot. A scoop's flash is `low`
(`powerDoodle`'s last argument, `is-low` on the layer, `__cricket.power(style,
true)`): the bursts stand out from under the squat, wider apart and lower, so
the ramp reads against plain grey. The burst comes in five styles, each in its
own pen and dealt from a shuffled bag; the check puts each up by name
(`__cricket.power('flame')`), photographs it, and deals five to see all five.
A new style goes in `POWER_STYLES` and in the check's `PENS`. The grey runs on the game's
clock, so it is waited out by asking the game (`snapshot().muted`), not a
stopwatch. It also plays real balls on a hand-wound clock until a special
stroke lands, for the fire trail that burns behind only those
(`snapshot().burning`); that part takes several minutes in software.

`scripts/pull-check.mjs` is the flash for a bouncer pulled and hit, the one
ordinary stroke that gets one (the hook, the pull's other half, gets it too): focus lines in the pull's pen, a swoosh behind
the bat (`snapshot().swishing`) and the ball's tail recoloured
(`snapshot().tail`), with the ground left in colour. It raises it through the
debug hook, then plays real innings in both modes, blocking every ball until a
bouncer comes and pulling that one on time, so the rule that earns it is proved
to fire in play and not only on demand.

`scripts/nearing-check.mjs` is the wait for those moments: the card under
the score bar ten short of a fifty or a hundred and from the third six running.
It writes the innings out ball by ball through the debug hook with the real one
paused underneath, and slows the page's timers while it photographs a card on
its way off — software rendering can spend a card's whole exit between two
steps of a script.

`scripts/marathon-check.mjs` is Test Marathon, entered first by its card on
Select Mode (there off production only) and then twice by `?mode=marathon`: the
swipes card and the four rules cards a first Marathon opens with, the three that outline the
wickets, the Focus meter and the pause key and the one that marks the pitch, and nothing bowled until they are put away — it is
the only check that sees them, and it seeds `hitman-marathon-intro` past them
for the rest; then the batter
named as he walks out, the next one standing after the last was carried off,
the declare key from the twentieth over and not before, the card — the worm
with a ball for each man gone, the batting card, and CHANGE MODE and SHARE
under PLAY AGAIN — the speed gun, the Focus meter turning into confidence at
thirty balls, the Test match's
greener strip and its wear — a stage as the swing comes, another with the
express bowler — the swing's level banner, with the sky measured greyer off the
pixels as the cloud comes over, the express bowler arriving untold in the
eleventh over with his own action and the fast bowler's in the next, the left-hander — the ground mirrored while he is in and off again for
the man after him, his pull on the key to the right — round the wicket, by
the nets' link `?nets=1`: the bowler from the far side of the stumps, the ball out of his
hand out wide and angling in to reach the bat on its line, and the same
mirrored for the left-hander, against the first over's over the wicket; and
the nets' keys putting on the express bowler, the spinner and the other side
of the stumps from the next ball — and the end card
offering the boards' claim strip and sending nothing that was not claimed,
and the ended nets innings offering none — it is practice. Its career card is
`stats-check`'s, second on the rail and green. It writes most of
the innings through `__cricket.marathon` and bats the rest.

`scripts/shots-check.mjs` is how to hit, the coachmarks before a browser's
first innings (`src/ui/ShotsIntro.ts`), redrawn from the handover (Figma
128:4759 on): seven lanes of light fanned from the bat (`batterOnScreen`) —
the five up the ground and square, and two short ones down past the bat for
the late cut and the hook at a bouncer — lit
in turn in the game's colour with a thumb swiping each and the block a caption,
the strokes' names at their ends and the keys beside them on a keyboard, the
words on one card at the foot (SKIP and NEXT, BACK and LET'S BAT on the last);
then — where the scoreboard has a confidence meter — the meter outlined in a
hole cut in the scrim, with its name on a tag; nothing bowled until they are put away,
never a second time, and never for a browser that has batted here before
(`playedBefore`). A Test Survival shows the swipes alone and leaves the meter
for the first Blast. In a Test Marathon the swipes are the first of the rules
cards, drawn the other way round for a left-hander. Every other browser check seeds `hitman-shots-intro` past
it, so a new one that bats should too.

`scripts/pause-check.mjs` is the pause sheet, in the Blast and in a Test
Marathon: the chip naming the game in its colour, the score under the title,
the keys each game has and not the other's, and the two sound switches — the
crowd's cheers and groans, and the ambience under them — each flipping only
itself, kept across a reload (`hitman-crowd`, `hitman-ambience`), and the
murmur staying away once the innings goes on.

`scripts/rating-check.mjs` is the star prompt under the end card, and like
`career-count-check` its rule is about *when*: it finishes innings to prove the
first asks nothing, the second asks about its mode, and a third that visit asks
nothing, before putting the slip up by name (`__cricket.rating('marathon')`)
for the rest. The celebrations are judged by the pieces they leave and the
requests sent, not by frames. When to ask is `nextAsk` in `src/game/rating.ts`,
in the unit tests; a new mode goes in `NEW_MODES` and gets its follow-ups in
`FOLLOW_UPS`. `QUICK=1` skips the innings and checks only the slip, for a
renderer too slow to bat — it says nothing about when, which is the point of
the check, so it is not a substitute for the full run.

`scripts/name-check.mjs` is "Claim your name": a player with no name is asked
for one after any finished innings, not only one that earned a place, and the
name is claimed on its own through `/api/name` — nothing goes on a board, the
key comes back. It bats a Test innings of no runs, holds the form to the rules
for a new name (`nameProblem` in `src/server/name-rules.ts`, checked in the
browser before a round trip and again on the server), claims a made-up name,
and then from a second browser tries the same name with a number on it and is
pointed back at the one that is held: a name and its siblings — the same but
for a number on the end — are one person's for a day after the first is
claimed. Names already held are never put to the new rules again. Then it
edits the details from the head of My Stats: a player takes a new name once
every 30 days (`RENAME_WINDOW_MS`, kept per player in `${SCOPE}named`), going
back to a name they already hold is free and never released to anybody else,
the key they saved comes across to the new name (`carryKey`) rather than a
second one being minted, and the kit and batting hand change at once. Then
the gate before the first innings, for a new player and for one who already
has a name.

`scripts/dressing-check.mjs` is the Dressing Room (`src/ui/DressingRoom.ts`,
its stage `src/scene/DressingStage.ts`): reached by its card on Choose a mode,
above Rivals; the shelf's pictures drawn off the models, a locked kit tried on
with the key to the game it is won in, a kit and a bat put on, and the batter
then going out to bat in them (`snapshot().look`), or in OG Navy and Plain when
the pick is no longer earned. Boom is not free and nothing goes off on the way
in: it waits on the bat shelf (`WELCOME_BAT` and `ready` in `dressing.ts`), a
dot on the BAT tab and a light round its tile, until the player picks it and
presses UNLOCK BOOM, which plays its unlock over the room. It counts as
unlocked once `bat:boom` is in the seen list, so every player sets it off once.
What a career earned before the room arrived waits the same way: `seen` is
what is known to be earned (the end of an innings celebrates only what is not),
`shown` is what has had its moment, and anything seen and not shown — the
history a first look takes in quietly — waits in the room with a dot and its
own UNLOCK key (`waiting` on the record, `ready` in `dressing.ts`), and keeps
NEW on the card until it is claimed. A copy saved before `shown` existed reads
as having shown only Boom and the free pair (`cleanDressing`), so the players
who opened the room on its first day get their moments too. What is earned is worked out from the careers
every time (`dressing.ts`, in the unit tests), so history counts and nothing is
stored but the pick; the pick travels with a Rival Match innings, where each
player bats in their own kit now rather than their seat's. The shelf is a rail
down the right of the stage, not a row under it, so the pedestal has the
screen's height down to the foot; the camera fits the batter's crown to the
pedestal's front edge in that space, never nearer than the 874-high phone it
was drawn on, so a short phone gets the most it can and a tall one the design.
The room stands in a corridor of lockers (`src/assets/dressing/room.svg`),
baked into `room.webp` — lifted, softened and darkened by depth — by
`scripts/dressing-backdrop.mjs`; change the drawing and run it again. Only the
room has it (`new DressingStage({ room: true })`); the unlocks keep their rays.
A bat skin comes from the Figma template as four panels (`bat-<name>-face`,
`-edge-left`, `-back`, `-edge-right`); `scripts/bat-sheets.mjs <folder>
name=id …` packs them into the sheet the blade reads (`SKIN` in
`batGeometry.ts`), then the bat goes into `SHEETS` in `batSkins.ts`, `BATS`
and `batSteps` in `dressing.ts` and `BAT_IDS` in `dressing-ids.ts`, in its
place on the ladder: the shelf runs easiest to Hitman, which is always last.

A named player's Dressing Room follows them to another device: `/api/dressing`
keeps a copy per player id (one field in `${SCOPE}dressing`), which is what a
career key brings back. The browser sends its copy a moment after any change
and, once a load, after a restore and when a name is claimed, merges in the
store's (`mergeDressing` in `src/game/dressing-sync.ts`, the one rule both
sides use): the later pick whole, every unlock either has shown, the earlier
launch figures. A private window sends nothing. `scripts/dressing-sync-check.mjs`
plays two devices for one player against the dev server's store; it passes
`?private=0`, because headless Chromium looks like a private window and would
otherwise keep nothing.

The update's What's new is the Weekly Slogger Leaderboard (`WEEKLY_STORIES` in
`src/game/whats-new.ts`, update key `weekly`, told where `WEEKLY_TOLD`:
everywhere but the Pages builds, which have no board and go on telling the
batting cams, below). In December the year recap's stands in front of it, so
until 1 January 2027 it shows only by name, `?whatsnew=weekly`. Three cards
(Figma "Weekly Leaderboard", section Z, node `1436:6869`; `src/ui/WeekStory.ts`,
the `.wst-` rules at the foot of `src/week.css`), drawn, worded and fitted by
Super Knockout's story (`KnockoutStory.ts`, `is-weekly` on the sheet), with the
game's orange key. `race`, A NEW RACE EVERY WEEK.: Riya, Kabir (last week's
crown) and the player, with their own face, on plinths in their kits' colours,
over the week's seven days. `points`, RUNS BECOME POINTS.: the batting screen,
where he hits four straight sixes and the runs climb the Blast's first four
bands (`climb`, read off `POINTS_TABLES`), what the innings is now worth flying
off the bat into the real chip, which pops with its real words (`chipPop`).
`win`, WIN THE WEEK.: the winner's banner, holding with SEE THIS WEEK
(`opens: 'week'`, `weekFromStory`: the weekly board over Choose a mode) over
LATER. The hits are a film cut from the game: `scripts/weekly-story-shots.mjs`
photographs the ground and sixteen moments of the stroke into
`src/assets/week/story-ground.webp` and `story-swing.webp`; take them again when
the ground's or the batter's look changes, and leave the source alone while it
runs (the dev server reloads the page under it). The figures fly without a
plus, since each is what the innings is worth and not what was added. `HITS` in
`WeekStory.ts` and the CSS keep one clock (held by a test). The lines say only
what the game does: the design had the crown's
count on the profile, which is not built, and it left out the three days a win
takes. On a short phone the ground rides up under the scoreboard (`--lift`) so
he stands clear of the words. `PART=weekly` walks it in `whatsnew-check`
(`PART=cams` and `PART=knockout` the others).

Before it the update was Super Knockout with friends (`KNOCKOUT_STORIES`,
update key `knockout`, from the release of 24 November 2026). Four cards
(Figma Battle Royale page, section 58, node `1178:13947`;
`src/ui/KnockoutStory.ts`, `src/knockout-story.css`), in the handover's story
language as the cams' card has it: thin cream bars, the small orange eyebrow,
the dark close key (`.cams-x`), the words bottom-left in Jaro over a grey
line. Each shows one real piece of the mode, the screens' own markup and
classes, so a change to the piece shows on the card: `mode`, the home's poster
and mark with the format on three chips (12 WALK OUT. 1 SURVIVES.); `cut`, who
is left after each over counted off `KNOCKOUT.cuts` (`ladderOf`) and the
game's own bar (`KnockoutBar`, drawn a second time with no ids and no
haptics, `knockoutBarMarkup(false)`, `quiet`) in the drop with the screen's
red edges, which 2.6 seconds in plays its own climb over the line to 2 RUNS
CLEAR (SURVIVE THE CUT); `watch`, the end screen's rings, N WATCHING, the
story's tray and reactions floating up the left edge as the emoji alone (OUT
EARLY? WATCH ON.); `friends`, the lobby's seats each ready, its match code and
what the top three of a full match take off the points table
(`fullMatchPoints`), holding with PLAY SUPER KNOCKOUT in Knockout red over
LATER (PLAY WITH FRIENDS). W2 and W3 stand on a picture of a practice room's
ground at the canopy (`src/assets/knockout/story-ground.webp`, taken by
`scripts/knockout-story-ground.mjs`; take it again when the ground's look
changes). The first three move on by themselves (5, 5.5 and 5.5 seconds: the
design said about four, which was too short to read the line under the
title); a tap on the picture is on or back, the picture itself taking no
touch (`.kos-stage`: a glow lifted over the halves once swallowed every tap
in the middle of a short phone). Between the chrome and the words is the room
a piece has (`.kos-mid`): `playKnockoutStory` measures the words (`--words`)
and lays a piece too tall for a short phone out bigger and scaled to fit
(`--fit`), and hands back what stops the card's timers and bar. PLAY SUPER
KNOCKOUT opens the Knockout home over Choose a mode (`opens: 'knockout'`,
`knockoutFromStory`), or only puts the stories away from the board in the
middle of an innings; put away any other way off the cover, they land on
Choose a mode with Super Knockout in front. Under reduced motion each
card stands as drawn: the bar in the drop, two watching, the points at what
they are. `?whatsnew=knockout` (or `cams`, `rivals`) asks for an update's
stories by name on any build, counted as that update's two; `?stories=1`
shows the stories before every PLAY from that link and counts nothing, for
looking at them on a phone. Neither is practice. `whatsnew-check` walks the
cams by name (`?whatsnew=cams`) and then Super Knockout's four in a browser
of its own: each card, the bar's climb, a tap either side, the card that
holds, PLAY SUPER KNOCKOUT, LATER, less motion, the twice and the never.

Before it the update was the batting cams (`CAMERA_STORIES`, update key
`cams`), still the update on the Pages builds: one card, about eight seconds,
storyboard D on the claude.ai design canvas "Batting Cams Story", drawn in
the Figma handover's What's new language (its Dressing Room stories): a thin
bar, the small orange eyebrow and the dark close key across the top, the
words bottom-left in cream Jaro with a grey Satoshi line, the coachmarks'
white outline and tag, the chase card's blue band, the game's gold for the
figure, the orange key. A gold, outlined, tilted title and a picture picker
were tried first and the owner found them ugly; nothing on the card switches
the camera. It is filmed through the game's own cameras on one clock
(`Story.show`, `src/game/CameraShow.ts`, every case in
`tests/camera-show.test.ts`; the game's `playShow` and `showFrame`, the HUD's
`camsSetUp` and `camsBeat`, `camsMarkup` in `src/ui/WhatsNew.ts`, `.is-cams`
in `styles.css`), a Test match by day in whites, the player's camera, kit and
light put back after it. The beats (`BEATS`, `beatAt`, `data-beat` on the
card): NEW BATTING CAMS over the classic view darkened, inside a viewfinder
outline with REC; BAT CLOSER on the Close cam, the outline round him
(`batterOnScreen`) and a CLOSE CAM tag; the PRO CAM band sweeping across as
the picture cuts to his eyes (`cameraAt`); FEEL THE SPEED as the sling
bowler's 158, 156 and 154 (`SPEEDS`, the express bowler at the Tests' own
pace, the second and third already running, `RUN_FROM`) are left alone just
outside off and flash past, each read once on a glass gauge as it leaves his
hand, the last readings stepping down into chips; then the pause menu
itself, copied in from the real `#pause-sheet` with every part dimmed but
the Camera row, lit in the white outline under NEW · 4 CAMS (the row's
count, `CAMERAS.length`), FIND IT IN
PAUSE MENU, and the orange GOT IT, where it holds (`holds` on the story).
The close key is the way out before that. Opened from the board mid-innings,
or under reduced motion, it opens on that last beat. Never slowed: the speed
is the point. `snapshot().show` says the beat, the ball and the camera.
`whatsnew-check` walks it: the intro, BAT CLOSER, the close key, the last
beat under reduced motion with GOT IT, the twice and the never, and the
board's key.

Before it the update was one story, Rivals live, as a video (`Story.video`,
`public/stories/rivals.mp4`, 720 by 1280 and sixteen seconds; its last frame
`rivals-lockup.webp` is `Story.still`, shown in its place under reduced
motion), made to the Super10 film's standard: one subject at a time on the
Rivals ground (your blue bloom, their orange, the halftone), the game's own
Jaro and Satoshi, and every screen in it a real one, photographed off the dev
server with believable names. WHO'S AROUND? over five faces popping in, each
dot landing in turn and Riya's amber bat; her face carried straight onto her
profile, which scrolls to CHALLENGE and the confirm sheet (CHALLENGE ANYONE);
the bell ringing with Kabir's challenge and his 64 TO BEAT, pushed in on
"same balls" (SAME BALLS. NO EXCUSES.); LET'S BAT, TARGET CHASED slammed over
the ground and through it into VICTORY under WINNER GETS THE GLORY, the two
faces clashing and yours crowned; then LOSER GETS THE L, Kabir's DEFEAT, the
L stamped on his face, you laughing in the corner with LMAO NOOB and WIN IT
BACK pressed; and BRING IT ON over everybody who is on, held. Nothing in it
says whose phone it is. Everything sits up the frame (`SHIFT`), since the
sheet stands the film on its keys and the spare room is above it. It is fetched whole into memory
while the cover is up (`warmStories`), plays muted down the sheet and holds
on its last frame with GOT IT and SEE WHO'S ONLINE under it (`opens:
'rivals'`, `rivalsFromStory`: Rival Matches over Choose a mode, Around now at
its head; from the board in the middle of an innings it only puts the
stories away). Off the cover it plays once and, the moment it ends, goes on
to Choose a mode by itself, as GOT IT does; opened from the board it loops
until it is closed. One story has no bar across the top (`is-single`). It
was made as a canvas film, a pure function of time rendered frame by frame,
not committed: `rivals-film/` on the machine that made it (`film.js`, its
screens from `scripts/.film-capture.mjs` and `.film-capture2.mjs`), rendered
at 1080 by 1920 and scaled down to the story's size. Its update key was
`rivals`, shown everybody twice and then never (`whatsNewDue`); the film and
its story (`RIVALS_STORIES`) are kept, as every story told before them is.
Super10's film before it (made in Remotion, `wip/super10-film/`)
was retired with its key and its files; the player profiles' Lottie film before that is
still `public/lotties/player-profiles.json`.

The other ways a story is told are kept for the next update, and the unit
tests hold them on made-up stories. A new stroke is filmed in the game
itself (`src/game/ShotReel.ts`, `Story.reel`): the game's own ground and
renderer, the player's own batter in their kit and hand, the bowler running in
and bowling the ball the stroke answers through the scene's own calls, the
stroke played to it in time, and what it comes to asked of `resolveShot` — the
six and the four are the rules' answers, not a script's. Only the camera
(`reelCamera`, through `GameScene.cinematic`) and the clock (`reelPace`, slowed
through contact) are the film's: the game's view from behind him as the bowler
runs, a cut in to the stroke side on from the off side, and the camera turning
after the ball. The card is the whole screen edge to edge and see-through, and
everything else on the ground is put out of sight while it plays (`reel-on` on
`#viewport`). On the frame before the bat comes down the film holds (`CUE`,
the game's clock stopped dead through `timeScale`), a shade comes over the
whole screen with the swipe that plays the stroke drawn big on it — an arrow
and a thumb run down it twice, or the key on a keyboard — then it fades and the
film goes on from that frame (`shotCueMarkup`, `is-cueing` on the sheet). What
it went for is stamped over him as the ball is met (`shotCallMarkup`,
`is-hit`), both drawn the way round the game draws them for the player's hand,
and the card's name is the display face in gold, slammed in. A card holds for
one go of its film, the hold for the swipe with it (`reelSeconds`). Nothing is scored, counted or sent, and the innings's state is
never touched, which is why it films only off the cover or after an innings
(`playReel`); opened from the board mid-innings, the card's words stand on its
own dark.

A story on the room's stage plays full screen
(`src/ui/StoryStage.ts`, `Story.stage`): every kit on the batter, then every
bat on the stand, with the title over the top, the words over the foot, and
the batter framed into the room left between them (`#whatsnew-room`), allowed
nearer than the Dressing Room's camera (`NEARER`). It is the shelves'
catalogue, so a kit or bat added later is in the stories without a new picture,
and there is no picture to download. Each line under them is two lines at
most and counts nothing — the shelves only grow — and both cards end on a
short blue SKIP beside GO TO DRESSING ROOM. Only the last holds still
(`storyHolds`): the first moves on as any story does, its keys standing where
the next card's are. The stage is warmed on the cover only when an update
has a story on it (`warmStories`). Every frame of it is a 3D render, seconds
apiece in software, so a check that walks it on a wound clock refuses the
stage's module until the moment it means to watch it play.

## The year recap: kept now for December

A recap of each player's year is planned for December, and it can only tell
what was kept as it happened. Every innings `/api/innings` counts toward a
career — only when it counts it (`counted`), so a repeat never doubles — is
also folded into the player's record for its year and into the year's
totals (`src/game/recap.ts`, `src/server/recap-store.ts`): innings, runs,
balls, fours, sixes, best, fifties and hundreds a mode, Survival wins, the
innings in each kit and with each bat (the look travels with the innings and
is checked against the shelves, `lookOf`), the innings on each day and in each
hour, and the first and last. A Dressing Room save that brings in a piece the
store did not hold dates it (`won` from `saveDressing`), and counts it among
everybody who won it; the free kit and bat are never won. Days, hours and the
year are India's time, and the server's clock, never a browser's. One field a
player in `${SCOPE}recap:<year>`, the year's counters in
`${SCOPE}recap:<year>:all`, raised in place. Neither ever fails the innings or
the save it rides on. The dev server answers `GET /api/recap?player=` from
memory for the checks. The recap reads a player's own year through
`GET /api/profile?recap=<year>&player=<id>` (`readOwnYear` in
`src/server/recap-year.ts`, inside the profile function: the Hobby plan stops a
deployment at twelve functions): the record, the year's totals
(`readTotals` on the store) and where their best stands on each board, the
place, the field, their best runs and the runs at the foot of the next slice
up (`yearStanding`; none for Survival, which ranks surviving before runs), in
`tests/recap-year.test.ts`. The record began only when it went live on 13
October 2026, and the careers on 20 September, so in 2026 (`CAREERS_YEAR`)
each mode's career is laid over the record wherever it has more
(`withCareers` in `src/game/recap.ts`, read in `readOwnYear`): innings, runs,
balls, fours, sixes, the best total, fifties, hundreds and Survival's wins.
Before it a player's season card read 29,505 runs, their Marathon's since
October, and not their year (2 December 2026). The days, hours, kits and bats
stay the record's, and who has a recap at all is judged on the record as it
was (`earned` set from it), so the line moves for nobody.
`scripts/recap-check.mjs` finishes an innings and unlocks Boom and reads both
back.

The recap's art direction is "Season '26: The Drop" (the Figma file's Year
Recap page, section "Season '26 · The Drop · v2 (polished)", which carries
its style guide): a numbered poster series, 01/11 to 11/11, each poster one
stat on one flat ground, graphics built from cricket (seam arcs, crease
stripes and a sun disc, stumps as bars under one long bail, a clock for a
moon; for you against everyone, a pyramid of every batter in four named
slices (World Class, State Level, Club Level, Gully Cricket), each as big as
its share, with one face on it, the player's own avatar, on the slice they
reached), Jaro for the figure printed twice on two plates, one
word or phrase in Devanagari (Poppins Black) beside the headline, one roast
in a pill, a
scorecard footer of two or three real figures, and the last poster as the
share. The Devanagari is slang, an English word or a commentator's shout
written in Hindi script (बूम बूम, क्लासी, ऑन फायर, ड्रिप, बीस्ट, बिल्ट डिफरेंट,
मेन कैरेक्टर), or a Hindi phrase with some attitude (रात का उल्लू, which the
owner kept), used sparingly and never a flat translation of the headline: the
owner found literal Hindi (तुम्हारी वर्दी, लगातार) cringe. None on
the cover, and the masthead reads HITMANCRICKET.IN (the address, the owner's
word on 2 December 2026, where it read HITMAN CRICKET) with the poster's
number beside the season. Every poster can be shared by itself: a SHARE key in its
footer, the word with its icon (an icon alone was easy to miss, the owner
said), sends that poster as one picture, the poster itself edge to edge, 1080 by
2348 (its own shape) with the screen's grain, the story bars and the key left
off: a print on a dark wall with the name over it, scaled down in a black
frame, was tried and the owner wanted the full frame (2 December 2026); the last poster's SHARE MY SEASON sends all
eleven. A poster is never unkind to a player with little
to show: you against everyone leads with the share only in the top half
(TOP 38%), and below it with a count, the batters their best beat (2,966
BEHIND YOU), the base of the pyramid lit, the steps above drawn as outlines
and the next step given as runs to go; with fewer than a hundred behind the
poster is skipped. The other posters for such a player are drawn on the same
page ("A player with little to show"): runs as stumps by mode, since the
recap keeps runs by mode and innings by day and never runs by month; sixes
and fours in metres against something their own size, and skipped with none;
a streak under three days becomes the big day, the most innings in one day;
one kit or one bat is shown as theirs, with the next one to put on in the
footer; under twenty innings the personality is the New Ball; and the season
card's tiles take whatever there is. The player's name on the
season card is fitted to the width, never cut: one line from Jaro 150 down to
50 at fourteen letters, or two lines (88 at most) split at the space nearest
the middle for a name over eight characters with a space in it. It is placed
by where Jaro's ink falls in its line (`NAME_INK` in `Recap.ts`, measured off
the pixels), its letters' foot clear of the tag under it and their top clear
of the label over it, and shrunk further where it cannot stand between the
two: placed by its line box, a name shrunk to fit sank onto the tag
(SHASHANK, 2 December 2026). `?recap=1&name=` puts any name on a sample
season, for looking at it. The batter is the one
dimensional thing on a poster, cut out with a
cream edge and never on a plate of his own kit's hue. Every batter is the
game's own render from `recap-stills` (ChatGPT was tried for the big ones
and dropped, below), holding the bat the player has picked in the game. The
cover and the kit screen wear the player's own kit; the others wear a kit
the owner picked for the screen on 23 November 2026 (the Diwali kits left
out), any of which can appear where there are two or three: sixes Thanos
Eclipse, fours Crimson or British Racing Green, when-you-bat Bumblebee or
Lagoon, the personality Lagoon or British Racing Green, the season card OG
Navy, British Racing Green or Thanos Eclipse. On the cover the disc behind
him is pink and the arch lime unless the kit fights them, by its hue: red
and orange (Crimson, Papaya) take a cobalt disc, purple (Thanos Eclipse) a
marigold one, and yellow (Bumblebee) a cream arch. The runs poster is a
stump a mode, the bail on the one with the most, since runs are never kept
by month. The personality is one of six, each with its own ground, word,
shape and pose: Six Machine (share of runs in sixes; the cog, the square
cut), the Artist (share in fours; a gallery frame, the straight drive held),
the Wall (balls faced an innings in the Tests; a brick wall, the back-foot
defence), the Finisher (share of innings in Super10; the bolt, the
helicopter), the Grinder (days played; a scorer's tally, marking his guard)
and, under twenty innings, the New Ball: the type a player stands furthest
above the average batter on. When-you-bat is named by the peak hour (5 to
10 AM Early Bird, 11 AM to 4 PM Lunch Break, 5 to 9 PM Prime Time, 10 PM to
4 AM Night Owl) and wears the day look for the first two, cream with a
marigold sun for the clock, and the night look for the others. All three
are in the section "Season '26 · Cover kits, six personalities, day and
night", to the right of the main set. Each pose's settings are in the
note under its poster. Small type is ink on a light ground or
cream on a dark one; tomato, marigold, lime and pink are for figures and
shapes only. What the owner turned down, not to be built again: a comic
("Hitman Comics": generic), the batter in chrome (a party balloon), barcodes,
coordinates and label strips lifted off the references, a pixel city and
ball mascots drawn in code, an AI-painted neon city (AI slop), a spotlight
still life in vector, and for you against everyone a wagon wheel (decoration,
not how much better the player did), a hundred dots in rank order (clear,
but a chart), the batter on a block reading 91% (the headline said twice) and
a pyramid labelled top quarter and top half (unfriendly) or stood with rows
of many avatars (repetitive). `recap-stills.html` (`src/recap-stills.ts`)
renders the stills on a transparent ground — any kit, bat and guard, any
stroke at a moment of its clock, an after-ball action or a milestone's
celebration (`celebrate:double`), from any angle, the bat alone (`only:
'bat'`), or the bowler folded over in his follow-through. `finish: 'studio'`
is the posters': matte, a warm key that throws his own shadows across him, a
cool rim down either edge and a neutral tone curve (`finish: 'chrome'`, the
metal figurine, is kept and not used). `scripts/recap-stills.mjs` writes a
set out as PNGs off a dev server. A dev page: nothing on it is counted or
sent.

How the posters move is the section beside it, "Season '26 · Motion and
transitions", built (below, the arrivals). A poster is
printed in front of the player, not faded in: the ground, the figure slammed
down with its back plate 60 ms behind and counted up, the label and the
Hindi, the poster's shape drawing on, the batter popping, the sentence, the
footer, the roast last, the SHARE key there from the first frame; finished by 2.5 s and then
still but for one small idle move, on a story bar of 6.5 s (the cover 4, the
last poster waits). Five durations (tick 80, quick 160, base 280, slow 480, a
wipe 520 to 900) and four curves (slam, land, carry, steady). Each transition
belongs to the poster arriving and is made of its shape (stumps up, the seam
sweeping, the green rolled in behind a ball, the sun setting into the moon,
the clock's days flying, the stumps toppling, the same sun kept while the
ground changes, the lights going out to the avatar's ring, the pink slice
taking over, the season gathered into its six tiles), so an arrival still
plays after a skipped poster. A tap on the right two thirds goes on at once,
the left third goes back on a plain cut, a hold pauses, and SHARE always
sends the finished frame. One clock a poster, as Level Up and New #1 are, and
transforms and opacity only; reduced motion is the finished frames on a
160 ms fade. The story bar is the posters' clock (`rc-fill`, its
`animationend` moving the story on), and it keeps its length under reduced
motion: the game's own reduced-motion rule in `styles.css` cuts every
animation to .01ms, which ran a friend's recap through to the end in half a
second on an iPhone with Reduce Motion on, and Safari reloaded the page and
then gave up on it (2 December 2026). `recap.css` exempts the bar, and
`show` keeps `shownAt` so the story never moves on sooner than nine tenths
of a poster's dwell, whatever a stylesheet does. Anything else that times
itself on an animation's end has to do the same. The section under it, "ChatGPT hero pictures · how to prompt",
opens on the list (the owner asked for it first): each screen with the
batter on it, its pose, what to attach and the kits it is wanted in — seven
rows, thirteen pictures: the lofted drive from below (cover), the lofted six
at full stretch (sixes: `LOFTED` at 560ms, az 40, el -12 on `recap-stills`),
the cover drive held high (fours: `COVER` 620, az 70, el -8), looking up
with the bat grounded (night owl: `after:sky` 900, az 40, el -10), the
square cut at pace in its follow-through, from the bowler's end a little to
the off side, the gloves at his chest and the bat angled up past his helmet
(personality: `CUT` 660, az 75, el 3; the owner picked it from a screenshot
of the game, over the slog sweep and then the cut off the spinner), the bat
raised (season card: `celebrate:double` 1800, az 20, el -12), and the bat in
gloves as Plain and Boom. Under the list every kit is shown on its poster,
the game's renders standing in. One prompt a pose, pasted once: the prompt
names every colourway itself and asks for them as separate pictures of the
same picture, so nothing is pasted again for a second kit (a step of
recolouring in the same chat came first and the owner did not want it; so
did OG Navy and Papaya on every screen, with the player's own kit from the
game). Another plain kit is one more numbered line in a prompt; the printed
Diwali and Super10 kits cannot be asked for by a colour line. The batter
always holds the plain bat there, or every picture would be multiplied by
the bats. None had been run when it was written.

The owner then tried ChatGPT and found it a pain to get right (24 November
2026: "Lets render our own character"), so the posters are going back to
the game's own renders from `recap-stills`, a screen at a time, the kits
picked for each screen kept, and the ChatGPT section is parked. The sixes
pose is the pull from midwicket as the bat comes round (`PULL` at 320ms,
az 135, el -8), which the owner picked off a sheet of moments over a later
moment of it and over the charge with the bat on his shoulder from the
front, where the bat is hidden behind his back. The new types' poses:
`STRAIGHT` 500 az 60 (the Artist), `DEFEND_BACK` 380 az -15 el -4 (the
Wall: the back-foot defence, the owner's pick over the forward one, and
side on from a shade behind square on the off side, the owner's pick over
it from in front at az 70 and square side on at az 0 and 15),
`HELICOPTER` 320 az 90 (the Finisher), `after:scrub` 1100 az 60 (the
Grinder), the others el -6. The season card's is `celebrate:aloft`
1800 az 20 el -12, a still-only routine in `Batter.ts` (`ALOFT`, `Posed`),
never played in the game: from a photograph the owner sent of a batter
raising his bat (25 November 2026), both arms up in a wide V, a touch forward
and dead straight at full stretch (`stretch` on the pose; the owner wanted
no bend in either), the bat stood upright out of the right fist, a
little out and back, its face to the front, held near the end of the handle
(`slide` on the pose moves the bottom hand up the handle), the palm to
the front with the fingers round the handle (`ownFace`: without it the
back of the glove faced the front and the wrist looked broken, the owner
said) and the blade turned in the fist to face the camera (`spin`); the double
hundred's flex before it had the bat arm bent with the bat by his helmet. The
owner liked it (25 November 2026) and may want it for the game's hundred:
it is kept for that as it stands (`ALOFT`, the `aloft` routine
`STILL_ROUTINE`, both in `Batter.ts`). Moving it into the game means
putting `ALOFT` in the hundred's keys (`ROUTINES.hundred`, its pumps redone
about it) and checking the way down, which no still has needed: from
`ALOFT` to `RETURNING` its `spin` (π + .7) unwinds to nought and the
handle slides back, so the blade turns in his fist as he lowers it. It is the game's hundred since 26 November 2026, the owner's word
(`ROUTINES.hundred` is `HUNDRED`, its clock `HUNDRED_JUMP`, 1.84 seconds
against the old 1.55, `CELEBRATION_MS`): the century reached, he crouches
(`CROUCHED`), springs off both feet with the bat and the free fist going up
(`SPRINGING`), is thirty centimetres in the air at the top with his toes
pointed (`AIRBORNE`, `JUMP`, `shifted`), lands on bent knees over 60ms
(`LANDED`) with both arms straight up, pumps twice as the knees give
(`ALOFT_PUMPED`, kept: the owner found the pump fine), looks round and goes
back to his stance by the old hundred's way down, the straight arm given
220ms to come down from the look (faster, the elbow jumped between frames).
`flowing` now holds a boot to the lower of the two keys either side of it,
so the curve through a foot landing and staying down never carries it below
the grass; nothing else moved for it, every test passing as it was. It
holds the bat with nothing turned in the fist (`CHEERED`: `aloftOf`'s spin
and slide at nought), the back of the blade and its art to the front: the
still's half turn, there to show the face to the season card's camera,
twirled the blade in his fingers going up and coming down. The hundred
before the jump is kept as `hundredBefore` (`BEFORE_JUMP`, a `Posed` kind
the game never plays), which `celebration.html` (`src/celebration-preview.ts`,
bundled by `scripts/celebration-artifact.mjs`) stood beside the jump; it now
stands the hundred's four ways together (below), with any bat in their
hands. `?moments=1` puts the hundred up in a game.

The hundred is one of four since 26 November 2026, the owner's picks
(`HundredStyle`, `HUNDRED_STYLES`, `hundredPose` in `Batter.ts`), drawn
afresh each hundred, a quarter each, off the page's dice and never the seed
(`celebrate` in `src/Game.ts`, `snapshot().hundred`); six sixes keeps the
jump. The jump (`hundred`). The gun (`hundredGun`): the bat brought up like
a rifle at his shoulder, the handle's end in his right hand and the blade out
level, the left hand under it and his head down along it (`aiming`, `GUN`),
fired three times at the crowd, each shot kicking the end up and the bat back
a little (the kick back is kept small, or the handle went into his chest),
swung round onto another stand for two more, and the bat stood up in front
of his face to blow the smoke off its end, the other hand on his hip
(`SMOKE`). The sword (`hundredSword`), after Jadeja's: the bat held by the
handle in the right hand, the arm out long in front of him, the left arm
straight up at the sky as the other hundreds hold it (`SKYWARD`, `stretch`),
swirled so its tip draws one figure of eight on its side, ∞, in front of
him, over three quarters of a second, gathering speed and easing off
(`swirling`, `SWIRL`, `SWIRL_KEYS`), then stood up before his face in a
salute, the left hand brought down out round his side to his hip (straight
down, it passed the shoulder and the elbow flipped). The blade's angle is a
function of the clock, across by one sine and up and down by its double, its flat kept level and square to it so
nothing twists in his hand, and keyed every 20ms; it is picked up already
moving down his right side as the bat comes off his shoulder (`LIFTING`
first, since straight up from his guard it passed his helmet) and let go
still moving, the swirl carried on and slowing while the blade is eased over
into the salute. Built first as slashes from key to key (raised, across,
low, back up, over his head and struck down), every key was a corner in the
path, which the owner saw as jerky: not to be built again. Then three loops
in as long, with the hand tucked in at his chest, which the owner found too
fast and cramped, then one loop over a second and a quarter, too slow, with
the left arm down: one loop, the hand out (`SWIRL.hand`), the left arm up. The batter tests
hold the tip's path to no sharp turn between frames, from his shoulder to
the salute, to one loop, and the bat hand out from his chest. To the sky (`hundredSky`):
both arms straight up close together, the bat at the sky and his head right
back (`skyward`), held, then the hand to his heart, tapped (`onHeart`,
`HEART_AT`), and the bat raised. All four go home by the hundred's way down;
the gun runs 2.5 seconds, the sword 2.4 and the sky 2.35 against the
jump's 1.84 (`CELEBRATION_LENGTHS`). Two more were built and the owner found
both bad, not to be built again: pointing at his back (turned up the pitch,
the left fist jabbing back over its shoulder at the name on his shirt) and a
bow (square on, hand on heart, the bat held up before his right shoulder).
The gloves are fists, so a hand points, never a thumb or a finger.
`?hundred=jump`, `gun`, `sword` or `sky` plays that one every hundred and is
not practice; `?moments=1` has JUMP, GUN, SWORD and SKY after 100, which
draws as a real one does. `celebration.html`, the claude.ai artifact
"Hundred, Four Ways", has all four on one clock (it was "Hundred, Arms
Aloft", the jump beside the hundred before it, which `hundredBefore` still
keeps). `describe("the hundred's other ways")` in the batter tests holds them. The section
"Season '26 · Every kit, every colour" lists all nineteen kits with the hex
of every part.

The recap is being built a stage at a time, and the first is on screen
behind `?recap=1` (decided in `main.ts` before the game is imported, as
`?ui=1` is): four made-up seasons on keys along the foot, KABIR the big one
the posters were drawn for, RIYA in the middle of the pack, DEV near the foot
of it and ARJUN's first fortnight, reading nothing from the store and sending
nothing (`src/ui/RecapPreview.ts`; `&player=` and `&poster=` open one).
What each poster says is `recapPosters` (`src/game/recap-view.ts`, every case
in `tests/recap-view.test.ts`), a pure function of the year's record, where
the player's best stands on each board, the year's totals and what they have
on in the Dressing Room: which posters there are and their numbering, the
figures, the words and roasts, the footer, the kit each batter is drawn in
and his pose (`POSES`, the notes under the Figma posters), the cover's disc
and arch by the kit, the type and the hour's name. Nothing on a poster is
made up: what the store never kept (the longest six, the best over, a
favourite stroke, the latest minute) is left off the footers, which carry
real figures in their place. Sixes and fours are counted as 75 and 30 metres
(`SIX_CARRY_M`, `FOUR_RUN_M`) and set against Marine Drive (3.6 km), the Sea
Link (5.6 km), laps of the rope (410 m) or a football pitch (105 m), the one
their own size. The type is judged against the year's totals where the store
has them, and a fixed guess for balls a Test innings (30) and days played
(20), which it does not keep by player. Early Bird is अर्ली बर्ड and Prime
Time प्राइम टाइम, the two hours the design did not draw. `src/ui/Recap.ts`
draws them from the Figma frames' own numbers, every poster at 402 by 874 and
the frame scaled to the screen, as a story: a tap on the right two thirds on,
the left third back, a hold to pause, 6.5 seconds a poster (the cover 4), the
last one waiting, Escape and the close key out. It is full bleed: the screen
is the poster's ground and grain (`--rc-ground` on `.rc`), and what runs off
a poster's sides (the sixes' rings, the fours' stripes, the clock's rule,
the bat's rays, the footer's ground) runs on to the screen's edges, so a
phone shaped other than the design's has its ground round the poster and
not a framed card in the middle, which is what the owner first saw. Ground
alone round a poster scaled to fit still read as bands (the owner, on a
phone browser with its bars showing), so the poster takes the screen's full
width and whatever height that leaves (`fitZones`): the masthead stays at the
top, the footer (from 790) stands on the screen's foot, and on a shorter
screen the headline and the middle between them come down together by one
scale about the centre line (`zone` sorts a poster's pieces by where they
stand, `data-zone` where that misleads; the middle starts at 376, the cover's
at 320 and the season card's at 246); on a taller one the middle stands
centred. Each poster is printed in as
the motion section times it (`AT`), in CSS for now. The batters are the
game's own renders, made as the recap opens, the poster in front first,
through `src/game/recap-render.ts` (the stills page's renderer, moved out of
`src/recap-stills.ts` so both use it; a WebGL context of its own, let go on
close), and cut out with the cream edge in a canvas (`dieCut`). Space
Grotesk (500, 700) and Poppins Black's Devanagari are in `src/assets`, OFL,
declared in `src/recap.css`. SHARE sends the poster in front as a picture
(`src/ui/RecapShare.ts`, `posterPicture`): the poster edge to edge, 1080 by
2348, with the screen's grain over it, the bars and the key left off; the
masthead carries the address. A poster's big figure is brought down until
its back plate clears the right edge as far in as it starts on the left
(`data-plate` and `settle`): 2,059 FOURS at Jaro 236 ran off the poster and
was cut in the shared picture. It is
painted the browser's own way, no library (adding one was refused here): a
copy laid out off screen at 402 by 874 with every move finished
(`.rc-still`), each element's computed style written onto it, the faces and
pictures inlined as data (an SVG image fetches nothing), the batter's canvas
copied across as a picture, and the lot drawn into a canvas through an SVG
`foreignObject`. The SVG is drawn at the picture's own size with the poster
scaled up by a transform inside it, never by the SVG's viewBox: Safari does
not scale a `foreignObject`'s HTML by a viewBox, and the first pictures the
owner sent on WhatsApp had the poster at 60% in the print's top-left corner.
A ten-pixel test picture asks the browser once whether the transform holds
(`scalesInside`); where it does not, the poster is painted at its own size
and enlarged. It goes through the share sheet as a file where one can go
and is saved where not (`sendPicture`, with a note saying so). Each poster's
picture is made ahead once it has printed in (`PRINTED`, 2.6 s) and as the
finger lands on the key, since Safari will not open a sheet a second after
the tap. SHARE MY SEASON sends all eleven in one sheet, in the set's
order and numbered (`kabir-season-26-01-cover.png`): once the season card has
printed in they are made one at a time (`wholeSeason`; most are made already,
each poster having been passed), its key counting GETTING READY · 3/11 until
they are, so the tap opens the sheet with every picture in it. Where no file
can be shared they are saved, a quarter second apart, since a browser drops
downloads started too close together. The key stands from the
poster's first frame, never printed in last (the owner's word, 1 December
2026), and the poster's zones take no touch (`.rc-zone`): the foot's, moved
up on a short screen, sat over SHARE MY SEASON and ate its tap.

Each poster arrives on its own shape (`arrivalOf` in `Recap.ts`, `.rc-arrive`
and the `ra-` rules in `recap.css`), the motion section's transitions: the
runs' stumps up, the seam sweeping in for the sixes, the green rolled in
behind a ball for the fours, the night drawn down over a sinking sun for
when-you-bat, the days flying across the streak's cobalt, the stumps
toppling for the kit, the bat's sun kept while the ground is wiped up round
it, the lights going out to the avatar's ring for you-against-everyone, the
pink slice taking over for the type, and the screen in six blocks of the
season card's tile colours flying down into its six tiles. The season card
had the set under its tiles, the eleven posters as numbered thumbnails, which
the owner found said nothing (2 December 2026): it is gone, and the six tiles
are the height of the batter's panel beside them, 105 by 128, the figure in
Jaro 52 at the top and the label at the foot, two lines where it is long
(KNOCKOUT WINS). Not to be put back. The shape is laid over the screen in the new
ground until it covers the poster before (`cover`), which then goes, the
screen's ground changing in one cut under it (`is-cut`, a tenth of a second
early so a busy frame cannot show it) and the shape letting go a beat after
to the poster printing in under it (`--rc-in`, every print's delay pushed on
by the cover); a piece the poster keeps (the bat's sun, the season's tiles)
stays put until the poster's own has printed in under it. Only going on: back
is a plain cut, and under reduced motion nothing plays. Transforms and
opacity only. Still to come: the one small idle move a poster has once it has
printed.

The season card's streak tile is Super Knockout's where the player has played
a match (`knockoutTile` in `recap-view.ts`: the wins, or the points, or the
matches, whichever is the most they have to show), the streak having a
poster of its own: the mode's ledger keeps its own career, all of it 2026's
(it shipped in November), outside the year's record, and the game hands in
the one the Knockout home reads (`knockout` on the input).

The recap has a song, Come Alive (FMLYBND), the owner's pick of 1 December
2026: `public/recap_theme.mp3`, the `recap` track in `src/game/Audio.ts`, let
through at .45 of the music's gain (the cut measures −8.6 LUFS). It plays its
intro once, under the cover poster, and then goes round bars 8 to 33 of the
song (`LOOPS`: from 16.788 s to 67.738 s, 25 bars at 117.76 to the minute,
2.03801 s a bar), the jump back landing where the song itself goes into its
second chorus. The context loops it sample for sample (`loopStart`,
`loopEnd`); the file is cut a second past the loop's end, the quarter second
before the end crossfaded into the quarter second before the start and the
tenth before the end and the second after it copied from round the start, so
the seam holds even where a decoder shifts the file a few milliseconds. An
element, the fallback, is put back by the loop's length past its end. It
starts from the top each time the recap opens (`music` on `openRecap`) and the
screen's own music comes back when it closes, crossed over in 0.7 s each way
(`music(track, fadeMs)`, `letGo`: a cut was a jolt, the owner found);
`?recap=1` plays it too. Cut
again from the original with a crossfade the same shape if the song changes.

The recap's two ways in are the pink sunset (Figma Year Recap page, "Getting
in": S1 and its card; `src/ui/RecapStory.ts`, `src/recap-door.css`): the game's
batter at the top of a lofted six in silhouette (`assets/recap/batter-six.png`,
a mask, so one picture is the ink and the cream edge) against a marigold sun
setting into an ink crease, on a pink sky. The What's new card
(`RECAP_STORIES`, update key `recap`, `Story.sunset`) has देखो वो आ गया! over
him and YOUR HITMAN RECAP IS HERE. printed on two plates, and holds with OPEN
MY RECAP over LATER; the card stands under the modes on Choose a mode, above
the week's (`#modes-recap`), where the first screen shows it: in My
Profile's square beside Leaderboards it was under the fold on a phone. The
story's sky is the design's, sun, batter and Hindi as one scene scaled as one
to the room a screen leaves between the chrome and the crease
(`fitRecapStory`, `--s`), so on a short screen they shrink together rather
than the Hindi landing on his helmet. A door on screen fetches the recap's
code, faces, renderer and song (`warmRecap`), so the tap opens it at once:
cold, it took seconds on a phone. Nothing of
the player's recap is on either: it is a surprise. The story slams in (the sun
rising, the batter coming up, the Hindi a line at a time, the headline plate
by plate, the key glinting every four seconds); the card's sun rises and a
band of light crosses it every six; still under reduced motion. When is
`src/game/recap-door.ts`: December in India (`RECAP_LIVE`, on), and a recap
only for a player whose own year the store holds past the line, five innings
and fifty runs, every mode added up (`RECAP_LINE`, `recapEarned`): the game
asks for the year as the page loads (`askYear` in `Game.ts`, `fetchOwnYear` and
`hasYear` in `src/game/recap-api.ts`), and the doors open the same for every player once
it has answered: the card goes up, and the story is told at PLAY (a player
whose year has not come back yet goes straight to Choose a mode uncounted).
Past the line they open the player's recap. Under it the posters ran on
nothing (0 RUNS, a busiest day of one innings), so a player under it, a new
one included, is never shown posters: the same story and the same card open a
screen of its own instead (Figma Year Recap page, "Not enough season yet",
node `1269:6334`; `recapEarlyMarkup` in `RecapStory.ts`, `openRecapEarly` in
the HUD and in `Game.ts`, `.recap-early`): a few innings in, अभी तो पार्टी
शुरू हुई है! over the batter smaller and the sun half set, YOUR SEASON’S JUST
STARTING. and PLAY NOW; none yet, खाता तो खोलो! over the stumps waiting on an
empty crease with a bat leant on them and the sun half up (small, with a
sliver of sun, they left the sky empty, the owner saw), its Hindi a size up
(`.is-new .rds-hindi`, 50 where the story's is 38), YOUR SEASON STARTS HERE. and PLAY YOUR FIRST
INNINGS; LATER and the close key put it away, the key at the top level with
the eyebrow, there being no story bar over these screens (at the story's
height it sat low, the owner saw). Either PLAY walks out to a Blast
(`playFromRecap`). Nothing tells them anything different beforehand, and
nothing on the screen names a target or says the recap comes later: they find
there is not much for them yet by opening it (the owner, 1 December 2026: no
target, "if they are new they get it next year", and then not to say it comes
later either, the new player being told what everybody is). A card of its own
(YOUR FIRST RECAP COMES IN ’27 with a PLAY key), a meter, an unlock moment and
a count of innings to go were designed and taken out, not to be built again.
The line is judged once, on everything played to the end of 2 December
2026 in India, the day the recap went live (`RECAP_CUTOFFS` in
`src/game/recap.ts`, the owner's word: "count stats till today"), and never
again: a player under it then sees the not-much-yet screens all December
however much they play, and their recap is next year's; a player past it
keeps it, and their posters read the whole year, December included. Runs are
kept as the year's sum, not by the day, so the store keeps the verdict
itself: the first innings it counts after the cutoff writes `earned` on the
record from the record as it stood (`foldInnings`), and `recapEarned` reads
that before anything else. A record that took innings after the cutoff with
no verdict (a deployment landing after midnight) is judged by its innings
counted by the day up to the cutoff and the year's runs. A year with no
cutoff of its own is judged by the line as it stands. The store not answering puts up no card and tells no story,
so an outage never opens a door on nothing. The card goes up between the
modes and the week's card (`showRecapCard` in the HUD). It opens the player's own season
(`ownSeason`): their year, name and face, the boards' places, the year's
totals, what they have on in the Dressing Room, the next kit and bat there
(`nextUp`), and their Knockout record; the game and the preview both make
posters through `seasonPosters` (`src/ui/RecapSeason.ts`). `?recapdoor=1`
opens both on any day, opening the player's own year where there is one and
Kabir's season (`sampleSeason`) where there is not, and is not practice;
`?recapdoor=early` and `?recapdoor=new` open the doors on any day onto the
not-much-yet screen, whatever the player's year (`RECAP_EARLY_ASKED`); with
`?stories=1` the card comes up before every PLAY. A season just over the line
is short, so its posters say only what is true of it: a distance under a
football pitch is set against the pitch, 22 yards (`PITCH_M`, "The pitch, one
and a half times end to end", where a four had been "a football pitch, once"),
a roast that states a number keeps it only for a season that has it
(`roastOf`: Twice wants two innings in the band, Every single day five), and
the big day is left out when no day held two innings. `scripts/recap-door-check.mjs`
walks it in December: a new player told the story at PLAY, OPEN MY RECAP
opening the screen with the stumps, no target and nothing about later, LATER,
the same card as everybody's in Knockout's slot opening it too, and PLAY;
an innings counted and the screen with the batter and PLAY NOW; five innings
and 115 runs, the store taking them ten seconds apart, so it takes a minute or
two; then the story at PLAY, the real card, and the recap on the player's own
name and runs; run after the cutoff, the same five innings leave the player
under it, the store's `earned` false and the not-much-yet screen opening. The update is judged at the date asked (`updateAt`'s
`recapDoorOpen(now)`), so tests that pass a date before December still get
the update of their day. GoatCounter counts the story told
(`recap-story-shown`) and put away (`recap-story-later`), the card seen once
a visit (`recap-card-seen`), `recap-story-open` and `recap-card-open` for a
recap opened, and under the line `recap-early-open-few` or `-new`,
`recap-early-later` and `recap-early-play`. Inside it, the furthest poster
reached when it is closed (`recap-furthest-<id>`, `onClose`'s argument) and
every SHARE by poster and what came of it (`recap-share-<id>-shared`,
`-saved`, `-cancelled` or `-failed`; `season` for SHARE MY SEASON); not for
`?recapdoor=1`'s sample. The README's table has them all.

GoatCounter counts the same things across everybody, by name (it keeps the
path, not the title, so the item is in the name): `dressing-open-modes` and
`-story`, `dressing-wear-<kit|bat>-<id>`, `dressing-unlock-…` and
`dressing-claim-…`, `dressing-play-<mode>` from a goal's key, and
`whatsnew-open-<card>` for GO TO DRESSING ROOM, apart from the stories' read
and left counts. They go through `dressingMark`, not `mark`, so the last mode
played does not split them, and the `?dressing=1` preview counts nothing.

## The guard: gloves and pads

The batter's gloves and leg pads are one pick, a guard: eight colourways in
`src/entities/gloves.ts`, their ids in `dressing-ids.ts` beside the kits' and
bats' (`GUARD_IDS`). Sterling is the one he is built wearing (`FREE_GUARD`,
white and silver so it goes with every kit and the Test match's whites); the
rest are Glacier, Fern, Evergreen (Fern in British Racing Green), Ember (the
carbon weave with red pads trimmed black; its id is still `carbon`, which
saved picks and the checks hold), Blaze, Midnight and Volt (Electric's blue with a volt-yellow accent). Each design is the
gloves in full and the pads' two colours (`pads.body`, `pads.trim`: the pad,
and its piping, knee roll and ankle flap), and `Batter.wearGloves(design)`
puts both on, the straps round the back of each pad in the darker of its two
colours (black on Ember, navy on Midnight, silver on Sterling); the kits no
longer colour the pads or their straps (`Outfit.pads` is kept in the
catalogue and read by nothing). The guard is the Dressing Room's third shelf
(GUARD, `shelf: 'guard'`), and nothing on it is earned: every one is free to
wear, so the shelf has no locks, no dot and no Next up, and the room's "N of
20 earned" counts none of them. The pick is kept with the kit and bat
(`guard` in `SavedDressing`), travels and merges with them (the later pick
wins whole), goes with a Rival Match innings in `Look`, and is counted in the
year recap (`guard` beside `kits` and `bats`); a copy or a look from before
there were guards wears the free one. The stage's guard view (`StageView`
`'guard'`) is the batter whole, framed nearer than the kit's — his helmet to
his shoes rather than to the pedestal's edge, the headroom given up, and
allowed `GUARD_NEARER` closer than the kit's nearest on a tall phone — held
facing the camera as the bowler sees him so the backs of both gloves show
over the pads against the kit; the shelf's pictures are him from the gloves
down to his shoes in each, from the same side, so both gloves and both pads
show (his hands on the handle alone, near to, cropped the pads to a corner). The pads are built anew on every pick, as the gloves are, not
recoloured in place: an update to a buffer already on the GPU was lost on an
iPhone and kept the pads in the guard before. `snapshot().look` is
`kit/bat/guard`. `dressing-check` walks the shelf and bats in the guard it
put on.

The grip is a right-hander's from a photograph: the top hand's knuckles on the
bat's curved back with its fingers curling onto the face, the bottom hand's
the other way, both round the same edge, both thumbs down the handle; and each
fist is turned on the handle to face where its forearm comes off in the guard
(`WRIST_HOME`), which puts the back of the top hand to the bowler and the
bottom hand's to the ground, and is then fixed to the handle through every
stroke. The arm rig places the forearms from the shoulders and in the
follow-throughs they come off a side a wrist could not reach; that was
measured, judged invisible at speed, and left alone. Every piece of a glove's
colour is baked into its vertices, so a fist merges into one mesh and a pair
costs six draw calls, and a pad with its two colours stays one mesh: the lot
costs nothing over the old glove, and `scene-check`'s `BUDGET` says what its
figure means. Under the floodlights they keep the day's glow, none: the
night's glow is a material's own colour, and theirs is white. `gloves.html` shows every pair on the handle and on him
in five poses; `cover-drive.html` has every stroke with a Gloves row, and
`?gloves=<id>` picks the first. Both build into one file with their
`scripts/*-artifact.mjs`.

## Papaya, and the fielding side's kit

Two kits come free (`FREE_OUTFITS` in `dressing-ids.ts`): OG Navy, the one
he is built in, and Papaya, orange with white trousers, second on the kit
shelf. A free kit is never won and never celebrated: it is left out of the
innings-end unlocks (`freshUnlocks`), the room's waiting list, the recap's
`won` dates and the `?dressing=1` preview, and `cleanDressing` reads it as
already shown. Add a free kit to `FREE_OUTFITS` and to `outfitSteps`'s
`null` case, or an old record celebrates it as an unlock.

The bowler and the fielders wear one of the Dressing Room's kits, drawn at
random every time the batter is dressed for an innings and never the one he
is wearing (`pickSide` in `GameScene.ts`, `snapshot().fieldingKit`). They
used to wear the game's orange whatever he had on, which put a Papaya batter
in the same shirt as the men fielding against him. In a Test both sides are
in whites, as before.

## The Diwali kits: free for a week

Five kits for Diwali 2026, each after a kurta the owner picked and named by
the owner after a firework or a sweet, none with a number: champagne gold
trousers on the first three, deep red on Sutli Bomb (#711313) and the
shirt's own mustard on Soan Papdi, as the owner set them. Royal Anaar (`diwali`): maroon with gold butis all over in
staggered rows (`butis` in `kitPrint.ts`), a gold placket from the collar
and a maroon helmet. Sky Shot (`diwali-blue`): royal blue with a cream block
print (`fronds`) of long feathers leaning up to his left shoulder, little
flowering bushes between them and diamonds in fours in the gaps, the
feathers' spines and barbs cut out of them; a self placket, the collar a
deeper blue, a blue helmet. Kaju Katli (`diwali-ivory`): ivory with a pastel
print (`florals`) of flowers, paisleys, banded feathered leaves, buds and
sprigs in pink, sky blue, butter yellow and sage, dealt off a seed so it is
the same print every time, and stippled (`stipple` punches small holes
through it, as the cloth's dotted print is); a soft gold collar and an ivory
helmet. Sutli Bomb (`diwali-green`): bottle green with small embroidered
sprigs (`sprigs`), and red for the cracker's fuse, as the owner asked: each
sprig's bloom, a red line down the gold placket, the collar, and a red band
at each sleeve's hem under a gold line (`hem`); a green helmet. Soan Papdi
(`diwali-yellow`): mustard with a patola ikat (`patola`), a lattice of
diamonds in white dashes, a stepped red diamond in every other one and a
teal cross where four meet; a gold placket set with red diamonds, a red
collar and a mustard helmet. The ids are the colours, so the names can
change without touching a saved pick. All five are prints, the Super10 kits'
machinery, so each costs a texture and no draw call, and the motifs are
bigger and fewer than the cloth's so they read from the game's camera. All
are free to everybody (`FREE_OUTFITS`, never won or celebrated) and on the
shelf only until 12:30 on 11 November 2026 in India (`LIMITED_UNTIL`,
`DIWALI_UNTIL`: the end of that day at first, brought forward at the
owner's word, which took the kits, the bats, the stories, the card's badge
and the Diwali six down together, the six going back to the brand's sting
and the game's own screen),
`onShelf` in `dressing-ids.ts`), by the browser's clock: after that they are
off the shelf, a pick of one is worn as OG Navy (`outfitOwned` asks the time),
and nothing needs reverting. `ALL_OUTFITS` is every kit there has been, so a
saved pick or a Rival Match innings batted in one still reads (`outfitOf`);
`OUTFITS` is the shelf as the page loaded. Their tiles are tagged DIWALI and
their foot says Till 11 November (`limited` on the outfit). Worn in the Blast
and Rival Matches: a Test is in whites, which drop the print, and Super10 is
in its team kits. The fielding side never wears them (`pickSide`). While they
are up the room counts five more kits (and five more bats, below), so tests
and `dressing-check` that count the shelf ask the date.

Five bats go with them, on the same terms (`FREE_BATS`, `LIMITED_UNTIL`,
`onShelf`, `batOwned` asking the time, `ALL_BATS` beside `BATS` and `batOf`
reading them all): Golden Arrow (`goldenarrow`, the rocket), Dhoom (`dhoom`,
the sutli bomb: a green rope-wound bundle with a red band, from the owner's
photograph), Chain Reaction (`chainreaction`, the ladi), Angaar (`angaar`, the
anaar) and Chakri (`chakri`, the ground spinner), each its name in a face of
its own (Racing Sans One, Bangers, Black Ops One, Shrikhand, Bungee), drawn in
the Figma file's Skin templates page, section "Bat skins — Diwali" (node
`716:8376`), on pennants with their emblems as components. They stand after
Boom on the bat shelf with the DIWALI tag, are never an unlock, never wait in
the room and never count as won in the recap. The container these were made
in could not reach figma.com, so their panels were rendered from the same
drawing code and fonts in a headless browser and packed by
`scripts/bat-sheets.mjs`; exporting the frames from Figma and running that
script again replaces them.

While they are up, What's new tells them (`DIWALI_STORIES`, update key
`diwali`): DIWALI KITS ARE HERE, the five kits on the room's stage each with
one of the Diwali bats (`'diwali-kits'` in `StoryStage.ts`), then
FIRECRACKER BATS, the five on the stand (`'diwali-bats'`), both ending on GO
TO DRESSING ROOM, then the Rivals live film, kept (`DIWALI_RUN`): it holds
last and goes on to Choose a mode as ever, so the two Diwali cards move on by
themselves (`holdMs` 4500 and 4000, a kit every 0.8s, a bat every 0.65s).
Which run is told goes by the clock (`storiesAt`,
`updateAt`, `diwaliOn` in `src/game/diwali.ts`): Rivals live comes back on
12 November with nothing reverted. `hitman-whatsnew` now keeps a count per
update side by side (`rivals:1,diwali:2`), so Diwali's two showings do not
spend Rivals'; a count of nine or more is the checks' seed and keeps every
update's stories away, so `rivals:9` still works. `whatsnew-check` walks
Rivals live on a clock set after Diwali week. The Dressing Room's card said
NEW DIWALI KITS all that week; the homescreen's redesign took that badge out.

Every six on a big screen that week is the Diwali six (`src/scene/diwaliSix.ts`,
`paintDiwaliSix`): "Happy" in Instrument Serif Italic written in by a spark
over DIWALI in Unbounded gold, its letters rising one by one, a rangoli
mandala drawing itself behind, aurora light, bokeh, glowing bursts at the
sides, gold dust, SIX · MAXIMUM in a glass pill and nine small diyas lit
along the foot. It is a function of the time since the six, 2.9 seconds
(`DIWALI_SIX_MS`, held to the `six` cue's length in `tests/diwali.test.ts`),
painted on the screen alone at fifteen frames a second (`diwaliSix` on
`Showboards`, from the scene's `cheer` while `diwaliOn()`): in Super10 it
plays in place of the brand's SIX sting while the boards keep theirs, and in
the Blast and the Tests at the canopy over the game's own screen, the rope's
sponsors untouched. Its two faces (OFL, in `src/assets`) are declared in
`styles.css` and fetched when a ground with a screen goes up (`warmDiwali`).
`__cricket.arenaCue('diwali')` puts it up, and `__cricket.arena().diwali`
says it is up; `scripts/diwali-six-artifact.mjs` builds it into a page of
its own with a scrubber (the claude.ai artifact "Diwali Six Screen").

## Who's batting: the gate before the first innings

Before the first innings in a browser — a new player's or an old one's — the
game asks for a name, a kit and the hand they bat with (`src/ui/Profile.ts`,
`saveProfile` in `src/Game.ts`), with no way past but answering. An old
player's are filled in and carry on in one tap. The name is claimed through
`/api/name` either way, which is also what claims a name typed into a Rivals
sheet, which until then lived only in the browser. It is asked once
(`hitman-profile`); after that the same sheet opens from the edit key at the
head of My Stats. If the board cannot be reached the gate opens anyway — a
player is never held at the crease for an outage — and asks again next time. A
private window keeps the name in the browser and sends nothing.

The gate has a back key (`#profile-leave`) and it goes to the cover, letting
the innings it was asked for go: there is no playing without a name. From My
Stats the same screen's back key is `#profile-close` and goes back there.

The hand (`hitman-hand`) is the batter in the Blast and Test Survival; in the
Test Marathon one of the three bats the other way round from the player
(`leftHandersOf`), so a left-hander's side has two left-handers, and the board
takes up to two.

A player with a name has nothing to press at the end of an innings: a place
earned is posted by itself (`autoPost` in `src/Game.ts`, once an innings) and
the card says where it landed, with the board one tap away. Only a player with no name, a private
window, practice and a Rival Match keep the old offers — and a post that fails
falls back to the register key, so nothing is lost to an outage.

Every other finished innings by a named player is posted too (`quietPost`), so the store can say where they stand
however far below the fifty: the ranking sorted sets have never been trimmed,
so a place is one `ZREVRANK` away. `/api/score` answers each post with
`standing` — the place now, out of how many, and the place before (`was`) —
and `GET /api/board?player=<id>` answers it for a player who has not just
batted, uncached, beside the fifty that stay the same for everybody. The card
goes by that answer, not by the board on screen, so it does not matter which
arrives first; until it answers, the card says the innings is going up. One post an
innings whichever way it is asked for (`postOnce`). An innings is two hits on
the address's counter now — the post and the career count — so `RATE_LIMIT`
is 240. The redrawn end card draws the place (`placeNow`), and it is in
`snapshot().standing` for the checks.

`scripts/post-check.mjs` walks that in about a minute: a Test Marathon
written ball by ball and bowled out, for a named left-handed player — posted
once, by itself, with two left-handers in the side and the store taking it,
the card saying where it landed — then a named player's duck against a board
filled to fifty, posted once and placed last on the whole board, the card
saying that place, and asked again through `?player=` — and for a player with no
name, for whom nothing is sent and the card still asks. `board-check.mjs` holds
the same places to a real deployment, where the Redis adapter's pipeline runs.

**`?debug=1` skips the gate**, because every browser check drives that link and
each would otherwise have to answer it. `?profile=1` asks it there anyway, and
`name-check.mjs` is the check that does.

`scripts/board-check.mjs` needs a live database and is the one path the others
cannot reach. It walks all three boards, the Marathon's two ladders from one
post among them, and the Marathon's career runs ladder. Point it at a preview deployment, never at production.

## Desktop is the phone, in a column

On a desktop — a fine pointer and a window wider than 3:4 — the game is the
phone's game in a 9:16 column the full height of the window, with a note
beside it (`.desk-note` in `index.html`): made for your phone, a QR code for
`hitmancricket.in`, and the keys for whoever bats on here. The keyboard still
plays every shot. There is one layout: the viewport units in `styles.css` are
container units (`cqw`, `cqh`) and the size rules are `@container app` queries,
so everything measures `#app` rather than the window and the column lays out
exactly as a phone that wide does. Write new sizes the same way — a `vw` or a
`@media (max-width…)` measures the desktop window, not the game. Touch still
decides the hints (swipe or keys); it no longer decides the layout, and the
cover is the phone's cover everywhere.

## The move to hitmancricket.in

`hitman-cricket.vercel.app` hands each visitor to `hitmancricket.in` with their
player packed into the link's fragment, because a browser's storage does not
follow a redirect. It is switched on by `VITE_HOME_ORIGIN` and only ever moves
that one host. Leave the old address serving the page — a server-side redirect
in Vercel's Domains list would strand everybody — until `docs/LAUNCH.md` says
otherwise. `scripts/move-check.mjs` walks the hop; its server needs
`VITE_HOME_ORIGIN=https://hitmancricket.in`.

## `?fresh=1`

Clears what this browser remembers — the player id, the name, the career key,
every `hitman-` key, the cookie and the IndexedDB copy — and it asks first.
The question is the feature: a link is a thing people send each other, and one
that wiped a career on sight would be a prank with a cost. Keeping is the drawn
key and clearing the outlined one, which is the wrong way round for whoever
typed the flag and the right way round for whoever was sent it.

It exists because there was no honest way to test the thing the career key is
for. Identity is kept in three places so that losing one does not cost a record,
and the same belt and braces made "look at this as a new player" a trip through
the browser's settings. A private window is no use either — the game refuses to
count an innings in one, so the path being tested is shut before it starts.

The board is untouched: the name stays claimed and a saved key still opens it.
`scripts/fresh-check.mjs` walks both answers.

## `?demo=1`

Fills the boards with fifty made-up players, in the browser that asked, saving
nothing — the Marathon's two ladders and the Rivals ranking too. It is how a full board gets looked at without claiming fifty real
names. `?demo=0` or a new tab turns it off.

## The preview filler

Off production — every preview and the dev server — the Test Marathon's two
ladders and the Rivals ranking carry made-up rows among the real ones
(`fillMarathon` and `fillRivals` in `src/game/demo-board.ts`, switched by
`PREVIEW_FILL` in `src/Game.ts`), because nobody has played the new boards on
a fresh preview and an empty board says nothing. Real rows take their true
places among them and are never pushed off a full board; the Marathon card's
offer is worked out against the same filled board, so the place it names is
the place the board shows. Nothing is written. Production never sees them.

## Practice: the test switches stay off the boards

An innings played from a link carrying a switch that changes the game —
`?nets=1`, `?settled=1`, `?swing=1`, `?express=1`, `?reverse=1`, `?round=1`,
`?wear=fast`, `?spin=1`, `?charge=…`, `?slowmo=…`, `?bouncers=1`, `?hooks=1`
(every ball a bouncer on off stump or wider, the hook's ball), `?spincut=1`
(every ball the spinner's, for the cut off him), `?spinpull=1` (every ball
the spinner's and all but the arm ball dropped short, for the pull off him),
`?flight=1` (every ball the spinner's and all but the arm ball tossed up),
`?flightlen=4` (the tossed-up ball pitched that many metres from the
batter's end),
`?heli=1` (every ball a pace yorker or the fuller ball in turn, and the
helicopter off the straight and on swipes at them),
`?latecut=1` (every ball
pace outside off, for the late cut), `?yorkers=1` (every ball a yorker,
for the stump it uproots), `?cover=1`
(every ball the cover drive's own: a stock ball pitched up on off stump),
`?straight=1` (every ball the straight drive's: a stock ball pitched up on
middle stump), `?supla=1` (every ball the Supla shot's, any fair swipe perfect),
`?pickup=1` (the same, and always the pick-up six), `?pickup=spin` (the
spinner's ball it is hit for four off), `?pull=1` (every ball the bouncer on
middle stump) and `?slog=1` (every ball the slog sweep's, the meter full), any
fair swipe perfect,
`?coverv=1`, `2`, `3` or `4` (always that version of the cover strokes),
`?flickv=1`, `2` or `3` (always that version of the flick), or the
preview builds' `VITE_SPIN_ONLY` and `VITE_CHARGE_ONLY` — is practice
(`src/game/practice.ts`). The card says so in place of an offer, the career
does not count it, and the browser's own best does not move; in a Rival Match
the switches do nothing. A new switch goes into `PRACTICE_SWITCHES` or into
the named exceptions in `tests/practice.test.ts`, which fails on any
parameter the game reads that is in neither.

## Four versions of the cover strokes

The strokes off the cover swipe come in four versions (`CoverVersion` in
`src/entities/Batter.ts`), and the game picks one at each cover swipe, by the
owner's odds: forty in a hundred, thirty, five and twenty-five (`COVER_ODDS`,
`coverVersionOf`). They differ in the cover drive itself:

- Version one is the cover drive as it always was (`COVER_DRIVE_V1`), the only
  one middled for six.
- Versions two and four are Astra's two studies of it (`src/entities/cover.ts`),
  drawn from end to end on their own clock as the Supla shot and the straight
  six are (`COVER_DRIVES`, `StudyStroke`). That clock is hurried
  (`coverTime`): the ball 160 ms after the swipe rather than 240 and the finish
  held 250 rather than 500, because the owner found them slow beside version
  one. From the ball to the finish it is the study's own. Two (`high`) goes up into a tall two-handed
  finish above the helmet; four (`low`) is a longer, lower stride and a checked
  finish with the blade hanging under a high lead elbow. From the plant on the
  poses are the studies' own: `tests/cover-drives.test.ts` locks them, so change
  a key only if the study is changed. For a ball higher or lower than the
  study's the hands go to it, and version two's back elbow opens a little
  further just before it, or his sleeve goes into his chest; for a ball further
  across, all of him goes.
- Version three is the one rebuilt from a side-on slow-motion recording (the
  front foot planted first and a long lunge, `COVER_PLANT`, home back along the
  swing, `COVER_HOME`), met beside the front pad (`COVER_DRIVE_V3`).

Every version but one meets the ball beside the front pad rather than out in
front of it, and the ball is resolved at that point of its flight
(`COVER_DRIVE_MEETS_AT`; `meetsAt` in `src/Game.ts`, the scene's `meeting`).
After changing `cover.ts` run `node scripts/straight-drive-clearance.mjs
--cover2` and `--cover4`, which look for meshes running into each other at
every millisecond of the balls the game bowls.

The square drive and the back-foot punch are the same in every version, and so
is the charge over cover: from the ball the face rides the handle (`riding`),
with no wrist roll, and the hands lift the bat level to a finish just above the
helmet, the toe up the pitch over extra cover and the head left over to the off
side (`COVER_CHARGE_KEYS`, rebuilt from a net clip from the bowler's end; the
first build stood the bat on end over the off shoulder). The batter tests hold
it level from the extension to the hold and hold the face from turning in his
hands.

Versions two, three and four keep the ball down: middled, the drive goes along
the ground for four, never over the top for six (`grounded` on the attempt,
read by `resolveShot` and `resolveSurvive`), and skied and not caught it lands
inside the rope and runs away for four (`flightOf`); version one's still goes
for six either way. The
swipe is judged the same in all four — the version is drawn after it, so
nobody can time for it — and since the version now moves the score it is
rolled off the innings' seed and the ball it has reached (`coverRoll`), never
taken from the seed's own stream, which would move every ball after it: the
same ball plays the same version for everybody on that seed, rivals
included. `?coverv=1` to `4` asks for one, and is practice. `cover-drive.html`
is every stroke on its own, built into one page by
`scripts/cover-drive-artifact.mjs`.

## The on drive

The on drive (`STROKES.LONG_ON`) is the straight drive played to long-on:
every key is the straight drive's turned 24 degrees about his back foot, so the
front foot strides down the line of a ball on leg stump towards mid-on, the bat
comes down straight with its face closed to mid-on, the arms go out along the
line, and the hands finish high with the blade up the ground. Turned as one,
the arms keep the straight drive's relations to the trunk, which is what the
shared arm checks hold. It meets the ball beside the front pad, 16cm further
down the pitch than the straight drive (`ON_DRIVE_MEETS_AT`, lofted or along
the ground, judged the same as the swipe always was), and goes home back down
its own swing as the rebuilt cover drive does (`rebuiltDrive`), without its
carry, so the bat never turns in his hands. It used to whip the bat across his
front and over the leg-side shoulder, a flick's finish, turning the blade more
than once round in his hands; nothing tested it, because it was the one drive
missing from the batter tests' list of strokes (`'on'` in `PLAYS` now).

Its six (`ON_LOFT`, played when the swipe is perfectly timed) shares its
stride and contact, climbs through the lofted straight drive's extension and
carry turned the same way, and wraps: the hands just over the front shoulder,
the elbows bent, the bat lying back over the shoulder behind his head, held,
then home back over his head and down the line on a clock of its own
(`ON_LOFT_CLOCK`). The arms take the bat over, not the wrists: from the ball the
face rides the handle (`riding`), and the one turn it takes is the bottom hand
rolling over the top one through the carry (`ON_LOFT_ROLL`), evenly and one way,
so that at the wrap the flat face looks away from the front shoulder and the
curved back of the blade lies against it; nothing turns it while it is held,
and it settles into the guard on the way home. The six it replaced reached
both arms for the sky and turned the bat a full turn in his hands coming home. `cover-drive.html` has both beside the cover strokes.

## The straight six

The lofted straight drive comes in two versions, seven in ten and three in ten
(`LOFT_ODDS`, `loftVersionOf` off the innings' seed and the ball, mixed apart
from the cover strokes' roll), and both are the same six: only the picture
changes. Version one (`src/entities/lofted.ts`, `LOFTED_STRAIGHT` in
`Batter.ts`) is Astra's study of a six hit back over the bowler (branch
`codex/lofted-straight`), and took the place of the finish over the front
shoulder it used to be. It is a `StudyStroke`, as the flick's two sixes are: on
its own clock from the swipe, 240 ms to the ball and 1250 to his guard. He
loads low, plants, drives a vertical bat through the ball with the back knee
almost down, then takes both hands above the helmet with the blade level down
the pitch and holds it, the back toe where it was. From the load on, a stock
ball on middle is played pose for pose as the study has it, its head lift
included (`Fit.headLift`); only the way out of and back into his guard is the
game's. Off that line the whole of him goes across with the ball, and to a
fuller ball or a yorker the hands go down (`loftedMeeting`). The hips start
home with the back foot's step: any later and the back leg stretched at a ball
on off. `tests/lofted-straight.test.ts` holds it, and
`node scripts/straight-drive-clearance.mjs --loft` sweeps it mesh against mesh.
Version two (`STRAIGHT_LOFT_V2`, its clock `LOFT_V2_CLOCK`) is
built from Kohli's six over the bowler's head at Adelaide, side on and from
behind the bowler: a long stride, the front foot planted before the bat
arrives with the head over the knee and the back foot left behind; a straight
bat under his eyes; the arms out long up the line, and the stroke ends there
(`LOFT_V2_CLOCK.finish`): the hands high in front of him over the front
shoulder and clear of his face, the back arm crossing under his chin, the toe
up over the bowler, with no wrap over the shoulder or behind the head. Leaning
his head off towards the back shoulder put that arm through the grille; the
helmet check in the batter tests measures from the head's centre and missed
it, so the grille was measured on its own while the pose was set. He
holds that a long while, low on the bent front leg with the back foot on its
toe, then brings the bat home down the line into his guard. The face
rides the handle from the ball (`riding`). The swing's version argument is the
cover strokes' for them and the loft's for this (`Game.shoot`); `?loftv=1` or
`2` asks for one, and is not practice, since the six is the same; with
`?straight=1`, which is, any swipe not badly mistimed is taken as perfect, so
every ball is the six. It is
`loftedV2` in the batter tests' `PLAYS` (`lofted` is version one), and
`cover-drive.html` has both as Straight six v1 and v2.

## The straight drive, version two

The straight drive along the ground comes in two versions, two in ten and
eight in ten (`STRAIGHT_ODDS`, `straightVersionOf` off the innings' seed and
the ball with a constant of its own), and both are the same four: only the
picture changes. Version one is the classic (`STROKES.STRAIGHT`). Version two
(`STRAIGHT_DRIVE_V2`, its clock `STRAIGHT_V2_CLOCK`) is Astra's study of
Tendulkar's drive (the branch `codex/straight-drive-v2`, its own clock 0 to 1350
ms with the ball at 420), read from the two recordings the owner sent, the
World Cup final in 2011 from behind the bowler and Trent Bridge in 2011 side on
in slow motion, and brought onto the game's clock (`studyTime`): the study's
pick-up to the ball is the swing's 110 ms, the ball to its guard the other 830.
The game's guard is close to the study's pick-up, so the swing goes straight
to the plant, at 56 ms, with the front boot floated on the way; given the
study's pick-up as a key as well, a third of its time to the plant whipped the
elbows past the batter tests' speed. The front foot is planted as the blade
passes level and stays there, and the back foot pivots on its toe (carried
across with him at a ball off the stumps, as every drive's is). The hands lead
the bat down close to the pad and the ball is met beside the front pad, under
his eyes, `STRAIGHT_V2_MEETS_AT` (36 cm) further down the pitch than the classic
meets it and judged the same: the bat vertical to the bowler, its handle 6
degrees ahead of the blade side on, the top elbow high, the back heel still
down. Then the arms lift it up the line, the face to the bowler and the heel
peeling up only now, to a compact high finish at 302: the gloves by the helmet,
the toe 39 degrees forward of vertical and below the hands, no wrap. Held to
530, lowered, gathered with the front foot drawn back, and home at 940.

Every key gives the blade's whole rotation (`straightBlade`, the study's way of
authoring it), so `apply` leaves its face alone from the swing until it is home,
starting from the bat as it was drawn when the swing began (`swingBat`) and
ending on the guard as `apply` draws it at rest. The study's fit of the hands
(`STRAIGHT_V2_FIT`: wrist sockets 93 mm off the handle, a narrower top-elbow
opening) is eased in with the swing and out on the way home (`straightFit`).
Its head is not: the study drew his head and helmet at 85% and 18 mm higher,
which would be a visible change in the game. `scripts/straight-drive-clearance.mjs`
is the study's mesh-against-mesh sweep (66 pairs of rendered surfaces, every
millisecond, off, middle and leg) on the game's batter: nothing crosses that
does not already cross with him stood in his guard (the helmet with the chest
and the front shoulder, the handle with the bottom cuff), except the helmet
with both upper arms from the lift through the hold (`KNOWN`), which the study
cleared only with the smaller head; moving the hands or standing him up made
it worse. The classic drive has more crossings by the same sweep.

It is asked of the swing as version 3 (`straightSwing`; 2, every caller's
default, is the classic), so a replay, the reel, the Dressing Room and the
previews that swing a straight drive without a version still play the classic.
`?sdv=1` or `2` asks for one, and is not practice; with `?straight=1` every
ball is the straight drive's own, for looking at it. It is `straight2` in the
batter tests' `PLAYS` and takes every shared check there except the long-armed
drives' "one arm straight through the ball", its finish being compact.
`cover-drive.html` has it as Straight drive v2, and `stroke-versions.html` is
the same viewer opened on every version of the straight drive, both along the
ground, both sixes and the straight charge, and every version of the flick
(`node scripts/cover-drive-artifact.mjs out.html stroke-versions.html` builds
it into one file).

## The hook

The hook (`'HOOK'`, `STROKES.HOOK` in `src/entities/Batter.ts`) is a bouncer on
off stump or wider (`hookable`, `HOOK.lines`) hooked round to fine leg, built
from Tendulkar's off Caddick in 2003, end on in slow motion. It is an ordinary
stroke, no meter, and the ball's line picks it, not the thumb: at a bouncer
any leg-side swipe or key — left, down and to leg, A, or S and A — is the
hook when the ball finishes on off stump or wider and the pull anywhere else
(`playedAs`; `mapSwipe` reads the whole leg side under the on drive as the
hook while such a ball is on its way, the input's `hooks`, and S waits for
its partner key there as it does with a meter). Asked for by a narrow
diagonal, the hook came out a third of the time: at a bouncer on the body
there was none, and down-left sat on the line between the pull and the
block. A hook at any other ball is the block. Down and to off is still the
cut, the late cut and the block.

He goes back and across first (`HOOK_LOAD_MS`), the back foot over towards
off stump and the front one drawn back and opened, the bat high over the back
shoulder; the hands come down and out, and the ball is met well away from
him at `HOOK_CONTACT_MS` — out in front by `HOOK_MEETS_AT` and towards off,
both arms straight, the bat level, the face to the bowler. Then the arms swing
it round flat like a baseball bat, still long: out in front, out to leg, round
behind square, the chest turning with them. Only then do the elbows fold and
the bat wraps behind his head, the hands over the front shoulder. The face
rides the handle from his stance (`riding`) and never turns in his hands but
twice, a little at a time: the forearms squaring it to the bowler on the way
down, and the bottom hand rolling over the top one as the elbows fold, so the
curved back of the blade lies against the front shoulder at the wrap, as the
on drive's six's does. The first build held the hands at his chest and turned
the bat on its handle, and was redone from a net session filmed end on. After
the wrap he turns on, as the clip does, on his feet as well as his shoulders:
the hands staying up over the front shoulder while the body turns under them,
square to the leg side and on round until his back is to the bowler and his
hips to the stumps, the front foot lifted and brought round on its toe to off
stump (`toe`, `frontFootYaw`) and the back one pivoted to leg stump, the two
the other way round from where he hit it, and the bat up behind his head
pointing away to off. It is one turn with the swing, not a second movement
after it: from the ball on the keys are carried round about his hips
(`HOOK_SWUNG`, `swungRound`) onto one turn that is fastest through the ball and
slows all the way to a stop, and they are one key list, which eases to rest
only at its end. Turned as first authored, the body slowed into the wrap, the
list stopped there, and the turn after it ran nearly three times as fast, in
slow motion besides — the batter tests hold the turn to slowing once it peaks.
Turned that far, a knee bent out to off as every other stroke's is folds
backwards, so the hook's knees bend the way he faces. Held there, he unwinds with the bat brought upright
over his head and lets the hands down into his guard, whose bat is up behind
him already. Taking the hands round behind his head instead, or home back
through the wrap, put an arm through the helmet. Once he has turned round, the
hold and home run `HOOK_HOLD_MS` slower than the other strokes' clock, as an
admired drive holds its finish the longer, so the way home is not hurried; the
swing and the turn keep the stroke's own tempo. A hook that scores is
twirled after, as a pull is (`played.pulled`). It shares the
pull's elbow clearance (`crossBat`) and is in the batter tests' `PLAYS` as
`hook`.

Met out in front, a ball sent to fine leg goes back across where he stands,
so a hooked ball (`hooked` on the outcome) climbs from the bat in `flightOf`
whatever it is worth, and `tests/flight.test.ts` flies it against his head
and chest: the first build sent a hooked four on along the ground through
his shoulder.

Timing names it (`hooked` in `ShotResolver.ts`, the cut's ladder): middled
six over backward square leg (`SHOT_ANGLES.HOOK`, out across the front of him
the way the bat swings: sent finer it went back over his head towards the
camera while the bat was still going the other way), a shade under four, held back ones and
twos; worse and the side decides — late the glove through to the keeper,
early straight up off the top edge and caught. Missed, it flies on over the
stumps. Survival and the Marathon pay it the same way off their own windows,
early skied and late gloved or hurt. A hooked six, and only a six, gets the
pull's flash (`pulledBouncer`). `?hooks=1` bowls nothing but its ball, every
ball, in any mode (`bouncersEvery`), and is practice. `scripts/hook-check.mjs`
plays it in a browser on `?bouncers=1`, keys and a real swipe, in the Blast
and in Survival;
`cover-drive.html` has it beside the drives.

## The pull

The pull (`this.pulling`: the leg-side input at a ball met above
`PULL_HEIGHT`) comes in three versions (`PullVersion`), played by the owner's
odds: twenty in a hundred, forty and forty (`PULL_ODDS`, `pullVersionOf` off
the innings' seed and the ball, mixed apart from the cover strokes' and the
loft's rolls), all scored the same; `?pullv=1`, `2` or `3` asks for one and is
not practice, and `?pull=1` bowls the bouncer on middle stump every ball, any
fair swipe perfect, which is. The swing's version argument is the pull's for
the leg-side input (`Game.shoot`), version three asked for as four
(`pullSwing`), since three there is the back-foot flick.

Version three (`src/entities/pull.ts`) is Astra's study, a `StudyStroke` on its
own clock as the cover drives' are. Every pose from the top of the backlift is
the study's (`tests/cross-studies.test.ts`); two things are the game's. The
study's ball is outside off stump, which here is hooked, so the ball is met
sixteen milliseconds later in the same swing, where the middle of the blade is
on middle stump at the height the game's bouncer comes at (`PULL_CLOCK.meet`,
`PULL_V3_MEETS_AT`), rather than all of him moved a foot across to it. And the
clock is hurried (`src/entities/studyClock.ts`): 200 ms to the ball and 1350 to
home, as version two's, where the study takes 568 and 2070. The helmet is full
size, so it sits a little higher than the study's and goes 12 mm further
forward in the wrap, clear of the blade. `node
scripts/straight-drive-clearance.mjs --pull3` sweeps it mesh against mesh.

Versions one and two were built
from a net session filmed from the bowler's end, square on the off side and
close on the arms.

Version two (`PULL`, `PULL_SWUNG`, `pullV2`) is the hook's stroke at a ball on
the body: it runs the hook's branch and clock (`turning` in `Batter.ts`,
`HOOK_CLOCK`, `HOOK_HOLD_MS`). Back and across with the bat high, square to
the bowler; the ball met `PULL_MEETS_AT` out in front of him (`meetsAt` in
`src/Game.ts`, `pulled`, decided off the ball's height there so the game and
the batter agree on which stroke it is), both arms long and the flat face to
the bowler; swung round flat, out in front and out to leg, then wrapped behind
his head with the curved back of the blade on the front shoulder, and turned
on round until his back is to the bowler. Its round key keeps the hands out
wider than the hook's, which brought the back elbow within a forearm of the
handle, and its last key lets the hands down further out, which the hook's way
home took past the side of his helmet.

Version one (`PULL_V1`, `PULL_V1_CLOCK`) keeps the first build's body, side on
and opening only as far as square, and its clock, met beside him at
`PULL_V1_CONTACT_MS`, with the bat swung as version two's is: up high, down in
front of his chest (`down`: from the backlift straight to a ball on leg stump
the hands crossed in front of his face), level at the ball with the face to
the bowler and the hands out in front, round flat out to leg with the back arm
long, and wrapped over the front shoulder with the back of the blade on it.
No turn: he holds it standing where he hit it, `PULL_V1_HOLD_MS` past the
stroke's own clock, and comes home at its own pace. Its body follows the ball
across all the way, as the slog sweep's does: by the drives' share a ball
outside leg was met with the hands across his chest. The first build met the
ball with the face to square leg and the hands at his chest, from a backlift
at his hip, and stopped with the bat upright beside his shoulder.

They are `pull` and `pullV1` in the batter tests' `PLAYS`, and
`cover-drive.html` has both.

## The helicopter

The straight or on drive's swipe at a pace bowler's yorker, and at the fuller
ball on middle or leg a third of the time (`helicopterBall` in
`ShotResolver.ts`, `HELI` in `gameplay.ts`), plays the helicopter
(`helicopterTurn`, `helicopterBat`, `HELICOPTER` in `Batter.ts`), built from
a net session filmed in slow motion from the bowler's end, read frame by
frame. It is one turn of the wrists, about one and a half times round, in one
rhythm: seen from the bowler the toe goes out to the off side, whips down onto
a ball at his toes with the bat straight up and down, round to the leg side at
thigh height, up in front of his face, out to the off again and down until it
hangs. Fastest into the ball and through it, then slowing evenly with no stop;
the circle leans, its off side back towards the keeper and its leg side
forward, so the face leads through the ball forward and to leg. The bat's
angle is a function of the clock and the hands and body are keyed round it,
the hands low all the way. It comes in two versions, three in ten
and seven in ten (`HelicopterVersion`, `HELICOPTER_ODDS`,
`helicopterVersionOf` off the seed and the ball), the
same bat with his legs opened by two amounts (`helicopterOpen`,
`HELICOPTER_OPEN`): both draw the front foot back out to leg and turn both
feet and his hips towards the bowler, version one's feet about 22cm apart
across the crease at the ball, and version two goes on to a wide base, the
front foot well out to leg and the back foot a little out to off, 39cm apart,
the hips a little lower on it. The owner froze version two on 13 November
2026; version one is the stance version two had before it was widened, and
the first stance, his legs as in his guard, is gone. The hands and the bat's
turn are the same in both to the millimetre, and they score the same, so
`?heliv=1` or `2` asks for one and is not practice. Two builds were wrong and are not to be built
again: the hands up over his head whirling the bat level after the ball, and
the bat turned up and down the pitch with a stop at the top, which the owner
saw as a lofted straight drive, a pause and a follow-through.

Scored on its own ladder (`helicoptered`): middled six, a shade under four,
anywhere between straight and the midwicket line and clear of both by eight
degrees (`HELI.spread`, 8 to 44 degrees to leg), drawn afresh each ball and
held inside it whatever the timing's bend (`sectorOf`); in Super10 the swipe
steers it across the same arc from either of its swipes (`steerOf`), never
the straight drive's down the ground, which a straight swipe first sent it
along;
held back a single or two off the toe half the time; otherwise out
by the line, bowled whipping across one on the stumps, caught off the toe on
leg, never turned into caught and bowled. It is played in the Blast, Super10
and a Rival Match in either, at every pace bowler's yorker and fuller ball;
not in a Test, whose resolver has no ladder for it, nor the tutorial.

The fuller ball (`FULLER`, `full` on the delivery) is pitched about two
metres in front of the bat and reaches him at the shin. Every fast bowler
bowls it in every mode, the seamer, the swing bowler, the sling bowler and
the death bowler, one an over (`FULLER.perOver`, a plan's `fuller`): its
place in the over is drawn off a stream of its own (`fullers`, `FULLER.salt`),
so no other ball of any innings moved when it came, and it is one of his
ordinary balls pitched up (`FULLER.styles`), never a yorker, a bouncer or a
slower ball: a place that falls on one of those, or on the spinner, is let go
that over, so about every other over has one. Never the reverse swinger
either: that ball moves only between the pitch and the bat, and pitched full
it had 27ms to move 30 to 42cm, which the owner saw as the ball changing
direction abruptly in a Marathon; its place is let go too, so the Marathon
has one about every third over. And a swing ball pitched up has swung by
where his stock ball pitches (`STOCK_BOUNCE_T` in `ballPosition`), not by
its own pitch, 72ms from the bat. `tests/fuller.test.ts` holds
all of it, the moved balls too. The game scores a ball off its line, pace
and style, so the fuller ball moved no simulation: `super10-sim` read the
same to the run. `?heli=1` bowls a pace yorker and the fuller ball in turn
and is practice. `cover-drive.html` has it at both balls (`?stroke=heli`);
`tests/helicopter.test.ts` holds the rules and `describe('the helicopter')` in
the batter tests the stroke; `scripts/heli-check.mjs` bats it in a browser. A helicopter for
four or six is replayed (`heli` in `REPLAY_STROKES`): it was named nothing
at first, so it never was.

## The flick, version two

The leg-side input at a ball below pull height is the flick. Pitched up, it is in three versions
(`FlickVersion`): one three times in four, two and three sharing the rest evenly (`FLICK_ODDS`, `flickVersionOf` off the
innings' seed and the ball, mixed apart from the other strokes' rolls). The
swing's version argument is the flick's for it (`flicking` in `Game.shoot`,
`flickV2` in `Batter.ts`), and since the default version is two, every test
that swings `LEG` at a full ball without one gets version two. Version one is
the flick as it always was (`STROKES.LEG`, the old default branch of
`update`), scored as every other stroke.

Version two (`FLICK_V2`, `FLICK_CLOCK`) is built from a coaching film in four
angles: a stride straight down the line, the body following the ball across
all the way, the front foot down first (`plant`) and the head over the knee;
the bat down straight to meet the ball beside the front pad, `FLICK_MEETS_AT`
further down the pitch than a drive (`meetsAt`), the face to the bowler. The
face rides the handle (`riding`) with one roll, the bottom hand over the top,
closing the face as the bat goes out low to midwicket (`through`); then it
comes up and stops (`up`), the bat upright in front of him and the hands out
ahead of his chest, below his chin, nothing turning it. Taken on over the
front shoulder into a wrap, the bat went into the shoulder and the bottom hand
into the grille, which the batter tests' helmet check, measured from the
head's centre, did not see; the shape test in `describe('the flick, version
two')` holds the hands out in front of his face and under the chin. He holds it
`FLICK_HOLD_MS` past the stroke's clock, still bent over, and comes home as
the hook does, stood up with the hands over the front shoulder and the bat
upright (`FLICK_UNWRAP`), then down in front with the bat tipping back over
the back shoulder (`FLICK_LOWERED`). Taken home bent over, by any route, the
blade went through his head.

It is scored on its own ladder in every mode (`flicked` in `ShotResolver.ts`,
`FLICK` in `gameplay.ts`, the attempt tagged `flicked`): middled or a shade
under four along the ground, held back or mistimed one, two or three (two at
most in a Test) or chipped up and caught, `ok.caught` and `poor.caught`; across
a ball it does not suit (under `SOLID_SHOT`) as good as mistimed; never six.
Missed, or under `FLICK.minFit`, he is beaten as any stroke is. Since the
version moves the score, `?flickv=1`, `2` or `3` is practice. It is `flick2` in the
batter tests' `PLAYS` and shared checks, with `describe('the flick, version
two')`; `tests/flick.test.ts` holds the scoring; `scripts/flick-check.mjs`
plays it in a browser on `?flickv=2`, in the Blast and in Survival; and
`cover-drive.html` has every version (`?stroke=flick2` opens on it).

## The flick, version three

`src/entities/wristFlick.ts`, a study stroke (`StudyStroke`) at the same full
ball: read frame by frame from a slowed coaching clip in three angles. A short
stride, the front leg nearly straight and his chest on over it; met well out in
front of the pad (`WRIST_MEETS_AT`), the blade nearly upright; then the bottom
hand rolls over the top one, the face goes round to leg after the ball, and the
bat swings up off the hands, out in front, to lie across him at chin height
with its face to the bowler. The hands stay below his chin and well out ahead
of the grille all the way: any nearer and the handle goes into the helmet. It
shares version two's quarter of the flicks evenly with it, as the owner asked, and
is scored as it is (`flicked`): four at the most. The swing is asked for it as 4
(`flickSwing`), since 3 there is the back-foot flick. `?flickv=3` always plays
it; with `?supla=1` too, every ball is one for it. `tests/wrist-flick.test.ts` holds its shape, `flick4` in the
batter tests' `PLAYS` the shared checks, `--flick4` in
`scripts/straight-drive-clearance.mjs` the mesh sweep.

## The back-foot flick

A ball short of a length, one that reaches him above `DEFENCE_BACK_HEIGHT`
and no higher than `PULL_HEIGHT` (back of a length, at the thigh), is flicked
off the back foot whatever the roll says (`flickBackFoot`, `flickVersion` in
`Game.shoot`): a stride down the pitch is the wrong stroke at a ball rising to
the thigh. The length picks it, as it picks the two defences, so `?flickv=`
does not reach it; a bouncer is still pulled, and a ball pitched up keeps
versions one to three. The game sends 3 to the swing (`BACK_FOOT_FLICK`); the batter
plays `FLICK_V3` for it (`flickV3`) and never pulls it, though a ball still
climbing can be over pull height where he meets it.

Built from a net clip filmed from the bowler's end (`FLICK_V3`,
`FLICK_V3_CLOCK`): back and across towards off stump with the bat up
(`load`), the front foot drawn back beside the back one, so at the ball the
feet are side by side across the crease and the hips and chest open to the
bowler, tall on the back leg; the bat straight down, the top elbow up
(`wristFlick` shares v2's elbow and riding), meeting the ball late at
`FLICK_V3_CONTACT_MS`, `FLICK_V3_MEETS_AT`, just in front of the front pad
and under his eyes, the flat face turned to square leg. Then the hands lift the bat straight up (`lift`), the toe
tips over to the off side until it lies across the front of his helmet
(`across`), and on up to stand diagonally in front of it (`finish`), the toe
up over the back shoulder; held `FLICK_V3_HOLD_MS` past the stroke's clock,
the front heel up, and home. The face rides the handle: to square leg at the
ball, then back to the bowler by `lift` and kept there at every key, so to the
finish the flat face looks at the bowler and the curved back at his helmet. The hands are carried out in
front through the tip-over: closer, the blade went through the back elbow.
Scored as version two is (`flicked`, `FLICK`): four at the most. It is
`flick3` in the batter tests' `PLAYS` and shared checks, with
`describe('the back-foot flick')`; `tests/flick.test.ts` holds the
length rule; `cover-drive.html` has it (`?stroke=flick3`).

## The Supla shot: version one of the flick, for six

Version one of the flick is two pictures: for four or less the flick it always
was, untouched, and hit for six the Supla shot (`src/entities/supla.ts`) or, half the
time, the pick-up below,
Astra's rig (the branch `codex/supla-shot`) read frame by frame from a clip
filmed at the bowler's end. The owner's rule is that the runs pick the rig, so
`suplaShot` in `ShotResolver.ts` reads the score's own rule before the score is
made, as `loftedDrive` does for the straight six: middled (PERFECT, on the
mode's own grade) on a line a flick suits, and in a Test only `inTheSlot`.
`tests/supla-shot.test.ts` holds the two together over real balls in both
resolvers: a six off version one is always one of the two, and either is always six. The score itself is not touched. Not in the tutorial.

It is asked of the swing as a flick swung `lofted`, which every path that
plays a swing back already carries (the scene, a replay, a Knockout room).
The back boot goes across, he dips and cocks the bat, whips it through the
ball with the wrists, wraps it behind the helmet and only then hops onto a
wider stance. From the top of the backlift on every pose, foot and elbow is the
study's at the study's own speed (120 ms to the ball, 230 more to the wrap,
1620 in all from the swipe); it wants 540 ms before that, and gets 120
(`suplaTime`), since it can only begin at the swipe: the ball is met at 240, as
the slog sweep's is. Three things are the game's. `suplaMeeting` takes the
hands down to the game's ball, 44 cm down the pitch (`SUPLA_MEETS_AT`), which is
at the thigh, the shin or, for a yorker, the toes on the full, where the clip's
was at the hip: only the five keys round the ball move. `WRAP_CLEAR` takes the
wrap 5 cm further off his head, because the study drew the head at 85% and at
the game's size the blade came through the back of the helmet. And the study's
fit of the hands, hips and elbows (`Fit`, handed to `apply`) is eased in and
out. `node scripts/straight-drive-clearance.mjs --supla` is its mesh sweep:
nothing but the helmet against the back arm, as the straight drive has.
`?supla=1` bowls its ball every time and takes any fair swipe at it as perfect;
practice. `stroke-versions.html` has it beside the flick.

## The pick-up six: the flick's other six

Half of version one's sixes are the Supla shot and half the pick-up
(`src/entities/pickup.ts`; `FlickSix`, `FLICK_SIX_ODDS` and `flickSixOf` in
`Batter.ts`, rolled off the seed and the ball as the other versions are), as the
owner asked. Only the picture differs: `suplaShot` still says when a flick is a
six, and `Game.flickSix` which of the two it is. It is asked of the swing as a
flick swung `lofted` at `version` 2, the Supla shot at 1 (`FLICK_SIXES`).

It was read from a clip of Rohit Sharma's off Willey at Bristol in 2018, one
ball shown three times: the bowler's end at full speed gives the time, the leg
side in slow motion (a frame is 8 ms) how far down the pitch everything is, and
the view from behind the stumps how far across. A long stride planted 128 ms
before the ball, the bat upright at the ball 62 cm down the pitch
(`PICKUP_MEETS_AT`) with his head over to off, both arms long after it, the back
shin level behind him at +248, the hands held in front of his face at +352 with
the blade across the front of the helmet, never wrapped, and the back foot down
in front of him at +528 (`PICKUP`). The clip has him run on; the two steps home
are authored. The ball is met at 240 ms from the swipe, as the Supla shot's is.
`pickupMeeting` takes the five keys round the ball to the game's own, and the
back boot's ankle is kept within the leg's length of the hip (`LEG`), so it is
drawn along rather than stretched. The hands are held further from his face than
the clip has them, since the game's helmet is bigger than a man's.
`node scripts/straight-drive-clearance.mjs --pickup` is its mesh sweep, and
`tests/pickup-six.test.ts` holds the odds and the shape. `?pickup=1` is its
drill, as `?supla=1` is the other's.

Off the spinner it is another bargain, as the owner asked: never the Supla shot,
always the pick-up, and four rather than six (`pickupFour`, beside `suplaShot`
in `ShotResolver.ts`, read by the rig, the Blast and the Test alike). The
outcome is marked `pickedUp`: it clears the infield, pitches and runs away
(`flightOf`), and Super10's field does not stop it. It is a rare ball, his leg
break finishing on the stumps or down leg with the meter not full, since the
rest of his are swept, slog-swept or pulled. Version two of the flick is still
one in four there. `?pickup=spin` bowls that ball every time.

## Alive in his guard

Between balls the batter is not a statue (`WAGGLE`, `TAP`, `TAPPED` and
`lively` in `src/entities/Batter.ts`), built from a net clip filmed from in
front on the off side. In his raised stance he rocks the bat up and down from
the wrists, the toe tipping about ten degrees either way about the hands while
the hands hardly move, its rhythm drawn afresh each wait (`idleRandom`); and
his body goes with it a little (`STIRS`), so it is not the wrists alone: the
knees give with each rock, the weight rolls back and forward between his feet
every few rocks with the shoulders turning a couple of degrees, and his head
stays on the bowler, its turn being the world's. Before more than half the
balls (`TAP.share`) he lets the bat down until its toe is
on the turf behind his back foot, sinking a little over it with the hands by
his knees, taps it twice, and lifts it back through level into the guard; a
long wait, before an innings's first ball, has him tap again every four
seconds or so. A wait begins when he is back in his guard after a stroke, a
celebration or what he does after the ball. The bowler waits for a tap he has
begun (`tapping`, `batterTapping` on the scene, `TAP_WAIT_MS` in
`src/Game.ts`), as a bowler waits for a batter to settle: cut short by the
run-up it was a dip of the bat and back. That holds him back a tenth of a
second or so on those balls, and never more than `TAP_WAIT_MS` past
`readyMs`. A tap is never begun once the bowler has set off (`runup`, which
the scene says every frame of the run-up and flight), and the waggle has
faded by two-thirds of the run-up, so he is still for the delivery stride and
every stroke starts from the guard it always did; the timing windows are
untouched. What `prepare` leaves after a ball is not read once he has played
at it: it held him still for every wait that followed a stroke, and only the
first ball and a ball left alone had any of this.
Only the game's batter is `alive`: the Dressing Room, the stroke previews,
the shelf pictures and the batter tests keep the still guard.
`tests/stance.test.ts` holds the waggle and the body with it, the taps, the
stillness and the previews' still guard. The artifact "Alive in His Guard" shows it against the
clip.
## Swipe zones

Where a swipe's direction splits between strokes is `mapSwipe` in
`src/game/InputManager.ts`, measured off straight up, and two of its edges
are the mode's (`SWIPE_ZONES` in `src/config/gameplay.ts`): the block's fan
either side of straight down — fifteen degrees in the Blast, where nobody
blocks, twenty-five in Survival and the Marathon, where it keeps a batter in
— and where the cut gives way to the late cut, 117.5 and 120 degrees off
vertical. Below that the late cut runs down to the block, and on the leg side
the leg-side stroke runs all the way round to it, the pull or the hook at a
bouncer (above). On a full meter the scoops take both diagonals from 110
degrees to the block, as they always did. The numbers came out of a model of
a thumb twelve to twenty degrees off what it meant; the cost was a careful cut landing 92% of the time in the Blast rather than 98%.

A swipe is timed where it becomes one, when the thumb has moved
`GAME.swipeDistance` (24 pixels), as it always was; which way it went is read
further on, at `GAME.swipeRead` (40), or where the thumb lifted if that came
first, so a short flick still plays. The first pixels of a flick curl, and
read there a cut swipe came out pointing at the late cut. Reading later
without timing earlier would have made every swipe up to sixteen
milliseconds late, which is a grade.

## The two defences

The block (`'DEFEND'`, the swipe straight down or S) is two strokes, and the
ball's length picks one, not the thumb: a ball arriving at the crease below
`DEFENCE_BACK_HEIGHT` (70cm: every full and good-length ball, at 54) gets the
front-foot defence (`DEFENCE_FRONT`), anything above it (back of a length at
81, the bouncer at 113) the back-foot defence (`DEFENCE_BACK`); `backDefence`
in `swing`, and `Game.shoot` meets each where it is played. Built from two net
sessions filmed in slow motion. The front one strides long to the pitch of
the ball, the front knee bent with the head over it, the back leg long on its
toe, and meets it at `DEFENCE_FRONT_CONTACT_MS`, `DEFENCE_FRONT_MEETS_AT`
further down the pitch than a drive, beside the front pad: the bat straight,
the handle ahead of the blade so the face looks down, the top elbow up on
`leadElbow`. The back one goes back and across to off stump with the front
foot drawn back, tall, and meets it late at `DEFENCE_BACK_CONTACT_MS`,
`DEFENCE_BACK_MEETS_AT` back towards the stumps, at the ball's own height (the
height clamp other strokes take is let off for it), the bat straight up in
front of him and the top hand high. Both give a touch, hold (`DEFENCE_CLOCK`),
and go home in one eased movement, the bat lifted straight back past the off
side into the guard as a backlift is, on a curve bent out by
`DEFENCE_HOME_OUT`: that bend is what brings the face, carried along with the
handle (`riding`), round to the guard's own, so nothing turns the bat in his
hands. Home was first taken up and over in front of his face after a stop for
the elbow, which read as the wrists twirling it; the batter tests hold the
way home to under five degrees of turn in the hands and to one rise and fall
of the blade's speed. The old
block took a short step and met everything at the waist, so a bouncer went
through his chest: the Blast called it through to the keeper and Survival
DUCKED. In time it is now DEFENDED off the bat in every mode (the SHORT branch
of `resolveShot`, `defended` in `Survive.ts`); late is what it was. They are
`defend`, `defendBack` and `defendBouncer` in the batter tests' `PLAYS`, with
`describe('the block')` holding the stride, the height and the pick, and
`cover-drive.html` has both.

## The back-foot punch

The cover drive's swipe at a ball short of a length is the back-foot punch
(`PUNCH` in `gameplay.ts`, `PUNCH_STROKE` and `this.punching` in `Batter.ts`):
picked by the height the ball reaches him at, as the defences are
(`PUNCH.minBallY`, the back-foot defence's line: back of a length and the
bouncer), so the thumb never chooses between it and the drive; `punch` in
`ShotResolver.ts` is the one rule the rig, `Game.shoot` and both resolvers
read. Built from two net clips, the first from the bowler's end and from
behind, the second from the bowler's end: a step straight back with the back
foot, the front foot left where it is, tall, a high pick-up; down straight, the
hands close in front of the front hip, onto the ball late by the front thigh at
`PUNCH_CONTACT_MS`, `PUNCH_MEETS_AT` back towards the stumps, at the ball's
height up to `PUNCH_HIGHEST` (a bouncer is met up the face, the hands by his
chest, and the body a little further from it, `PUNCH_HIGH_ROOM`: closer, the
top arm folded shut and its elbow flipped), the face to cover and the handle a
little ahead; then driven, the toe swinging out towards cover as the hands come
up close to him, by his chest and then up by his face, the top elbow high,
where it stops at `PUNCH_CLOCK.finish` and holds (carried on up over the
helmet, it read as forced), and the front foot sliding back to the back one,
so the feet finish together and the bat leant out towards cover. Built first as a
vertical bat lifted straight up, which read as no drive at all; then driven but
with the hands at arm's length, 60cm out in front of his face at the finish,
which is not how it is played: the batter tests hold the hands to a quarter of
a metre from his hips at contact and near his head at the finish, and no
higher than his face. The face turns to cover once, in the pick-up (`riding`'s
`at`: a roll made earlier is carried along unchanged, so the downswing turns
nothing), and never again: the batter tests hold the downswing to the guard to
under five degrees of turn in the hands. It holds the finish (`PUNCH_HOLD_MS`)
and goes home in one movement (`liftedHome`, shared with the defences, here
through a given direction, `PUNCH_HOME_VIA`: the bat hanging from his hands as
they come down, `PUNCH_HOME_LAG`, before it goes back up into the guard), the
one route that turns nothing in his hands. Out of the drives' handling in
`apply` (`driveShot`, the helmet clearing, `driving`), which would re-turn its
face before the ball.

It goes along the ground through cover (`punched` on the outcome,
`PUNCH.angle`), never six, and the attempt is `grounded`: middled four, a
shade under two or three (one or two in a Test), held back ones and twos, poor
(or across a ball on the legs, under `SOLID_SHOT`) the edge behind or a thick
edge for one (`punched` in `ShotResolver.ts`). A bouncer is pushed for ones and
twos at best and poor is caught behind three times in four (`PUNCH.bouncer`). Survival and the Marathon pay
it off their own ladder, with the bouncer's in `shortBall`; the wrapper only
tags it, as it does the square drive. Missed, a bouncer goes through to the
keeper. It is `punch` and `punchBouncer` in the batter tests' `PLAYS`, with
`describe('the back-foot punch')`, and `cover-drive.html` has it.
`scripts/punch-check.mjs` plays it in a browser on `?bouncers=1`, keys and a
real swipe up and to the off, in the Blast and in Survival.

## The square drive

What the cover drive's input always plays at a ball full and wide of off
(`squareDrivable`; six when perfectly timed, four a shade off: the scoring is
the first build's, the rig is not). `src/entities/squareDrive.ts`, read frame
by frame from a coaching clip shot from the bowler's end and square on, in
place of the first build. A long stride with the bat going up beside the back
shoulder; down over the bent front knee, the back leg long behind him on its
toe, before the bat comes; the hands through low with the blade lying back;
the ball met late beside the front pad (`SQUARE_MEETS_AT`, behind the crease,
and `Game.shoot`'s `meetsAt` with it); both arms out long after it, the bat up
in front of him and laid back over his head, held, both feet down throughout.
The ball is met on the flat of the blade; then the wrists open, the flat to the
sky and the bowler and the curved back to the ground, at the bowler with the
bat stood up, and at the sky over his head with the back to the helmet (the
owner's correction: left to ride the handle, it turned round to leg).
He stands off the ball enough for the front arm to be long at it: over the top
of it, that arm folded up. Asked to meet a ball that far back, `Batter.swing`
takes it as this stroke whatever its width there, so the rig and the score
agree at the edge. `?square=1` bowls that ball every time with any fair drive
at it perfect, which is practice. `tests/square-drive.test.ts`, and
`node scripts/straight-drive-clearance.mjs --square` sweeps it mesh against
mesh.

Hit for six it is the **lofted square drive** half the time
(`src/entities/loftedSquare.ts`, `SQUARE_SIX_ODDS` 50/50, the owner's figures),
from a phone clip shot from the stand on the off side: a short step on to the
heel, the front leg braced, the hips through and the back foot dragged after
them on its toe, the chest left back; the bat hanging straight down at the ball
beside the front pad (`LOFT_SQUARE_MEETS_AT`), then up past his face and over
his head, both arms up, still pointing out the way the ball went and held. The
flat looks at the sky from just after the ball. `squareSix` reads the score's
own rule before it is made, as `suplaShot` does: perfect in the Blast, and in a
Test and a Marathon only at a ball in the slot; for four or less, and in the
tutorial, it is always the square drive. The score is untouched. `?squarev=1`
or `2` asks for one, with `?square=1` for the ball.
`tests/lofted-square.test.ts`, and `--squareloft` for the mesh sweep.

## The square cut

Which stroke is drawn goes by the version and the ball's height (`cutForm` in
`src/entities/cut.ts`), version one asked of the swing as three and two as
four. Off a length and at the ribs, version one (`backCutKeys`) is off the back
foot as it always was, with version two's bat and clock: its keys are version
two's with the trunk set back.

At a bouncer (`HIGH_CUT_FROM.y`, `shortCut`) the two are others, half each
(`SHORT_CUT_ODDS`). Version one (`tallCutKeys`) is the standing cut the game
always had there, tall on the back foot and wrapped over the front shoulder,
with that same bat, flatter at the ball, and jumped into (`TALL_HOP`, the
owner's idea): off the back foot with the front knee driven up as the hands go
out, met in the air, and down back foot first with the front leg swung out wide.
Both feet lifted and set down where they stood did not look natural, they said. Version two (`highCutKeys`) is the
lofted cut, read off a clip from the bowler's end on the clip's own time: up
with the ball on to his toes, met late with the hands at shoulder height, on
over his head with the blade out square and its face to the bowler, and down in
front of the lead shoulder. It pays its own way (`highCut` on the attempt,
`highCutPays`): where the cut would be four or six it is four over the infield
(`pickedUp`, which the Super10 field leaves alone), and six only within
`CUT.loftedSix` of the mode's own PERFECT window, so mostly fours, as the owner
asked. Mistimed it is the cut it was. So `?cutv=` is practice. `?shortcut=1`
bowls the bouncer as `?cut=1` does the length ball, any fair cut taken as within
30 ms of his own timing so both the four and the six are seen; `--cut1` and
`--cut2` sweep one of the two each.

A yorker gets the first build of all, which is also what the swing plays when
no version is asked: the cut at pace (`CUT_STROKE`, `CUT_HIGH` and the `paceCut` branch in
`src/entities/Batter.ts`) keeps its crouch, its clock and its wrap over the
front shoulder, and fixes three things. The face rides the handle (`riding`)
and is turned to the bowler as the bat comes down, a little over the ball:
drawn from the keys it looked at the keeper, and the back of the blade met the
ball. His body follows the ball across by its width less `CUT_ROOM`, not by
the drives' share of it, and his trunk leans away from it, so the arms reach
it out straight: by the share, the ball was under him and the elbows were at
60 degrees off a length and 25 at the waist. And the bottom hand rolls over the
top one as the elbows fold, so the curved back of the blade lies on the front
shoulder at the wrap. On the way there the bat goes up in front of his face
(`carry` in the branch): with the hands out at the ball, the straight way from
there to the wrap went through his helmet. It is `cut` and `cutLow` in the
batter tests' `PLAYS` and in their shared checks.

Version two (`src/entities/cut.ts`, `CutVersion`) is off the front foot, read
frame by frame from two clips, from the bowler's end and from the side: a `StudyStroke`, on
the game's own clock, met at `CUT_V2_CONTACT_MS` and home when version one is.
The front foot strides out to the line, toe up, as the back boot is driven back
the other way on its toe, until the legs are half as wide again as he stood;
both hold still through the ball, and once it is gone the front foot is drawn
back in on its toe behind its own knee (the owner found the first form's legs
hardly moved). The hands go out first with the blade lying back behind them, then the wrists throw
it on to the ball, met late beside him (`CUT_V2_MEETS_AT`, which `Game.shoot`
asks for only at a ball he will play it to); flung round flat with both arms
out straight towards the bowler, and up with them still long, only the wrists
laying it back over the front shoulder. Built first off the end-on clip alone,
the arms stayed bent and the hands finished by his jaw: the side showed it.
It needs room, so a ball inside `CUT_V2_FROM.x` is version one's and one below `CUT_V2_FROM.y` the first build's, whatever is
asked; the spinner's has its own. `Batter.swing` is asked for it as version four (`cutSwing`), and
`Game.shoot` gives the cut its own version, not the cover drive's. `CUT_ODDS`
plays it eight times in ten off a length and at the ribs, and version one the
other two (the owner's odds). `?cutv=2` asks for it; `?cut=1` bowls a length ball outside
off every time with any fair cut at it perfect, which is.
`tests/square-cut.test.ts`, and `node scripts/straight-drive-clearance.mjs
--cut2` sweeps it mesh against mesh.

## The cut off the spinner

The cut has a build of its own for a spinner's ball (`spinCut` in
`ShotResolver.ts`, `spun` on the delivery: off-spin, leg-spin and the arm
ball), off the same swipe and the same D key. An off-spinner pitched outside
off turns in at him and a leg-spinner pitched on leg turns away, and neither
leaves the width the cut wants, so he makes it.

Both versions (`src/entities/spinCut.ts`, half each, `spinCutVersionOf`) have
the pace cut's bat, drawn from `backCutKeys` so the swings stay one: the blade
lying back behind the hands, the ball met late beside him, the wrists flinging
it round flat with both arms going out after it. The owner asked for that swing
on them; the ones they had before came down from high on the ball. How he
stands is each one's own. Version one makes room: the back foot back to his
stumps, the front one out wide to leg, and the bat ends over the front
shoulder. Version two, from a coaching clip, presses forward and then goes deep
in the crease, the front foot left out in front, low on the back leg, and comes
up to a high finish, the hands over the front shoulder and the blade up and
back above it, clear of the helmet. Held out at full stretch past point, as it
was first built, the owner called it totally wrong: not to be built again.
Whatever the line, all of him goes across to where it leaves the ball
`SPIN_CUT_LINE` out on his off side. Version two is asked of the swing as
version 1 (2, every stroke's default, is the first). They are scored the same,
so `?spincutv=1` or `2` is not practice.

Which lines suit it is `SPIN_CUT.fit` in `gameplay.ts`, read through `fitOf`
in both resolvers in place of the cut's own column, which wants width: off and
middle as well as outside off, leg less. Outside leg — the off break pitched
round leg and turning on down it — he is cramped (`crampedCut`, `cramped`,
`SPIN_CUT.cramped`): the bat still comes across him to off, so the ball goes
that way, along the ground and without the arms behind it — squeezed to point
for one or two middled (one in a Test), a single or straight to point a shade
under, off the inside edge onto his pad (`padded`, dead at his feet) worse,
gloved behind three times in four when poor, and missed it goes on down the
leg side and bowls nobody. Never a boundary, and out only when misread and
mistimed: edged every time, it was too harsh, and cut for six it made the cut
one swipe for every ball the spinner bowls, the turn never read. `?spin=1` gives the spinner
every over; `?spincut=1` (`spinCutsEvery`) gives him every ball in any mode,
all of his on every line, the outside-leg ball included, and is practice.

They are `spinCut` and `spinCut2` in the batter tests' `PLAYS`, `spincut` and
`spincut2` in `cover-drive.html`, and `--spincut1` and `--spincut2` in the mesh
sweep (`scripts/straight-drive-clearance.mjs`).

## The pull off the spinner

The spinner drops one ball short every over (`DRAGGED`, `draggedPerOver` in
`SPIN_BOWLING`): an off break or a leg break, never the arm ball, pitched at
7 metres where the rest land at 8.3 and climbing to reach the batter at the
waist rather than the knee. Its place in the over is drawn off a stream
forked from the seed (`drags`, `placeDragged`), as the round-the-wicket overs
are, so no other ball of any innings moved when it arrived; a Rival Match
begun before it shipped and finished after would see the spinner differently.
It is too short for either sweep (`SWEEP.minBounceZ`), and the strokes the
other swipes play at it are the ones its height already picks: the cut off
the spinner, the back-foot punch and the back-foot defence. The straight and
on drives at it (`droveShort`) are four at the most, never six and never
lofted: middled four, a shade under two, held back one or two, poor up and
caught three times in four (`droveShortBall`; in a Test, four off the mode's
own ladder).

The leg-side swipe at it is the pull off the spinner (`spinPull` in
`ShotResolver.ts`, read by the rig and every mode's score), and so is the
leg-side swipe at the arm ball timed good or better; timed OK or worse, the
arm ball is still the flick. Picked by timing, it is picked on the grade of
the mode that pays it (`gradeFor` in `src/Game.ts`): Survival's and the
Marathon batter's windows are narrower than the Blast's. The full ball is
swept or flicked as it always was. A normal stroke, no meter. In the Blast
timing names it (`spinPulled`, the hook's ladder): middled six, a shade under
four, held back one or two, poor off the top edge and caught at short fine
leg three times in four, a single off the bottom of the bat otherwise;
missed, it goes on and is judged as any ball that beat the bat. The line is
not held against it (`fitOf` stands aside for it in Survival too). In a Test
it is paid off the mode's own ladder, as every stroke at the spinner is, and
only tagged (`spinPulled`) so the ball leaves where it was hit,
`SPIN_PULL.angle`, between midwicket and square leg.

The stroke (`SPIN_PULL`, `SPIN_PULL_CLOCK` in `src/entities/Batter.ts`) is
built from a net session filmed from the bowler's end. The back foot steps
back and across towards off stump and takes his weight (`SPIN_PULL_BACK`,
pull v2's), and the front foot stays where it stood in his guard
(`SPIN_PULL_FRONT`): he meets the ball on it. The bat is pull v2's, on the
hook's clock: high, down and out, met at `SPIN_PULL_CONTACT_MS` out in front
by `SPIN_PULL_MEETS_AT` (nearer than pull v2's, which meets a bouncer at the
chest) with both arms long and the flat face to the bowler, swung round flat
out to leg, then up over the front shoulder and wrapped behind his head with
the curved back of the blade on it. The front foot goes with the swing: up on
its toe as the bat comes through, then lifted and carried round on the leg
side about the back foot, to land behind it on a line across the pitch 45cm
in front of the stumps (`SPIN_PULL_LANDS`), his hips going back over the back
foot as it does (`spinPullKey`'s carry). He turns as far as square to the leg
side and no further, and the knees bend the way he faces, as the hook's do.
He stands up through all of it, the hips no lower than in his guard. Built
first squatting on a wide base with the bat swung round in one plane, then
with the spin cut's feet planted for the whole stroke, neither was the clip.
The spinner's ball arrives at the waist and the arm ball at the knee, not a
bouncer's chest, so the swing is drawn for the waist (`SPIN_PULL_GRIP`,
`SPIN_PULL_BALL`) and carried down to the arm ball out in front
(`SPIN_PULL_SUNK`), where the bat slopes down to it from the hands as the
spin cut meets that ball and the chest leans out over it a little
(`SPIN_PULL_LOW`, below `SPIN_PULL_LOW_BALL`). From out to leg the hands climb
to the wrap on one even curve: drawn from pull v2's own keys, they came
forward and up in a surge between round and the climb and then went back
again, which read as forced, and the batter tests now hold them to going back
and up all the way and under 8.5 metres a second. The face rides the handle
(`riding`) with pull v2's two turns: square to the bowler on the way down,
and the bottom hand rolling over the top one as the elbows fold; from the ball
to out to leg nothing turns in his hands. Held at the wrap
(`SPIN_PULL_HOLD_MS`), then home as pull v2 goes home, the bat upright over
his head and let down into his guard. It is `spinPull` and `spinPullLow` in
the batter tests' `PLAYS`, `tests/spin-pull.test.ts` holds the ball and the
rules, and `cover-drive.html` has it.

## The flighted ball

The spinner tosses one ball up every over (`FLIGHT` in
`src/config/gameplay.ts`, `flighted` on the delivery, `flightedPerOver` in
`SPIN_BOWLING`): an off break or a leg break on the same coin as the rest, pitched
up (`FLIGHT.bounce`, 5 metres from the batter's end where his stock ball
lands at 8.3, which read as halfway down the pitch; 6.5 was tried first;
or at 4, `FLIGHT.fuller`, half the time, a coin each off the `flights`
stream, `flightFull`), on off stump, a little
outside it or middle and never on leg (`FLIGHT.lines`), at `FLIGHT.pace` of
the speed he would have bowled. Never the arm ball and never the ball dropped
short. Its place in the over comes off a stream forked from the seed
(`flights`, `placeFlighted`), and its line and pace off the same draws an
ordinary ball of his makes, so no other ball of any innings moved when it
arrived; a Rival Match begun before it shipped and finished after would see
the spinner differently. Its arc (`ballPosition`) climbs `FLIGHT.loop` higher
than the stock ball's and peaks early (`FLIGHT.dip`), so it comes down
steeper onto the same spot, and it drifts in the air against its turn
(`FLIGHT.drift`: an off break away from the right-hander, a leg break into
him) and is back on its line by the pitch. Landing past the point his
stock ball has finished turning by, it turns over `FLIGHT.settle` of the
flight after it pitches, so later than his other balls, done a few tenths of
a second before the bat. It reaches the bat at the height his stock ball does, and is swept as his stock ball is (`sweepable`
lets it past `SWEEP.minBounceZ`).

How it gets a batter out is the research behind it: the height invites the
drive, the dip has an early stroke through before the ball arrives, the drift
finds the edge of a late one, and a batter drawn out of his crease and beaten
is stumped. Only the drives are asked (`droveFlighted`: straight, on and
cover). In the Blast (`flightedDrive`): beaten, stumped half the time
(`FLIGHT.stumped`), LURED OUT — STUMPED!; timed OK but early, up and held
three times in ten (`miscued`), DECEIVED IN FLIGHT — CAUGHT!; OK but late,
edged a quarter of the time (`drifted`), BEATEN BY DRIFT — EDGED!; poor goes
up as ever, early held and late off the edge; middled or a shade under it is
the six and the four it always was. In a Test (`surviveBall`), off the mode's
own windows: beaten, stumped four in ten (`testStumped`) before the turn's
own chance; poor and early, skied; poor and late, the drift's nick on any
line; and a drive timed GOOD is four, where every other ball of his is worked
for ones and twos. The sims barely move: Survival's expert 59.7 to 59.8,
Super10's pro 191 either way. `?flight=1` (`flightsEvery`) bowls it every ball
but the arm ball, in any mode, and is practice. `?flightlen=4` (`flightAt`,
`flightLengthOf`) pitches it that many metres from the batter's end every time instead,
held between `FLIGHT.lengths` (3 to 8.3), for trying lengths side by side
with `?flight=1`; it is practice too. However full it is pitched it has
turned by `FLIGHT.turnedBy` of the flight, before the charge, the stroke
that meets it furthest down the pitch. `snapshot().flighted` says
the ball is one; `tests/flighted-ball.test.ts` holds all of it.

## Stepping out to the spinner

The charge (`advanceShot`) is for the spinner's ball too (`chargeableSpin` in
`ShotResolver.ts`, `ADVANCE.spinLine`): his off break or leg break, pitched
up, aimed near the stumps, never the one dropped short. With a full meter
he walks at it off the straight or the cover swipe (`chargeShots`: the on
drive's swipe at his ball is the slog sweep's), and timed PERFECT or GOOD it
goes out of the ground as the charge always does. Timed POOR or missed
(`ADVANCE.stumpedOn`), he is down the pitch, the ball turns past the bat and
the keeper has the bails off: stumped, STEPPED OUT — STUMPED!
(`steppedOut`, `steppedOut` on the outcome), in every mode with a meter,
the Marathon's included (`marathonBall`). Timed OK it is the drive he played.
`Game.shoot` reads the same rule, so the rig charges whatever came of it, and
the ball is resolved when it reaches him, not at the swing as a charge that
connects is; the stumping camera shows him where the charge took him (the
scene's `lure` is only for a batter drawn out without one). Stumped, however
it came, he looks up at the sky (`afterBall`'s `stumped`, the `sky` the
milestones' heartbreak has; the head-down `down` was tried first and the
owner kept the sky), and down the pitch from a charge he does it there, the
walk back to the crease let go (`stranded` in `Batter.ts`). The meter's cue
at the spinner's ball still names the sweep. `tests/stumping.test.ts` holds
it.

The keeper is told once a browser, the first time a spinner comes on
(`teachKeeper` in `src/Game.ts`, `KEEPER_STEP` in `ShotsIntro.ts`, kept in
`hitman-keeper-intro`): the coach card over the ground, THE KEEPER'S UP, that
he stands up at the stumps and that charging down the pitch and missing gets
you stumped, with him outlined where he squats and tagged Wicketkeeper (the
scene's `keeperOnScreen`, handed to the cards as `place` for a spot no page
element is). Nothing about the flighted ball: the owner wanted only the
keeper told. Every player's, the ones who batted before he came and a new one
alike; the spinner waits at his mark while it is up (`keeperHeld`), his
action held at its start (`holdAtMark`: it used to run on through a ball
nobody saw, so the real one came out of him stood still at the end of it),
and stands there `KEEPER_SETTLE_MS` after it is put away before he runs in,
so the player is set for the ball. Not in
the tutorial, a demo or a Rival Match, nor under `?debug=1`, whose checks bat
through spinners' overs, unless `?keeperintro=1` asks for it, once a visit
(`keeperTold`; every spinner's ball, as it first did, was too often) and not
practice. The keeper squats low on the screen, so the card, at its foot over
him and his tag, goes up under the score bar for this card (the `beside`
branch of `spotlight` in the HUD lifts it whenever the outline would stand
under it).
GoatCounter counts `keeper-intro` and `-done` or `-skipped`.

## Chopped on, and caught and bowled

Two dismissals laid over the ones a ladder has already settled (`howOut` in
`ShotResolver.ts`, called by `resolveShot` and `resolveSurvive`, in
`tests/how-out.test.ts`), each a share of a wicket that had fallen anyway, so
nobody is out more often for them and the sims do not move. A cut edged and
caught behind (at pace or off the spinner) is, three times in ten
(`CHOP_ON`), dragged off the inside edge onto his own stumps instead: CHOPPED
ON — BOWLED!, drawn as every played-on ball is and replayed as bowled. A
played-on ball goes hard off the inside edge into the stumps (`playedOnAt`,
`PLAYED_ON` in `flight.ts`, `choppedOn` in `GameScene`): straight from the bat
to the timber in a ninth of a second, across him as well as back, then off
them and dying on the turf behind, from a clip the owner sent; it used to
float back onto them over a second, and the owner wanted the deflection
seen. A
straight drive skied and held is, `RETURN_CATCH.share` of the time, hit back
to the bowler: CAUGHT & BOWLED! (`returned` on the outcome). The ball goes
back up the pitch to him and he takes it in both hands at his chest, out of
his follow-through (`Field.bowlerCatches`, from `GameScene.hit`), the flight
bent to end in his hands once he is free of his action; the catch camera
leaves it to the game's own picture. The dice are thrown only once he is
out, at the top of their range, so no ball he survives is moved and the
older tests' low rolls still read the ladder under it. `?howout=1` makes
both happen every time they can, and is practice.

The wicket goes by the ball that broke it (`src/scene/stumpsDown.ts`, in
`tests/stumps-down.test.ts`): it was the two bails flying off the same way
every time with the stumps never moving. A yorker, on whatever line, uproots
the stump it hits (`fallOf`: any ball at the stumps below 18cm counts), the
foot kicked out and the stump turning end over end back towards the keeper,
top first towards the bowler, until it lands and lies on the pitch. Any other
ball that bowls him is one of four: `clip`, at the top of the stumps, the
bails alone and the stumps shivering; `lean`, the stump knocked back with a
rattle and left leaning in its hole; `uproot`, out of the ground and
cartwheeling back, likelier and further the quicker the ball; and `splay`,
between two stumps, both knocked back and apart. Which is drawn off the
delivery's speed (`rollOf`), never the page's dice, so a replay of the ball
breaks the wicket the same way. The stump hit is the one nearest the ball's
line, and the bail over it flies hardest (`bailPose`). The batched wicket is
one mesh a colour, so the batter's end is also built as three stumps of its
own, hidden (`loose` in `wicket.ts`), and swapped in only when the ball hits
it (`breakBails`, `standStumps` in `GameScene`): nothing costs a draw call
until a wicket falls. Stumped, the keeper takes the bails alone. Played on,
off an inside edge, the bat has taken the pace off it and only the bails go
(`fallOf`'s `playedOn`, a `clip` whatever the line or length): the owner did
not want the stumps knocked by an inside edge. Nor does the spinner's ball ever uproot
a stump (`spun`, his off break, leg break and arm ball), however low it
is: it leans one back, splays two or takes the bails, as the owner asked. `snapshot().wicketFall` says how it went.
`?yorkers=1` bowls nothing but yorkers, on off, middle or leg as it falls,
in any mode, and is practice.

The bowler bowls bare-headed, with hair (`bareHead` on `Cricketer`): nobody
bowls in a cap.

The fast bowler's first action is Astra's rig (`SEAM_ACTION` in `Bowler.ts`,
`src/entities/fastBowling.ts`, `docs/fast-bowler.md`), read from a slow-motion
clip and drawn by its own tracks, not by an `ActionStyle`'s numbers. It
replaced `PACE_ACTION`, which stays as the first spinner's. The owner asked
for a check that it does not feel slow, and then found all four new fast
bowlers slow in play: at the clips' own pace a step took 140 to 220ms against
the old action's 90. So each is played faster than its tracks about the
release (`Study.rate`, 1.2, the death bowler 1.25; the marks go through
`hurried`), the ball and the 840ms the same, and `bowling-pace.test.ts` holds
the delivery stride to the old one's. The study drew his head
at .83; it is full size here, as every player's is, and
`scripts/fast-bowler-clearance.mjs` (`over` or `round` for one side) holds the
meshes clear at that size. `bowling-actions.html` lists every action in the
game, any two side by side; `scripts/bowler-artifact.mjs out.html
bowling-actions.html` builds it into one file.

The left-arm fast bowler (`LEFT_ARM_ACTION`, `src/entities/leftArmFast.ts`,
`docs/left-arm-fast.md`) is read from another slow-motion clip, frame `f` at
`(f - 83) * 8` ms, written as a right-armer and mirrored at the end. Over the
wicket he comes from the side a right-armer has round it. He is the fast
bowler's second action (`?bowlv=2`, half his overs, `paceVersionOf`), in place
of `PACE_ACTION_V2`, which only the viewer still shows.
`scripts/fast-bowler-clearance.mjs over left` and `round left` sweep his meshes.

The sling bowler's action is new too (`SLING_ACTION_V2`, `slingFast.ts`,
`docs/sling-fast.md`), read off a clip on the same machinery: past side-on in
the leap, a far lean away, the back leg kicked hip high. The clip's arm bends
behind his head; the owner had it straightened, as that is an illegal ball:
no bowler's arm bends between the shoulder and the release (`bowling-arm.test.ts`). It bowls every other over of his; `EXPRESS_ACTION`,
the old one, is only in the viewers. `fast-bowler-clearance.mjs over sling`.
He runs in from nearly ten metres, the ball low at his hip as in the clip, and
so sets off 400ms before the run-up's clock (`SLING_LEAD`).

The sling bowler has a second action (`EXPRESS_ACTION_V3`, `rapidFast.ts`,
`docs/rapid-fast.md`), read off two clips, one with the front and the side
together: a leaning sprint, a high leap, a high straight arm and a fold to
level. His overs go turn about, first action then second
(`DeliveryGenerator.slingVersion`): Super10's fifth and ninth, every other one
in a Marathon, a coin off the seed for Super Knockout's one. `?slingv=1` or `2`
(`?mode=marathon&express=1&slingv=2`). `fast-bowler-clearance.mjs over rapid`.

Whoever bowls, the ball is on the game's own path (`ballPosition`, `drawnAt`
round the wicket) within 8 in 100 of the way from his fingers (`seamFlight`).
It first closed on it over the first quarter, and a hand half a metre off the
line bent every ball sideways by several times its swing: the owner saw the
swing gone in every mode. Never spread it out again.

The spinner's two actions are both read off clips now, half his overs each
(`spinVersionOf`, `?spinv=1` or `2`): a leg-spinner (`SPIN_ACTION_V3`,
`legSpin.ts`, `docs/leg-spin.md`) and an off-spinner (`SPIN_ACTION_V4`,
`offSpin.ts`, `docs/off-spin.md`). Only the picture: the ball is the same.
`fast-bowler-clearance.mjs over spin` and `over spin2`.

The bowlers', fielders' and keeper's trousers are cut as a body (`shaped` in
`ConnectedTrousers`, its `shape`): each row between the belt and the thigh is
the leg as it hangs, turned part of the way to where the thigh points, about
the hip joint. The owner marked up the old cut: a ledge under the belt, a lump
behind and a thigh pinched thin at its root, the tube wringing itself as it
came up. `tests/trousers-shape.test.ts` holds it. The batter still wears the
old cut, which his strokes and `lunge` were fitted in.

The fast bowler's old second action (`PACE_ACTION_V2` in `Bowler.ts`), before the
left-armer took its overs, was bowled
in half his overs (`paceVersionOf` off the innings' seed and the over, so an
over is one bowler's; never the spinner's, the sling bowler's or the death
bowler's overs): the classical side-on quick, built without a reference clip.
He leans into the run and pumps harder, bounds far higher with the front knee
driven up and the front arm thrown straight up, lands side-on and arched
back, holds the chest closed until late, and goes through further, the back
leg kicked up as he turns and runs off across the pitch. The first cut of it
nudged every number a little and could not be told from the first action on
the sheet, as the express bowler's first cut could not: it has to be a
different shape. Same run, clock, release point and moment, so no ball or
timing moves; `?bowlv=1` or `2` asks for one and is not practice. It keeps
every rule in `tests/bowler.test.ts`, and `bowler-sheet.html?actions=pace,pace2`
draws the two a row each.

The fast bowler's follow-through, in both his actions, is from two clips the
owner sent of fast bowlers filmed from the batter's end
(https://youtube.com/shorts/WZSryLWaMis, https://youtube.com/shorts/bsjdvnJqH_Y):
the trunk folded about forty-five degrees over the braced front leg with the
head kept up on the batter (`headPitch` tipped back against the fold), the
bowling arm swept on down across the body and past the far hip (`through`),
the back leg kicked up behind and swung through (`kick`, `backKick`), and
then he runs on (`runOn`, `RUN_ON`, `runOff` in `Bowler.ts`): four strides
down the pitch, each foot put down ahead of his hips and left where it
landed, slowing evenly from the speed he leaves the fall at to a stand about
a metre and a half further on, by `RAN_ON` of the follow-through. He used to
take the one step and stand up where he was, which read as stiff. `runOff`
sets his feet before `stand` settles his hips, or the hips are clamped to
the marks the fall left a stride behind. Not the spinner, who bowls the same
style standing, nor the sling and death bowlers, who keep theirs.

The spinner's old second action (`SPIN_ACTION_V2` in `Bowler.ts`), only in the
viewers since the off-spinner took its overs: a leg-spinner, from a slow-motion clip the
owner recorded and attached, read frame by frame with `ffmpeg` (a tiled
sheet at four frames a second). The spinner's own short run (`SPIN_RUN`),
bouncy, the ball cocked up beside his right ear and the other hand out in
front of his chest (`carry: 'ear'`); a real hop, the hands coming together at
the chest and parting, the front arm straight up and the ball arm down past
his hip and behind; back foot down side-on, leant well back; a high arm; and
the big follow-through, pitched right over the braced front leg, the back
leg kicked up behind until it is nearly level (`kick`, `kickHold`), the front
arm flung up behind him, then a few strides off across the pitch (`runOn`,
which the first spinner, bowling the fast bowler's style, does not have).
Two builds before it were made from a video tool's description of the same
clip (a YouTube link) and were both wrong, in opposite ways: one jogged in
from further back and spun round, one walked in with no jump and stood up.
The tool's two readings contradicted each other and neither had the hand by
the ear, the arm dropping low or the leg kick. A clip is to be looked at:
ask for the file, pull frames out of it, and build from those. It is not in
the fast bowlers' shared suite, whose rules about momentum into the crease
and the arm's sweep are not a spinner's: `describe("the spinner's second
action")` holds its release point to the first spinner's within a few
centimetres, its limbs, its feet, its run, the hand by the ear and the kick.
`bowler-sheet.html?actions=spin,spin2` draws the two a row each. `hop` on a
style (a fraction of the foot lift through the bound) was added for the
second build and is unused now.

A fielder dives at a ball along the ground only when a fielder would
(`worthIt` in `Field.ground`): the ball at least `DIVE_FROM` from him, his
hands down on its line no later than `DIVE_LATE` after it, and one man a
ball, the nearest. Before, two men went down either side of every drive, a
man close in threw himself at where a ball had already been, and one it
passed within half a metre dived away from it (the dive's target was put
past his own feet).

A ball along the ground never goes through a man. Its line is turned the
least it takes to pass every man on its way by a stride and a half
(`Field.clear`: the nearest angle either side of the stroke's that is clear
of all of them). It used to nudge the line away from each man in turn with
the sign the wrong way round, which turned a drive onto the man it was meant
to miss, and between two men three strides apart (mid-off and long-off)
away from one was onto the other. And a man going after it, the one in the
deep chasing it to the rope and those getting across, runs to beside its
line on his own side and is beaten there (`CHASE_KEEP`, 1.2 metres, the
`beside` in `Field.ground`): sent to a point on the line, he got there with
the ball and it went through him. Classic's camera hid most of it; the
Dynamic camera and the replays showed it. `tests/field.test.ts` sends a four
every four degrees from fine leg to third man through the Blast's and the
Test's fields and holds every man's hips more than a metre off the ball all
the way. Only the picture: what the ball scores was settled before.

The dive itself is from a clip the owner sent of a fielder diving full
length on his front. As his chest hits the turf both shins flick up behind
him, knees bent and soles to the sky, held up through the slide and let
down as he stops (`DIVE_FLICK`, the `flick` in `dive`); trailed flat along
the grass, the legs read as a dummy dropped on its front. He gets up the way
the clip does (`rise`, `RISE_KEYS`): pushed up on straight arms onto all
fours with his knees drawn under him, up onto his knees, and stood, over
1150ms; gone straight from flat out to kneeling, he was lifted off the grass
by nothing. `fielder-sheet.html` draws the dive side on in two rows, on the
fielders' build the game uses (`connected`), and the fielder tests hold the
knees bent through the slide and the hands and knees on the turf with the
hips up between them.

## The late cut

The late cut (`'LATE_CUT'`, `LATE_CUT` in `src/entities/Batter.ts` and
`src/config/gameplay.ts`) is an ordinary stroke, no meter, in every mode, at
pace or spin: the swipe down and to off, between the cut and the block
(`SWIPE_ZONES`), or D and S together, D first — S alone commits the block at
once. With a full meter, at a ball that can be
scooped, that diagonal is still the reverse scoop; anywhere else `playedAs`
turns the reverse scoop's input into the late cut where it used to be the
block.

Built from a coaching film shot from in front, square on the off side and
from the bowler's end. The back foot goes a long way back towards the stumps
and across towards off (`LATE_CUT_LOAD_MS`), and he sinks on it until the back
knee is nearly on the turf, the front leg left where it was, bent, its knee
sent forward over its foot rather than out to off as a standing knee is (it
rose to his hips where the bat comes down). The bat is held high while he
goes down and comes down late and steep, the hands out at his hip, the front
elbow ridden up on `leadElbow` as the drives' is, to meet the ball beside the
back pad at `LATE_CUT_CONTACT_MS`, `LATE_CUT_MEETS_AT` behind where every
other stroke meets it, with the face open to third man (`riding`, turned once,
on the way down). Not struck: the blade goes on down until the toe points at
the turf behind him, held there with his head down over the hands
(`LATE_CUT_CLOCK`), then lifted out towards point, clear of the back arm, as
he gets up into his guard.

It wants a ball going past off stump (`COMPATIBILITY`'s `LATE_CUT` column):
across one on the stumps he misses it and is bowled. On its ball timing names
it (`lateCut` in `ShotResolver.ts`, both resolvers): middled four along the
ground to third man (`SHOT_ANGLES.LATE_CUT`), never six; a shade under two or
three (a single or two in a Test, where nobody runs three); held back one or
two (one); poor off the edge to the keeper three times in four, else a thick
edge for a single. A bouncer goes through to the keeper. `?latecut=1`
(`lateCutsEvery`) bowls nothing but pace aimed at off stump or wider, in any
mode, and is practice. It is `lateCut` in the batter tests' `PLAYS`, and
`cover-drive.html` has it beside the drives, the hook and the spinner's cut.

## The slog sweep

It comes in two versions, three in ten and seven, scored the same (`SLOG_ODDS`,
`slogVersionOf`); `?slogv=1` or `2` asks for one and is not practice, and
`?slog=1` bowls its ball every time with the meter full, any fair swipe
perfect, which is. Version two (`src/entities/slog.ts`) is Astra's study: down
on a planted back knee, the chest turned right round over it and the bat
wrapped behind the helmet. It is asked of the swing as version four
(`slogSwing`), and is brought on to the game's ball as the pull's version three
is: met seventeen milliseconds after the study's, where its own swing brings
the blade up to the spinner's height (`SLOG_V2_CLOCK.meet`,
`SLOG_V2_MEETS_AT`), all of him going across for the line, on a clock hurried
to version one's 240 ms and 1340. Its trousers are cut for the lunge
(`Fit.backKnee`, `ConnectedTrousers.update`). `--slog2` sweeps it.

The scoop and the reverse scoop (`src/entities/scoops.ts`) are Astra's studies
too, in place of the first two and always played: no odds. The ball comes 150
and 240 ms after the swipe as it did, the study plays at its own speed from
the ball to the finish, and the whole of each is about a second and a quarter.
The scoop meets the ball `SCOOP_MEETS_AT` down the pitch and the reverse
`REVERSE_MEETS_AT`; swung without that, he is drawn far out of place. A ball
lower than a stock one, down to a yorker, is met sooner or further down the
blade (`scoopClock`, `lowness`). The reverse goes down on the front knee
(`Fit.frontKnee`) and draws round elbows (`Fit.roundElbows`, `BendingLimb`).
`?scoop=1` and `?revscoop=1` bowl nothing but their ball with the meter full,
and are practice (`?reverse=1` is reverse swing). Sweep them after a change with
`node scripts/straight-drive-clearance.mjs --scoop` and `--reverse`.

Version one (`SLOG_SWEEP`, its clock `SLOG_CLOCK`, in
`src/entities/Batter.ts`) is the meter's stroke at the spinner, rebuilt from
a broadcast recording in three angles. A long lunge down the pitch, the bat
high behind the back shoulder, then down behind him and through flat out in
front of the front pad, the arms long: it meets the ball `SLOG_MEETS_AT`
further down the pitch than the drives (`meetsAt` in `src/Game.ts`), a long
way from his body, his hips forward over a front shin held upright and the
back knee on the turf (`tests/sweep-geometry.test.ts`), the body following
the ball's line all the way across, the hands out in front of him from the
backlift on (`down`, after `drop` brings them down by the back hip with the
bat still cocked). After the ball it keeps going round: at the bowler at
chest height, up over the leg side with the hands out that way, upright
beside his head, then over the top and down behind it, his chest turned
square to the leg side so the back arm comes up in front of his face; home
down in front of it. The face rides the handle from the swipe (`riding`);
after the ball the forearms roll it over once, evenly, through the climb, so
behind his head the flat face looks at the sky and the curved back lies
against him (it came down face first onto his shoulders riding the handle
alone), and it unwinds once on the way home. The finish is held a good while
and the way home unhurried: from the finish his clock runs slower, as the
hook's does (`SLOG_HOLD_MS`). Kneeling, the back shoe's toes point down the
pitch so its sole faces the keeper (`backFootYaw`); turned side on, the sole
faced square. Sent straight up the pitch and over his head
from the ball, it read as another stroke; and a backlift leaning over his
head brought the bat down through the back arm, which nothing tested until
the batter tests held the blade off both sleeves.
The orthodox sweep (`FLAT_SWEEP`) is still built on the kneel the slog was
before (`KNEELING_SWEEP`) and meets the ball where the drives do. It is
`sweep` in the batter tests' `PLAYS`, with its `meets`.

## Super10: ten overs, five bowlers

Super10 (`SUPER10` in `src/game/modes.ts`, its numbers in `src/config/super10.ts`)
is the Blast's ball for ten overs: `resolveShot`, the confidence meter and the
charge, coloured kit and the Blast field, played at the canopy (`groundFor`)
and always under lights, whatever the clock says (`light` in `src/Game.ts`;
no Lights row on its pause card), with the LED stumps (`brand` in
`GameScene`, below).
Five wickets and five batters, by how many are down (`batterAt`), each named
walking out (`walkingOut`: OPENER, NO. 2 … NO. 5), each with the Test
Marathon's own windows and nothing narrowed (`windowsAt`, read through
`windows` in `src/Game.ts`): the first two the Marathon opener's, the third
its No. 3's, the last two its tailender's, the same to the last ball. The
first build had three wickets and cut the window for a six to six tenths
(`SIX_WINDOW`, gone), because in the Blast's ladder a perfect swing is a six;
with the field it was too strict, and the last two overs narrowing every
window by fifteen per cent went too. The one difference left from the
Marathon is a fast ball's: the Blast's ladder shrinks its windows by
`GAME.fastTimingScale`, the Marathon by Survival's.

Five bowlers bowl two overs each, never two running (`scheduleOf`): the swing
bowler with the new ball in overs one and three (the Marathon's swing, late, no
reverse: `SWING_LEVEL`, and the Marathon swing bowler's own balls at his speeds
and time to the bat, about 150 and 0.55 seconds: `bowledAs` in the plan, where
the Blast's arcade timing had the ball take 0.8), the seamer (the Blast's own over) in the second, the
spinner always fourth and the sling bowler (the Marathon's express bowler)
always fifth, the spinner and the seamer in the sixth and seventh in an order
drawn off the seed, and the death bowler and the sling bowler closing it, eight,
nine and ten. The generator takes it as a fixed schedule (`blocks.fixed` in
`SUPER10_PLAN`, `src/game/DeliveryGenerator.ts`). The death bowler is new and
bowls nowhere else: his over is planned at its top as the express bowler's is
(`placeDeath`, `DEATH_OVER`): two yorkers, one of them often wide of off, a
dipping slower ball, half the time a slower bouncer, the rest full and quick at
145 to 158 (about 141 to 147 on the gun; at 135 to 145 a playtest found him
too slow for the death), every ball flagged `death`.

His action is `DEATH_ACTION_V2` (`deathFast.ts`, `docs/death-fast.md`), read off
two clips on the fast bowlers' machinery; `?deathv=1` draws it on every fast
bowler's ball and is not practice. He sets off 216 ms before the run-up's
clock (`Bowler.lead`, `runLead` in `Game.ts`), so his run is longer and the
ball's timing is not. `fast-bowler-clearance.mjs over death`.

His old action, now only in the viewers (`DEATH_ACTION`, `DEATH_RUN` in `src/entities/Bowler.ts`), was built
from slow-motion clips of the most famous death bowler, from behind the batter
and side on, and he is never named: no bowler is, in any mode, and players tell
them apart by their actions and the speed gun, which Super10 shows on every
ball. A short, choppy run (its own `stride` and `accel`) with the ball at his
belly in both hands; the ball arm looping out wide to his side and up above his
head before a low hop (`loop`: the one arm path in the game that leaves the
carry before the bound), the front arm thrown straight up beside it from the
take-off, so both arms are up through the hop; front-on all the way; then the ball arm once all the way round from
over his head, straight — over in front of him, down past his hip, up behind
him and over the top to the ball — slow from the top and quickening all the way
to the release (`loop.turn`, `loop.spin`; it is behind him at `loopDrop`), the
front arm pulled down straight in front of him from there, a little ahead of
the ball arm (`FRONT_LEAD`), to hang straight down at his side, square to the
ground, as the ball goes (`frontPull`), then carried on round, straight, back
past his hip and up behind him until it points at the sky beside his head as
he folds (`frontAfter`, on the ball arm's clock; the loop branch of
`frontArmAngle`); a deep fold and the back
leg kicked high. The first build only dropped the arm back and whipped it over,
half a turn; the second held the front arm out level at the batter and turned
it on round behind him like a windmill, which a playtest said was not his.
The elbow's hyperextension is left out: the bowling arm is one straight limb.
`tests/bowler.test.ts` holds him to every rule the other two actions keep, and
`tests/super10.test.ts` to what makes him his.

The field (`src/game/super10-field.ts`, in `tests/super10-field.test.ts`) is
nine men, set from the fields T20 sides use: the claude.ai artifact "The T20
Field Book" (https://claude.ai/artifact/C3YAV9BVN4v4QGCUHPEfZX), fourteen
fields with the situation each is for. The positions (`POSITIONS`) are the
book's angles but four: mid-off and mid-on stand eighteen degrees off
straight, a little inside the picture (a phone's camera behind the bat sees
about seventeen either side at their distance), where at the book's
twenty-four nobody ever saw them; and long-off and long-on twelve off it on
the rope, in the picture too, seven and a half metres off the line of the
stumps and clear of the sight screen (`SIGHT_SCREEN`). Nobody within fifteen of another man at
his depth, a man in the ring off the line of the man behind him (`IN_LINE`);
no slips, gully or short leg, so the book's slip is a point or a backward
point. The new-ball attack's two men back are deep third and long-off, where
the book's deep fine leg put both behind the bat in the first over. Each bowler has two of the book's
fields (`BOOK`, `PLANS`), his first and his other: the swing bowler New-ball
attack and Square riders, the seamer Hard length and Square riders in the
Powerplay and Cutters and the Straight field after it, the spinner Leg-spin
strike and Spinner attacking, the sling bowler the Short-ball field and
Cutters, the death bowler Wide yorker and the Straight field. Two men back in
the Powerplay and five after it, as the book has them, but the spinner
attacking with three. A field is set at the top of an over and kept for all
six balls, its men stood straight on their marks (`Field.standOn`): nothing a
ball does moves a man. The first build plugged the gap a boundary had gone
through, and walked the men to every new field, and the player saw the field
change every ball and men forever running about. Which of the two is his
(`planFor`): the spinner attacks a new batter, a wicket in the over before his;
any other bowler takes his other field only when it has men back on the lines
of more of the batter's last eight boundaries than his first does, two at
least. A bowler bowls to the field he set (`BOWL_TO` in
`src/config/super10.ts`, by the field, told to the generator as `field`): the
wide yorker wide of off, the straight field and the cutters at the stumps and
the pads. There is no captain: the bowler signals a man (`signal` in
`Fielder.ts`, chosen by `signalFor`, `GameScene.bowlerSignals`) only when he
takes his other field or Power Surge brings two in, and the next ball waits
for it (`Field.settled`).

In Super10 the swipe steers the stroke (`steerOf`, `steer`): every ordinary
stroke has an arc on the ground, and the swipe's place inside its zone is the
ball's place along the arc; a key plays the middle. The leg side's one swipe
is the flick, the pull, the hook, the pull off the spinner or the sweep by the
ball, each with its own arc. Steering into the outer third either side
stretches the stroke (`STRETCH`), which turns a clean hit into a mishit half
the time. A stroke reached for that way is `stretched` on the outcome, and
the call says STRETCHED · OFF THE TOE under it rather than the timing, as a
well-timed stroke the line did not suit is WRONG SHOT FOR THE LINE: both
read PERFECT TIMING over CAUGHT before. The meter's strokes — the charge, the slog sweep, the scoops — are
not steered and the field never stops them. The steered line arrives on the
outcome as `angle`, and `sectorOf` in `src/scene/flight.ts` lays the timing's
bend on it, so what the field judges is the line the ball is drawn along.

A ball is fielded by how far it passes the nearest man (`fieldRules`, laid on
`resolveShot`'s answer in `resolve`): a four along the ground within
`RING_REACH` of a man in the ring is stopped half the time, a middled one a
quarter (`RING_STOPS`, the softened ring), and a two or three half the time;
a ball a man in the ring fields is always a single, never a dot ball and
never two. Within `DEEP_CLEAN` of a boundary rider a four is cut off, within
`DEEP_REACH` saved or beaten, and one he fields is two or three, never one
(`DEEP_TWO`); a six not middled is caught on the rope when he is under it, and a
middled six clears everybody. The outcome carries the fielder (`fielder`) for
the call (STOPPED · MID-OFF, CUT OFF · LONG-ON, LONG-OFF · ON THE ROPE,
`fieldLine`) and the scene: in the picture he gets across to it (`toRider`),
out of it the ball flies out of frame and the side label it went past says his
name (`FieldUi.light`). Catches everywhere are dealt a step, a run or a dive
(`findCatch`'s `running`), and a man who can get there on his feet runs in and
takes it on the move (`RUNNING_CATCH` in `planCatch`): about half are taken
standing under it, a third running in, the rest diving. Asked to be stood still
under it four tenths of a second early, every catch but a dolly had been a
dive. A ball along the ground that beats a man by more than a dive gets him
across towards it a few strides (`NEAR_MISS` in `Field.ground`), where he used
to stand and watch it go past. Straight at a man in the ring along the ground
(`RING_STRAIGHT`, a metre and a half) it is a single at the most, however hard
it was hit. A ball the field's rules give a man along the ground he fields
(`Field.fielded`, from `toRider`): with time to get behind its line he gets
down on his haunches and collects it in both hands as it comes (`collect` in
`Fielder.ts`), and without, or saving it on the rope, he runs and dives full
length and holds it, and gets up; then he throws it in to the bowler
(`throwToBowler`, which a ball picked up in the field shares). He used to walk
up to it once it had stopped. A save on the rope rolls the slower
(`flightOf`'s `saved`) so he has the time to get to it. `fielder-sheet.html`
(`src/fielder-sheet.ts`, `scripts/fielder-sheet.mjs out-dir side bat`) draws
the collect, the dive saving it and a running catch frame by frame. Power Surge
lights up at the end of the fifth over and is taken in the break before the
sixth, seventh or eighth (`surgeOffered`; its chip, or P), the bowler waiting
`SURGE_WAIT_MS` at his mark while it is offered; not taken, it goes on by
itself in the ninth (`surgeAuto`), and the tenth never has it: the two men back
nearest straight come in, each to the free place in the ring nearest his line
(`up`), clear of every man there; brought straight in along his own line,
long-on stood at mid-on's shoulder. `scripts/super10-sim.ts` plays all of it with a
steering player: a pro about 190 (typically 196, the best near 255), a regular
98, a beginner 36 with a boundary in twenty-four innings of twenty-five, and no
meter strokes in any of it. With three wickets and the narrowed six it was 172,
86 and 28; with the Marathon's three as they are, 155, 59 and 20.

The scene draws six of the nine (`drawnOf`: the six nearest straight), stood
on their new marks when the field changes (`Field.standOn`,
`GameScene.super10Field`).

The field is shown in two corners (`src/ui/FieldMap.ts`, Figma section 16A,
`422:5003`), both live all innings. Bottom right, the field map: only the
ground and the dots, never on a panel — a dark see-through ground under a
white rope and a white dashed ring, the fielders red and the batter blue
whatever either side wears (the kits' own colours lost the dots whenever a kit
was near the other side's or the grass), the ball's line yellow on a dark
edge; a new field has the dots slide to their places as a ring pulses twice
and the field's name floats over it on a quiet dark glass chip (WIDE YORKER · 5
OUT, FIELD CHANGE · …; it was a white pill in the display face every over,
the loudest thing on the screen, and it is not put up over the enlarged map,
which shows the new field itself);
it is a plan of the ground, not a scale drawing (`onMap`): the ring's men
inside the dashed circle, the boundary riders just inside the rope, which to
scale stood a few points apart, the ground being twenty-eight metres square; after a shot the ball's line is drawn to where it went, and the man who
caught it or got to it is lit with a yellow ring (`takerOf` in `src/Game.ts`:
the field's rules' man, or the drawn man the scene sent for a catch,
`Field.catcher`), until the next ball; a tap (or F) enlarges it from its
corner, to 150 square over it, and it stays up, kept live, until it is tapped
again or F is pressed, or the innings ends: the end card, the pause sheet and
every other screen over the game hide it, and each innings starts with it in
its corner (left up, it stood over the end card's keys); it passes every other touch through, so a ball can be
played with it up. Put back by itself at the bowler's first stride, it was gone
before anybody had read it, and at 264 square it covered most of the pitch;
180 still sat over the batter's off side. It
grows out of the corner map's own place and shrinks back into it
(`s10-grow`, `s10-shrink`, the corner fading out and back in under it); it is
redrawn from the corner's a frame after a shot or a new field (`drawBigSoon`),
since the line and the men's new places go on the corner at the next frame and
copied before them the enlarged map had no ball's line; and it
has its own thinner lines and smaller dots: the corner's drawing scaled up two
and a half times had lines two and a half times as thick. Nothing is written
over it: the over, the men out and the field's name it once carried, with Tap
to shrink, were taken off it, and a field change is said by the tag alone.
Bottom left, Power Surge (`SurgeState`): locked to the end of the fifth over,
gold and breathing in the breaks it can be taken in, its ring emptying over
the bowler's wait; a ring filling a sixth a ball through its over, with POWER
SURGE over the ground when it is taken and a SURGE badge under the scoreboard;
a grey tick once used. A first Super10 in a browser opens with its rules
(`SUPER10_STEPS` in `ShotsIntro.ts`, kept in `hitman-field-intro`), after how
to hit and the meter where those are still due, on the coach cards in Volt:
Ten overs (the overs box outlined, `overs-cell`), Five wickets, Watch the field
(the map held up enlarged just over the card, `FieldUi.coach`, outlined and
tagged beside it, then shrunk back to its corner: the corner map is under the
card, and lifting the card clear of it made this one card jump up the screen)
and Play in the gaps, drawn at the bat
(`gaps`, `.mi-gaps`: two fielders in the map's red and the ball's line drawn out
between them). The surge is taught by its tag when it first lights up.
The pause sheet has no field map: it was there, drawn solid, and was taken out
(`super10-check` holds that). The design's assets could not be
downloaded into this build, so the bolt and the rings are drawn in code.

Super10 is a mode of its own on the boards and in the careers, as the
Blast, the Marathon and Survival are (`CareerMode` and `BoardMode`
`'super10'`, `modeAsked` names it on the server, which took anything it did
not know for the Blast). Its board (`src/game/super10-board.ts`,
`SUPER10_LADDER`, keys under `super10:`) ranks each player's best team total
in one innings, then fewer wickets, then more sixes, then whoever got there
first, as the designer set it (`packSuper10`, its own packed key: the
Blast's is sized to thirty balls and full). Beside it is Batters
(`SUPER10_SOLO_LADDER`, keys under `super10one:`): the best innings by one of
the five, ranked and packed as the Marathon's Batters are (`packSolo`, runs,
then not out, then fewer balls). The innings is posted with each batter's
figures (`super10FiguresFrom`, `battersOf` off the balls), and `submitSuper10`
writes the team row exactly as before and the best of the five beside it
(`super10SoloOf`) only where they add up to the side
(`super10BattersPlausible`): batters that do not, or a browser from before
they were sent, cost the team row nothing and put nothing on Batters. Both
come in one answer (`?mode=super10` carries `solo` beside its rows, a post's
answer `solo` beside its standing), and the ladder pill reads Top score,
Batters, Runs. Innings played before it shipped were never split, so Batters
starts empty. Its career (`Super10Career`,
`SUPER10_CAREER`, keys under `super10career:`) adds up innings, runs, sixes
and fours, and counts the team totals of a hundred and two hundred, which
the kits are earned on; its one career board is Runs. Its own tier ladder
reads career runs: 750, 7,500 and, set by the designer for limited overs,
25,000 (`TIERS`' `super10`). Its career card is its own at every rung (Figma section 22,
`613:5379`): the Super10 mark in place of the game's, ink with violet slashes
at Debutant, brushed violet at Emerging Player, black chrome with lightning
shards at Star, and at Hitman gold foil on ink, a Volt glint in the edge, the
badge and the bar, the figure and the name pure gold, nested gold plates at
the 12° lean out of the corner. The shapes are `SUPER10_CARD_ART`
(`src/game/super10-card-art.ts`), drawn by the page (`cardMarkup`, so My
Stats and Level Up's flip) and painted by the share card (`paintTierCard`,
`SUPER10_MATERIALS`) from the one list; the colours are
`.st-card.is-super10` and, for the walk-on's card and the profiles' ground,
`.is-super10.tier-*` in `profile.css`. A named player's innings is posted by itself
and counted, as every mode's is; the end card's rank hero, the Leaderboard's
Super10 tab (`super10Body` in `Board.ts`, `showSuper10Board`, shown where
Super10 can be played, `showSuper10Tab`), My Stats' figures
(`super10Facts`), profiles and chases all carry it, and the year recap
counts it. It keeps its own best in the browser (`hitman-best-super10`), so
a Super10 total never moves the Blast's. Its star prompt asks about it by its logo after its first finished innings (`NEW_MODES`), with two follow-ups of its own, how ten overs felt and what made it (`tlength`, `tbest`); `?rate=1` has a SUPER10 key. The
Pages tester build (`SUPER10_ONLY`) keeps nothing and its innings are
practice, the card saying the mode is still being built. Super10 is played
everywhere but the Survive-only build (`SUPER10_OPEN`): from
Choose a mode, from PLAY SUPER10 under its story and by `?mode=super10`. It
was off production only until its release, which the merge to production is.
`scripts/super10-post-check.mjs` follows a named player's innings onto its
board, its Batters and its career, and checks the Blast's are untouched.

The card is the Blast's in the brand's colours (`endSuper10` in the HUD,
`is-super10` on `#end`, its rules at the foot of `src/super10.css`): the band
violet over ink with paler violet chevrons, the 10 of SUPER10 in Volt, and the
over by over for ten overs (`super10ChartMarkup` in `EndCard.ts`) — bars half
the Blast's width so ten fit, a six Volt, a four violet, a wicket raspberry,
each over's runs over its number and the number in its phase's colour
(`super10Phase`: the Powerplay Volt, the middle violet, the death white), and
a gold bolt over the over Power Surge was taken in. Under it the Marathon's
batting card, worked out from the balls alone (`battingOf`: each ball is the
man in's, the next is listed once he faces one, the man still in starred).
Super10's five all bat the player's way round, so no LH chip.
`scripts/super10-check.mjs` plays one through on the dev server: the bowlers in
the schedule's order, one real ball from each kind with his own action, the
speed gun, the No. 2 named after a wicket, the field map and Power Surge in
their corners, each over's field and the bowler signalling it, the ball's
line on the enlarged map, the four rules cards once, the card's heading and
its line, and nothing sent.
The actions are looked at in `bowler-sheet.html`, every action a row at the
same moments, from the batter's end or side on (`scripts/bowler-sheet.mjs
out-dir batter side`): a software-rendered game's clock does not land a
screenshot on the frame it was asked for, and the sheet does.
`bowler.html` (`src/bowler-preview.ts`) has all three actions live in 3D, on a
pitch with a batter at the far end, with a camera to turn round him, set views
and one that follows his run; `scripts/bowler-artifact.mjs` builds it into
one file, as `cover-drive-artifact.mjs` does the strokes.

## Super Knockout, stage one: the practice room

`?knockout=1` walks out into a Super Knockout practice room (`PRODUCT.md`,
Figma "Super Knockout · Final"): the player and eleven subs, the Blast's ball
with one wicket, the bottom totals knocked out at the end of each of the first
four overs (two, two, three, then three: 12, 10, 8, 5, 2), and the last two
batting the fifth, the final, for the higher total. A cut takes exactly its
count and no more: those out go first, and if more are out than it takes, the
best of them stay on their totals (they bat no more); a tie on the line takes
both through. So the match is only ever settled in the final, which the owner
asked for after a room was won in the fourth over: the old cut took everybody
out at once. The final ends on its last ball, the higher total winning, then
not out, then fewer balls, or sooner once settled: one of them out and the
other past them (`aheadInFinal`, `nextCut`). The rules are `src/game/knockout.ts`
(`KnockoutRoom`, `cutOf`, every case in `tests/knockout.test.ts`); the subs
bat the very delivery the player was bowled through the Blast's
`resolveShot`, each with a timing spread of their own (`SKILLS`) and a share
of wickets seen off (`KEEP`, 0.8), tuned by `scripts/knockout-sim.ts`: every
room reaches the final, and is won by 86 to 113. At 0.65 the final's two were
mostly out before it began and one room in six was settled on its first ball,
which the owner, watching, saw as the room ending early; at 0.8 both are still
batting in six finals of seven. Out, the room plays on without the player to the
cut that takes them, at once.

It is bowled over by over (`knockoutPlan` in `DeliveryGenerator.ts`, the
owner's plan; `tests/knockout.test.ts`'s "the bowling"): the first over the
seamer pitching it up, seam and swing only with three fuller balls, no
yorker, no bouncer, nothing quick or slower, so everybody gets going; the
second the seamer with the Blast's bouncer back but still no yorker; the
third the spinner; the fourth the swing bowler or the sling bowler, a coin
off the room's seed so every seat faces the same (`swingFourthOf`); and the
fifth, the final, the death bowler. Five overs is the match (`maxBalls` 30). A plan holds an over back through
`overRules` (`OverRules`): the yorker owed for sixes waits for an over that
allows it, and the bouncer's roll is still made so the seed's stream moves
as it would. It moved the subs' rooms hardly at all (the winner's median 86
to 84) but fewer collapse early.

In the game (`knockoutBall`, `knockoutView` and `blastOver` in `src/Game.ts`)
it is a Blast innings with `KNOCKOUT_LIMITS`, on the owner's own scoreboard
(Figma Battle Royale page, section 47, E1 as the owner redrew it,
`946:7922`): 242 by 64, the total and the overs in a pill of Knockout Red
at a fifth over the board's dark (the frame's paint is at 20%; drawn solid
it was far too bright, the owner saw) (OVERS under them, FINAL in the
final: `oversWord`), this over's six balls beside it as round chips
(`#ko-over`), and under a hairline CONFIDENCE and its slim meter; no LAST
cell, no place cell and no "/0" (`.score-bug` as a grid in
`src/knockout.css`). The keys beside it are in the board's own dark, the
sound and the pause alone (`#board` off: a practice room has no board). The place is
in the knockout bar along the foot (`trackOf`, `src/ui/KnockoutBar.ts`,
`.ko-track` in `src/knockout.css`), 370 by 74 off the design: across its top
what is at stake and when, in so many words (`eyebrowOf`: BOTTOM 2 KNOCKED
OUT IN 4 BALLS, … AFTER THIS BALL, or THE FINAL · HIGHER TOTAL WINS · 3 BALLS
LEFT; END OF OVER 1 · 2 GO, the owner found, said neither) and #9 OF 10; then every seat, worst on the left, those knocked
out in grey, the drop in red, the safe in green, the cut a white line between,
the player's face riding it by their place (the phone's own seat, `room.you`:
it looked for seat 0, the host's in a match with friends, so a guest leading
the final had their face at the bar's far left, as the owner saw, 20 November
2026); GONE, DROP and SAFE under their stretches (BEHIND and AHEAD in the
final, stood either side of the line, `is-final`: centred under one seat each
they ran into each other); and over the face, only where it
matters, a pill: NEED 5 RUNS TO BE SAFE (TO WIN in the final), 2 RUNS CLEAR
(AHEAD), or LEVEL ON THE LINE · SAFE. "3 TO SAFE" in a scoreboard cell said nothing, the
owner found, and a longer line pushed the bar into the keys with the meter
full. The bar reacts to where the player stands (`Track.mood`, the claude.ai
artifact "Knockout Bar Motion"): calm, a slow green breath and a sheen along
the safe stretch; edge, within `EDGE_RUNS` of somebody in the drop still
batting, an amber pulse, the cut glowing and a dashed line crawling from it to
the face; level, a teeter on an amber cut; the drop, a heartbeat whose tempo is
the deadline (72 a minute with six balls left in the over, 132 on the last,
`--ko-beat`, which the screen's red edges beat to as well), ripples, the red
seats throbbing, the pill thumping, and flames and embers off the red seats on
a canvas (`.ko-fx`), their tips kept under the bar's words; behind in the
final (`'final'`), the fastest beat, the cut flashing, and a fuse in place of
the flames, burning from the end of the bar further from the face to the face
as the final's balls run out. Between two answers it plays what happened (`moment`): the cut (the seats
it took flash white and go grey, SURVIVED floats up), climbing out (a spring
over the line, SAFE), falling in (a stumble, a shudder, the pill dropping in),
and the need ticking down. Loops are CSS; moments are Web Animations, never a
class restarted mid-ball; the canvas runs only while the player is in the drop
and for the embers after. Under reduced motion the colours, the cut and the
words stay and nothing moves. The guard's line and the cut's call stand above
the bar and its pill (`body.knockout-mode .phase-label`). The screen's edges
beat red while the player is in the drop (`.ko-edge`), and a cut is called on
the next guard (`cutLine`). Replays are off. The match ends on
KNOCKED OUT or WINNER (`src/ui/KnockoutMoment.ts`), each ending exactly on
its Figma frame, K9 v2 (`858:6160`) and K11 (`858:6267`) on the Final page
(K9 v2's spotlight re-aimed in both onto the pool under the face, which the
first frame's beam came down left of):
the places, sizes, colours, the rays' conic gradient and the grain are read
off them, and the way there is the claude.ai artifact "Knockout Moments", on
one clock as the Verdict is. The card is out of sight underneath while it is
up (`ko-up`), so what shows through K9 v2's dark is the match, blurred. Its
keys are LEADERBOARD, in the knockout's gold on a warm dark face with a trophy
(in the design's slate key it read as switched off beside BACK TO ROOM, the
owner found), and PLAY AGAIN in Knockout Red
(`board` on the moment's keys, `openStandings` in `src/Game.ts`). It was
SCORECARD, and WATCH ON while the room played on: the owner, out early in a
match, could read the scorecard or go back to the room and had no way to see
where everybody stood (19 November 2026). It opens the room's Results screen
(below): while the room is still being played, live (`live` on `ResultsView`:
LEADERBOARD over who leads, the over and how many are still in, every seat
as it stands, kept up as balls arrive through `hud.knockoutStandings`,
redrawn where it is scrolled to); once it is over, its Results. The innings'
own scorecard is not reached from there any more. SHARE is a square green
key at the head of the row (`#ko-share`, `.ko-share-key`), so neither of the
two gives up its place, and sends the finish as a picture (below). Under the
row, CHANGE MODE (`#ko-modes`, `.ko-modes-key`, `knockoutModes` in
`src/Game.ts`; Battle Royale page, section 59): the way home, quiet, the keys
moved up 32 for it (`has-modes`). Out early, the end screen and its Results
led only to each other or to another room, and a friend of the owner's could
only reload the page (30 November 2026); every other mode's end card has a
MODE key. Its icon is that key's grid drawn finer (`icon-modes.svg`, a 1.5
stroke): a carousel of posters was tried and the owner kept the grid,
cleaner. It lands on Choose a
mode with Super Knockout in front, the room let go. A practice room, a
match over and WINNER go straight there; out of a match still being played it
asks first in the challenges' leave sheet (`knockoutLeave`, `#ko-leave`:
LEAVE THE ROOM?, STAY the wide key), since leaving lets the seat go: the
place stands and pays, and only the room's next match goes on without them.
`knockout-check` and `friends-check` walk both.
KNOCKED OUT opens on the glass break (Figma section 37, "Knocked out,
version 2: it should hurt", `830:8574`, the owner's pick on 18 November
2026), about 3.4 seconds before the keys: the hit, a white frame and the
screen kicked 8 pixels (`broken`, the host's `translate`) with one heavy
knock; the screen cracking out like glass from where the stumps stand
(`origin` on the view, `stumpsOnScreen` in `src/Game.ts`; the cracks
`glassOf`, rays, branches and a web's rings, drawn to the front's reach by
`cracks`) with the colour draining after the front (`.ko-drain`, a
backdrop grey cut to a circle opening from the stumps, which also takes
the blur when the lights go out: a backdrop filter on the moment itself
would leave it nothing to grey); at `GLASS.shatter` the player's own
scoreboard, put back over the card for it (`ko-glass`, the knockout's
dress with it), breaking into a fan of shards from where the cracks reach
it, copies of it each cut to one shard and falling with gravity off the
foot (`breakable`, `Shard`), the keys staying; then the standings, the
player through the cut line and out of the bottom of them, tumbling and
shrinking, the row behind closing up; and from the lights going out on,
K9 v2's beats as before, `LATER` on. A tap skips to the end; under reduced
motion it is the end frame standing still. It is heard in the owner's
clips (18 November 2026): the three cracks of one recording, cut apart
(`src/assets/knockout/crack-1.mp3` to `-3`, out of "Glass Cracking" at its
three hits), as the cracks run out, the shatter (`shatter.mp3`) as the
scoreboard goes, laid over each other (`GameAudio.layer`: `play` stops the
last clip), and Moye moye (`public/moye_moye.mp3`, the `knockout` track,
from its top each time and let through at half the card's level, being 7
dB hotter) from the lights going out, as music, so the sound key's music
setting takes it; the card's own track stays away while knocked out
(`end`), and the cues are `MomentSound`, heard once each on the moment's
clock, a crack skipped past by a tap left unheard. Before it, on the ball
itself, the hit-stop (section 37's first beat, the owner's word): the
player's wicket in a room holds the game's clock still `HIT_STOP_MS`
(120) on the stumps flying when bowled (`onStumps`) and on the call for
any other way out (`presentResult`), once a ball (`knockoutHit`), with the
screen kicked 8 pixels, a white frame (`HUD.hitStop`, Web Animations on
`.ko-hit`) and a heavy knock; under reduced motion the hold alone, and a
free hit's wicket, not out, has none. `__cricket.knockout().hitStops`
counts them, and `knockout-check` bowls a real yorker on `?yorkers=1` for
it. The switch is practice (`practice.ts`): no
board, no career, no points, and a room of subs never scores any. Not in the
Pages builds. The free hit (`KNOCKOUT.freeHits`, `grantFreeHits`): after
each over's cut the top three still standing get one ball of the next over
as a free hit, then the top two, then the top one, anybody level with the
last of them too, none in the final; a wicket on it does not count and its
runs do. Which ball, and what it is, is the room's, off its seed
(`src/game/free-hit.ts`, `freeHitBall`, every case in the knockout tests):
never the over's first (the owner's word), and a hard ball for the bowler —
the seamer's yorker, bouncer, slower ball, full one or swinger, the spinner's
ball tossed up or his arm ball, the swing bowler's swingers and yorker, the
sling bowler's yorker, bouncer and slower ball — which the plan bowls there
whatever the over would have (`hardBall` on the plan, `hardNow` in the
generator), so every seat faces it. The player is told on its own ball, as
the bowler sets off for it and not before (`tellFreeHit` in `src/Game.ts`,
from `setPhase`; `freeHitTold`): it went up the moment the ball before it was
dead and stood through the whole walk back, which the owner found too early
(20 November 2026). Between balls, with its ball next, nothing shows
(`knockoutScreen`'s third argument keeps it off the ground's screen then).
A popup at the cut, FREE HIT EARNED, and the scoreboard ringed gold
all over were tried before and the owner found them distracting; earning one is
counted, `knockout-free-hit-earned`, and never shown. From his first stride,
as the owner drew it, combining two of the five quiet ways in section 48
(Figma Battle Royale page, `953:8055`): the screen's edges glow cyan
(`--ko-fh`, #4efffc: red is the drop, green safe, gold the reward and light
blue the meter), on full and settling while the ball is bowled
(`.ko-fh-edge`, `ko-fh-next` with `ko-live`, `ko-fh-on`); the ball's slot is
FH in the same cyan (`--ko-fh-chip`, magenta at first, which the owner had
made cyan to match the edge) and keeps a cyan edge once played
(`knockoutFreeHit`), as the held list's FH tag does; the line under the
pitch says FREE HIT through the run-up and the flight (`phase` in the HUD);
and the ground's screen says FREE HIT in white over a magenta glow while it
is bowled (the game's `scoreboard`, painted by `paintFreeHit`), coming on in
`FREE_HIT_IN_MS`: a cyan line opening the
screen from its middle, the glow blooming, the letters slammed in one by
one from big with a cyan flash as each lands, cyan slashes at the lean
sliding in either side and a light run across the words, which runs again
every few seconds while it is up (`freeHitGlint`). It is a function of the
time since it went up (`freeHitAt` on `Showboards`), painted at the
stings' fifteen a second only while it moves (`freeHitFrame` in the
screen's key), and still under reduced motion. The player's wicket on it is
turned not out in `resolve` before the score sees it (`freeHitOf`, FREE HIT ·
NOT OUT, the picture still the ball that would have had them), the subs' in
`KnockoutRoom.ball` (`freeHit`, `freeHitAhead`, `freeBallNext`). The game asks
which ball is the player's free hit by its own count of balls batted
(`freeHitOn`): in a match the room counts a ball only once the store has it,
and can be a ball behind the crease.

Hold the scoreboard between balls (P8, H1 to H3, `src/ui/KnockoutHeld.ts`,
`holdBoard` and `letGoBoard` in `src/Game.ts`): everyone still in drops down
under it, best first, the knockout line dashed red over the drop, the
player's row outlined, FH and OUT tagged (`heldOf`); the bowler waits at his
mark while it is held, up to `HOLD_MS` a ball however often it is let go and
held again, a ring round the scoreboard draining (`#ko-wait`); let go, or the
ring out, and the list goes, the scoreboard ticks with a buzz, and he runs in
`READY_MS` later. With a ball live a touch there does nothing, and it never
plays a stroke (`[data-hold]` is outside the swipe surface; `.hud-top` lets
the touch through to it in this mode). The panel and the ring are laid over
the viewport where the scoreboard stands (`HUD.knockoutHeld`), since the
scoreboard clips what is inside it.

It is played at the canopy (`groundFor`'s `'knockout'`), for its screen
(P5, P6, `knockoutScreen`, painted by `paintKnockout` in `arena.ts` in place
of the game's own screen): between balls THE LINE, the player and the
nearest across it (the best in the drop, or the lowest still safe when the
player is in it) with the knockout dashed red between; after a cut how many
went in red, how many are left and their names, until the next ball; the
score while a ball is live. `__cricket.arena().knockout` says which. It is
always played under lights, as Super10 is (`light` in `src/Game.ts`, no
Lights row on its pause card), because the floodlights answer the room
(`src/scene/floodlights.ts`, in `tests/floodlights.test.ts`; F4 · Motion on
the Final page, sections 39 and 40 on Battle Royale): at a cut, while the
bowler walks back, they flash once (`FLOOD.flash`, up to 1.9 and back in
0.7 seconds) and the crowd swells (`CUT_CHEER`); going into the final they
dip (`FLOOD.dip`, to 0.45 and held a moment) and stay a shade down for it
(0.8). Both `FLOOD_AFTER_MS` after the cut's ball, so its call has landed
first. The level is laid each frame over the night's own (`flood` in
`GameScene`): the lamps and their glows by all of it, the light on the
ground, the key, fill, sky and environment, by `FLOOD.ground` of it, each
taken as it stands when the cue begins and given back when it ends. One
flash a cut, never a strobe; under reduced motion no flash, and the final
straight at its settled level. `__cricket.knockout()` carries `flood` and
`night`, and `__cricket.knockoutFlood('flash')` puts either up for
photographing. Still to come: the timeout pause, and real players (stage
two). `__cricket.knockout()` says where the room
stands and `__cricket.knockoutAt(t)` holds the end moment's clock;
`scripts/knockout-check.mjs` walks it.

Knocked out, the room plays on and can be watched (Battle Royale page,
section 51, "Watching the room, as stories"; `src/ui/KnockoutWatch.ts`,
`roomFrame`, `watch` and `watchFrame` in `src/Game.ts`). Two seconds after
the end moment's keys land a row of story rings rises under them (`Rings`, `RINGS_AFTER`
in `KnockoutMoment.ts`): STILL IN · TAP TO WATCH, everybody left best
first, no LIVE badge (the owner took it off). A batter out greys with OUT;
a seat the cut takes greys, shrinks and leaves the row; down to the final
the head says THE FINAL with a v between the two faces (`final`). Unwatched,
the room bowls on a ball every `ROOM_BALL_MS`. A ring opens that
sub's game full screen as a story (`WatchView`): a bar an over, their face,
name and line (41* off 18 · 1st of 10), ✕ back; their neighbours' faces at
the edges, a swipe left or right to them, down to go back; nothing laid over
the pitch or the ball. Each of their balls is played on the ground for real:
the room keeps what every seat swung and when (`Play`, `plays` and `logs` on
`KnockoutRoom`, a seen-off wicket kept as a block), and the scene is told
the delivery, the swing at its offset and the outcome, as the replay is,
with their scoreboard, over chips and the call; the player's own innings is
never touched. A cut while watching is called on the guard with the
floodlights' flash. The batter on the ground is dressed as the seat watched
once, when it is first staged (`dressed` on `room`, in `watchStage`), not
every ball: dressing him deals the fielding side a kit afresh
(`pickSide`), so the men in the field changed shirts between balls, which
the owner saw (19 November 2026). The tray of reactions (😂🔥👏😱🦆💩) floats
them up; in a practice room that is all, with subs there being nobody to
send them to, and in a match they travel, and the header counts who is
watching (stage two, below). `__cricket.knockoutWatch(id)`, `knockoutStep(1)`, `knockoutUnwatch()`
and `knockoutPlayOn()` (the room to its end at once) are for the checks;
`knockout-check` walks the rings, a watched ball, a swipe, ✕ and the room's
end both ways.

The room's end is never abrupt (Battle Royale page, section 52, `roomEnd`,
`endingFrame` and `ROOM_END` in `src/Game.ts`): it cut straight to the end
screen and the rings vanished, which the owner found abrupt. Watched, the
ball that settles it is played out and its call stands (`endAt`); then, on
one clock in the page's milliseconds, the lights flash and the crowd swells
as at a cut, and at `ROOM_END.over` MATCH OVER: over the watched game, held
and dimmed under the header with its bars full, MATCH OVER slammed in, the
winner's face rising into a gold ring with the crown dropping on, what it took
(90 off 30 · outlasted Dev by 7 in the final) and where the player finished,
and a pill counting three seconds, its ring draining (`matchOver` on
`WatchView`, `#ko-match-over`); on the end screen, every ring but the winner's goes,
the winner's grows gold and crowned, the head says MATCH OVER · SANA WON THE
ROOM, the line under KNOCKED OUT the result, and LEADERBOARD becomes RESULTS · 3,
its face draining red (`roomEnd` on the moment, `over` on `Rings`). A tap, ✕
or the key goes now (`resultsNow`). Then the replay's wipe in Knockout red,
SUPER KNOCKOUT over RESULTS (`replayWipe('knockout')`), and under it the
room's Results (`src/ui/KnockoutResults.ts`, `#ko-results`): the leaderboard's
own screen (`boardScreenMarkup` with a `look` of its own, Knockout red, the
knockout's picture, RESULTS over Super Knockout and Practice room, its ids
`ko-res-` so they never answer for the board's), so it scrolls as the boards
do, the podium folding to chips as the list rises, with a banner of who won
it and how and the player's finish in the dock over PLAY AGAIN; a practice
room's podium says sub. Its rows open nothing, so none has a chevron or a
key's role (`still` on the row): the player's own had both, as on the
boards where it opens My profile, and a tap did nothing, as the owner found
(24 November 2026). A first build drew its own sheet, which scrolled
nothing like the boards and whose design the owner found off. Back is the
end screen, the result in its line and LEADERBOARD on its key, which opens
them again. WINNER counts
on to the same Results (`WON_RESULTS_MS` after it goes up: its left key
turns RESULTS · 3 and drains, `countToResults`), as the owner asked: it was
left standing. Its crown sits on the ring along its 8° lean (`CROWN.sit`:
its band is an arc made to sit on a circle), where by eye it floated a gap
above it, as did the crowns over MATCH OVER and the winner's ring. The winner's music
(`public/winner.mp3`, the owner's clip of 18 November 2026 cut to its first
24 seconds from its first beat so it loops on the bar, the `winner` track at
.62, being −11 LUFS) plays from MATCH OVER through Results, and under the
player's own WINNER in place of the card's track. A room ended while the
page is away, which a room of subs cannot, waits for stage two's SEE
RESULTS. `__cricket.knockout()` carries `ending` and `results`, and
`__cricket.knockoutResultsNow()` taps through.

Everywhere there is a board (`KNOCKOUT_OPEN` in `src/Game.ts`: never the
Pages builds or a build with no board; production since its release on 24
November 2026, which the merge to production was) it is one of the modes on Choose
a mode (`showKnockout` in the HUD), whose PLAY (`#mode-knockout`) opens the home (Figma F1, K2; `src/ui/KnockoutHome.ts`,
`#knockout-home`): the picture, the mark, the format in two lines, this
browser's practice rooms, best finish and wins (`readTally`, `tallyRoom`,
kept in `hitman-knockout`, since practice scores no points), and at the
thumb PLAY WITH FRIENDS (`#ko-friends`), the hero key, which opens matches
with friends (below; drawn and marked SOON only where a name cannot be kept),
over PRACTICE (`#ko-quick`, the dark key, "vs 11 subs"). PRACTICE was QUICK
MATCH and the hero until matches with friends were live; the owner had the
two change places and the name changed (19 November 2026). How
it works (K2b, `#knockout-rules`: the ladder off `KNOCKOUT.cuts`, the eight
rules, while you bat) opens by itself the first time a browser chooses it
(`hitman-knockout-rules`) and from the home's (i). PRACTICE walks out into
the same practice room the switch does (`knockoutPicked`), so it is
practice too; Choose a mode remembers it as the last mode played, and says
BETA beside its tag there (the owner's word, 24 November 2026), always.

The home is a motion poster (Battle Royale page, section 55, the motion map;
`src/ui/KnockoutPoster.ts`, `.ko-stage` and its layers in
`src/knockout.css`), started each time it opens (`is-lit`, through
`replayClass`) and stopped when it is put away. The picture's own floodlights
strike on (dark, a catch, up), breathe, and now and then one catches and comes
back; the six beams from the roof are laid over the picture's own, each
swaying on its own clock; a red haze drifts along the turf; the whole picture
pushes in slowly; the mark slams in and a light glints across it every six
and a half seconds. The air is one canvas (`.ko-air`): dust that lights up
inside a beam, embers off the turf round his boots, and phone flashes in the
stands either side. It moves by the time between frames, runs only while the
home is up and the page on screen, and not under reduced motion, where the
lights stand lit and nothing moves. `knockout-check` holds it lit, moving and
dark again once put away.

## Super Knockout, stage two: matches with friends

PLAY WITH FRIENDS on the Knockout home is live wherever the home is and a
name can be kept (`friendsOpen` in `src/Game.ts`: `KNOCKOUT_OPEN` and
`canRegister`), the owner's picks of 18 November 2026 on the Battle Royale
page (section 54: V2b and the lobby with Around now; section 53 for the rest
of the flow). A player with no name is asked for one first.

Play with friends (`FriendsScreen` in `src/ui/KnockoutFriends.ts`,
`#knockout-friends`): JOIN A FRIEND'S MATCH, "Enter the code your friend
shared." (the owner cut the longer line) over four boxes (one hidden input
behind them, a whole link pasted in read for its code), a code that is no
match shaking the card red with "No match with code ZZZZ. Check it with your
friend."; AROUND NOW · INVITE STRAIGHT IN, the live list with INVITE each,
which hosts a match and asks them into it; and HOST A MATCH under the thumb,
"You get a code to share · up to 12 play". HOST A MATCH, not START A ROOM:
room was our word, not the player's, and every screen says match. PASTE
beside the card's title reads the clipboard (`navigator.clipboard.readText`),
and anything pasted into the boxes is read the same way (`codeIn` in
`match-code.ts`): the code out of INVITE's whole line, a link's `?k=`, or the
one word that is a code, then joined. The boxes held 64 characters, which cut
INVITE's line off before its link, and a long press on four invisible boxes
was hard to find on a phone (the owner could not paste a copied code, 18
November 2026).

The lobby (`LobbyScreen`, `#knockout-lobby`) is drawn for the people in it
(sections 56 and 57 as redrawn; the owner found the first cut cluttered and
the players cramped, 19 November 2026): YOUR MATCH, N OF 12 IN, one line
under it saying where the room stands (`status`, `#ko-lobby-note`, amber
while somebody is waited for, green once everybody is ready, the host's
NUDGE beside it); then only the players who have joined (`.ko-people`,
`#ko-seats`), faces 68 across and four to a row, a plain word under each
name (`.ko-lseat-sub`: Host, Ready, Not ready), a green ring and a tick on a
ready face, a dashed amber ring on one waited for, you ringed white, and one
Invite tile after them, which shares; six to a row at 50 once a ninth tile is
wanted (`is-many`), so all twelve still fit a phone. Then MATCH CODE as one
slim row with COPY, AROUND NOW · TAP TO INVITE as one line of chips
(`.ko-chip`, a tap turning its + to a green ✓; left out when nobody is
around), and the keys: INVITE in green, the narrower (the phone's share
sheet with the match's link, `?k=CODE`, or the link copied; it went dark for
a day and the owner wanted the green kept), beside the hero key, START NOW
for the host or I'M READY for a guest, green once it says READY ✓. The
room's two small keys, NUDGE (with a bell, which rings every few seconds)
and the last match's LEADERBOARD, are a gold face on a ledge (`.ko-mini`),
NUDGE staying down in green as NUDGED ✓; and the last match's card
(`.ko-last`) is a winner's card, the face crowned in a gold ring with a glow
behind it, a gold edge and a light crossing it. As flat outlined pills on a
plain card they read as labels, and the owner asked for better (20 November
2026). What it
replaced, not to be built again: twelve seats drawn six to a row, most of
them empty dashed circles, a pill stuck over every face (HOST, READY ✓, NOT
READY), a tall code card, Around now as a strip of big faces each with an
INVITE pill, and a status bar over the keys saying what the line under the
count already said.

Everybody ready before the start (Figma Battle Royale page, section 56, node
`1035:13860`; the owner started a match from the computer while the phone had
not said I'M READY, 19 November 2026). START NOW sleeps until every friend in
the room has said I'M READY and there is at least one; the host's own ready
is pressing START. The store keeps it (`startMatch`, `notReady`): a START with
anybody not ready is refused, "Waiting for Kabir and Meera to be ready."
(`namesOf` in `match-code.ts`, the screen's words too). Each friend says
Ready or Not ready under their name (amber, dashed, a little dimmed); and
the line under the count names who the room is waiting for (Waiting for
Kabir and Meera), with one NUDGE for all of them on the host's phone, and on
a guest's says Mojo is waiting for you to be ready, or who is still to come.
A tap on a friend's face is the host's sheet (`#ko-seat-sheet`): NUDGE KABIR, and REMOVE FROM MATCH (the
store's `remove`, as before: back once with the link). A nudge
(`nudgeInMatch`, the store's `nudge`: the host's alone, in the lobby only,
each friend no more often than `NUDGE_GAP_MS`, kept as a time under a field
of its own, `ng:<player>`, so it never writes over what they said) reaches
that phone as a banner with a buzz (`#ko-nudge`, shown when the time is newer
than the last one shown). READY ✓ tapped again steps back, and a friend who
arrives is not ready, so START NOW can go back to sleep; the last tick wakes
it with a glow (`is-go`) and a buzz. Every match asks again: the room back in
its lobby has nobody ready but the host. A timer that starts the match by
itself is not to be built (below); a phone gone quiet is marked away
(below). The
room does not drag and nothing runs off its edge (the owner's phone, 19
November 2026): the glow and the grain overflowed the scroller, which panned
it sideways and scrolled it to the design phone's height with nothing to
show (`overflow-x:hidden` on `.ko-scroll`, the lobby's grain its own
height); the kit's hero key is never narrower than 210, which beside INVITE
at 46% was wider than the screen (`.ko-keys-pair .k-cta--primary`); and
three rows of four seats with a second line under the list ran past the
foot. It fits a phone 680 high with Around now showing, with five in it or
all twelve, and scrolls only on one shorter (`friends-check` holds the fit
and the faces' size). I'M READY was a dark key beside a green INVITE and read as
switched off. JOIN on Play with friends is a face on a ledge in Knockout Red
(`.ko-join-go`): flat red, it had no depth beside every other key. START NOW counts
WALKING OUT IN 3 on every phone to the same moment (`walkOutAt`, the store's
clock through `MatchLink.serverNow`). A match's link opens the game straight
into joining it. An invite is asked for every six seconds (`INVITE_POLL_MS`,
`bannerMatchInvite`) wherever the player is that is not an innings or a room
of their own — the cover, Choose a mode, the Knockout home, Play with
friends, an end card, a match they are out of — and told once a match by a
banner over that screen with JOIN (`hud.matchInvite`, `#ko-invite`,
`joinInvite`); every one still open is listed at the head of Play with
friends (`FriendsScreen.invites`, `#ko-friends-invites`). It was asked for
only as Choose a mode opened, so the owner's phone, sat on a match's end
screen, never heard of the second match (19 November 2026). An invite stands
through the match it was for and half an hour in all (`INVITE_FRESH_MS`); the
bell and Notifications do not carry them yet.

The room outlives its matches (the owner's ask, 19 November 2026: somebody
out should be able to go back to the room, and everybody still in the game
tagged there). The store keeps a `round`, from 1, and files each ball under
it (`b:<round>:<player>:<ball>`), so one that lands late from the round
before is never read as the next one's. BACK TO ROOM (`backToRoom` in
`src/Game.ts`, the store's `back`) is the key under a match's end screens in
place of PLAY AGAIN (`hud.knockoutAgain`, the Results' `again`), and nowhere
else: it stood under the waiting pill too, for a player out and waiting on the
cut, and the owner wanted it off the game and on the ending screens only. The
phone leaves the match's screens for the room's (`toRoom`, the lobby over
Choose a mode), its unsent balls going first. In
the room everybody still batting is said to be Batting (`playing` on the member:
seated, not back, not away from it, the match not over) and START NOW and
I'M READY sleep until the match is over. A phone on which the match is over,
somebody having won it (`room.done`), says so once (`doneMatch`, `over`): not
`room.finished`, which is this player's part alone, and told the store the
match was over under everybody still batting it; and once nobody is still batting and
being heard from (`busy` on the view: every seat back, quiet past `AWAY_MS`,
or the match over) any phone in the room asks it back to its lobby
(`settleMatch`, from `lobbyNews` a few seconds apart, and from `back` itself):
a round on, a new seed, every ball and the start dropped in one step
(`swap`, a Redis MULTI), everybody still in it kept, whoever ran away dropped,
the host handed on if it was the host. Then it is the lobby it always was:
friends join, invites go, START NOW. Somebody who joins by the code while a
match is on waits in the room for the next. A phone still on the last
match's end screens when the next begins is taken to the room for the
walk-out (`matchNews` on a round it does not know). Leaving the room from
anywhere else (Choose a mode, an invite's JOIN, a restart with batting still
to do, which is running away) lets the seat go (`endMatch`).

The store (`src/server/knockout-store.ts`, answered by `/api/challenge?knockout=1`
(a function of its own made a thirteenth, and the Hobby plan stops a
deployment at twelve: the branch's preview failed on it), the dev server's
mirror through `knockout-endpoint.ts`; every rule in
`tests/knockout-match.test.ts`) keeps only what the phones cannot agree on by
themselves: a four-character code (`src/game/match-code.ts`: no 0, O, 1 or I),
the host, the members by handle (never an id in an answer), the start with
its seats fixed in join order, and each player's balls. Twelve at most; the
host leaving the lobby hands it to whoever waited longest; the host can take
somebody out, back once with the link and kept out the second time; nobody
new once it has started. Every ball is a field of its own written once
(HSETNX), and that is what lets a quiet player be replaced safely: any phone
the room is waiting on them for asks (`awayInMatch`), the store decides by its
own clock (`AWAY_MS`, twenty seconds; a player who left is away at once; one
still checking in with no ball for `STALL_MS`, ninety seconds (a minute was
less than one ball takes in a headless check), counted from the
walk-out before their first, is stuck and away too: `idle` on the member), and
writes the sub's balls (`S`) into the same fields, so whichever lands first
owns the ball and every phone reads one answer. Quiet is counted from the walk-out at the earliest
(`heardAt`): a phone checks in only once it is batting, never in the lobby,
so a guest who said I'M READY and waited half a minute for the host to start
was already quiet as the match began, and if the host's phone asked before
the guest's first check-in landed a sub batted the guest's first over and
the guest's own balls were turned away (seen in `friends-check`, 19 November
2026; it is how most real matches start). Everybody seated is taken as there
at the walk-out and has `AWAY_MS` from it, in the view's `quiet`, in `busy`
and in the store's own judgement. An ask the store turns down is
asked again `MATCH_REASK_MS` later, never given up on. A ball in the air when the
store's card goes on past it (the phone taken for away and its over handed
to a sub) is the sub's and is not counted here (`facing` on `matchPlay`,
checked in `knockoutBall`): counted, it was filed under whichever ball the
card had got to, and at the innings' end as a thirty-first, which the store
never takes and BACK TO ROOM kept trying to send before it would go. The
way back gives up on a ball turned away twice. A phone checks in every
five seconds while its player bats or waits (`MATCH_BEAT_MS`), and not while
paused, so a pause is the same as dropping out. With a ball live it waits
for the dead ball, unless it is eleven seconds overdue
(`MATCH_BEAT_OVERDUE_MS`): one ball that took twenty seconds of wall time, on
a phone that stalled or a browser starved of frames, was otherwise enough to
be taken for away and subbed. Nothing about a match is
cached (`KNOCKOUT_CACHE`, `no-store`), and an answer older than the one a
phone holds (by the store's `now`) is let go (`MatchLink.take`).

The first real match, the owner's phone and computer on the preview, stopped
after two balls on both, the pause sheet still answering. The cause, found by
`?matchlog=1` in a check: a sub batting for the host. The host is seat 0, the
player's own seat in a practice room, which no sub ever bats, and `subPlays`
read its skill at `seat.id - 1`, nothing, and threw: on the phone the room
stood still with the host at no balls, and on the host's own computer the same
throw left its room behind while its count had jumped to the over's end, so
the bowler waited for good. It never showed against the dev server because
nobody there went quiet for twenty seconds. Around it everything else that
could stop a match was closed too: match reads came from
the edge cache, a ball the store turned away was dropped for good and every
one after it refused as out of order (a gap nobody could fill, with the phone
still checking in so nobody was ever subbed), and an error thrown in a frame
stopped the loop for good. Now a phone's balls are kept (`balls` on
`matchPlay`) and sent from wherever the store's card has got to, again after a
failure, a little later each time; the stall rule frees the room whatever
else goes wrong; and `frame` catches what a frame throws (`frameFailed`,
`frame-error` on GoatCounter once). `?matchlog=1` puts a line over the screen
on a phone in a match: its balls batted and stored, every seat's card, how
long since the store answered, the room's waits and the last error, for the
next real test to say what it saw. Its first line is the picture's pace over
the last two seconds: frames a second, the slowest frame, and the game's own
work a frame.

The owner's second test lagged, 15 to 20 frames a second by eye (19 November
2026), and it was not found: profiled in a browser, a match costs a frame
what a practice room does (the game's own work under one per cent of a frame
in software in both, no shader linked after the innings begins in either),
so nothing in the match's code runs every frame that a practice room's does
not. What a match did do that a room does not was work at any moment: a
friend's ball arriving redrew the scoreboard and the bar while this player's
ball was in flight. Now nothing of the room is worked out or drawn with a
ball live (`MATCH_BALL_LIVE`, `dirty` on `matchPlay`: the store's answer is
kept and taken up once the ball is dead), and the check-in waits for a dead
ball too. If it lags again, `?matchlog=1`'s first line says whether it is
the game's work or the picture.

Every phone builds the same room (`KnockoutRoom` with `seats` and `you`, every
case in `tests/knockout-together.test.ts`): the match's seed, the seats in the
start's order, subs in the empty ones under names no player in the match has
(`SUB_RESERVE`), each sub on its seat's own dice. The bowling is the match's
alone: its own dice off the seed, the player's strokes drawing from another
stream (`this.rng` off the seed), no yorker owed for one player's sixes, and
no link switch or drill, so the balls are the same on every phone whatever
anybody does with them. Every delivery is drawn off that one list by ball number
(`matchDelivery`, `matchBowled`), the player's own and every seat's in the
room alike: drawn only as each ball was bowled on the phone, a phone the store
had moved on (a sub batting its over) had nothing for the balls between, and
its room stood still on the first of them, subs and all. The subs still keep
pace with the player ball by ball (`matchPaced`: only balls this phone has
reached, or all of them once it is done batting), or they batted the whole
over the moment the match began. A player's ball goes to the store first
(`knockoutBall` puts it in `outbox`, `matchFrame` sends it in order) and is
counted by the room only once the store has it, exactly as every other phone
counts it (`matchSource` reads every real seat, the player's own included, off
the store's card). `advance` lets each seat bat at its own pace up to the end
of the over the room is in; the cut falls only once everybody still batting is
through it; the final is taken a ball at a time across both finalists, since
it can be settled on any ball and its order must not depend on what arrived
first. Through the over first, the bowler waits at his mark (`matchHolding`,
on the phone's own count of balls batted) under one pill
(`hud.knockoutWaiting`, `#ko-waiting`): WAITING FOR RIYA · 2 BALLS TO GO. Out, nothing is
waited for at the crease: the glass break and the end screen come there and
then, as in a practice room, before the over's cut has said where the player
finished (`knockoutEnding`, `pending` on the view and on `room`). The owner,
out first ball on one device, sat on the pitch until the other had batted the
over (19 November 2026). The stamp on the face says OUT and the line that the
place comes with the cut; when the store's balls bring the cut that takes
them (`settleOut`, from `matchStep`) the place is stamped over it
(`KnockoutMoment.settle`, the stamp slammed in again, nothing else restarted)
and the line says how it ended. A cut that passes an out player over leaves
the screen as it is for the next; one who wins the final from the pavilion
gets WINNER. The rings, LEADERBOARD and BACK TO ROOM are there from the start.
Knocked out, the room plays on as the store's balls arrive, on the end
screen's rings, with the stories as a practice room has them (the
owner missed them in a match, 19 November 2026). The room there is the
store's, so a seat is not bowled to for the watcher: it is played back from
what the room has kept of it (`history` on `KnockoutRoom`, every ball's play
by seat; a friend's drawn by `playOf`, since their swing never travels), a
ball at a time on the ground (`watchStored`, `seenOf`, `seen` on the room, by
seat, so nothing shown is shown again). Where a story picks up is `storyFrom`
in `knockout.ts` (`storySkip` in `src/Game.ts`, every case in
`tests/knockout-together.test.ts`): a friend's is one ball at a time, their
latest ball and then the wait for the next, the older passed over whenever
more than one is waiting; a sub's, whose balls come an over at a time, is the
top of their latest over. A story that picked up where it was left, or at the
top of the room's over the first time, ran through the innings ball after
ball to catch up: the owner, out early, opened a friend's at fifty and
watched it from the first ball, and opened on their latest still saw two run
together (20 November 2026). Not to be built again: no story plays two of a
friend's balls in a row to catch up. The stroke shown is the one they played
(`src/game/ball-how.ts`, in `tests/ball-how.test.ts`): each phone sends, with
a ball's figure, how it was played (`packHow` in `knockoutBall`: the swing
with every argument as the scene was told it, when it came, when the ball
was resolved and what came of it, what a replay keeps), the store keeps it
beside the ball under a field of its own written once and first
(`h:<round>:<player>:<ball>`, behind a mark so it is never read back as an
object) and tells each player's last three in every answer (`hows` on the
member, `HOWS_TOLD`), and the watcher stages it as a replay stages one's own
ball (`hearHows`, `how` on the ball watched, `watchFrame`). Only a ball's
figure travelled before, so the watcher's phone made up a stroke to fit
(`playOf`): the owner's helicopter at a yorker for one was shown as a cover
drive for one. It is the picture alone: the room counts the card, the same on
every phone, and a how that does not say what the card says, or does not
read, is let go and the stroke made up as before (`readHow`, which also holds
another player's every field to its kind and range, and the call's words to
capitals and the game's own marks). Caught up, the bowler waits at his mark under
WAITING FOR RIYA'S NEXT BALL: a friend's balls are a few seconds behind them,
a sub's come an over at a time. The header counts what the watcher has been
shown, not where the room has got to, and the room's end waits for the seat
watched to be caught up (`endDue`). Then MATCH OVER and the Results
(`With friends`, real players' podium line `friend`). The key under its end
screens is BACK TO ROOM (above), never a practice room; a restart with
batting still to do, or Choose a mode, lets the match and the room go,
running away (5A) if the player was still in it.

Watching from the room (Figma Battle Royale page, section 57, node
`1036:13910`; the owner's ask of 19 November 2026: out early and back in the
room, the faces tagged PLAYING should open their game as the stories do).
BACK TO ROOM while the match is still being played keeps it (`park`, `parked`
on `matchPlay`): the room, its end screen's state and the store's link all
stay as they are under the room's screen, the match moving on as balls
arrive (`lobbyNews` passes each answer to `matchNews` and then draws the room
over it). The room then says how the match stands (`match` on `LobbyView`):
MATCH ON · OVER 3 where the count was, how many are still in, a friend still
batting in the end screen's story ring with their score under the name
(`is-watch`, 41* · batting), those out Out · 9th, this player too, no Invite
tile, everybody still in (subs too) as a strip of rings where AROUND NOW
stood with LEADERBOARD beside its head, and WATCH as the hero key. A tap on
a ringed face, a ring, or WATCH (the leader) opens that player's game as section 51's
story (`watchFromRoom`); ✕ is the room (`unwatch`, `showMatchRoom`), where
opened from the end screen it is the end screen. LEADERBOARD in the room is
the standings as they are, over the room. Watching when the match ends, MATCH
OVER and the Results play as ever and their key is the room; sat in the room
when it ends, nothing is played over it: the kept match is let go
(`dropParked`, also when the room moves on to its next round or is left) and
one card keeps who won it and where this player came, with LEADERBOARD for
its Results (`lastMatch`, `#ko-lobby-last`), until the next match starts.

A phone that never batted the match watches it from the room too (`spectate`
in `src/Game.ts`): somebody who joined by the code while it was on, or whose
page was loaded again after they had gone back. When the room's answer says
a match is being played and this phone holds none, it builds the room as
every phone in the match does, off the seed, the seats and the cards the
store holds, with no seat of its own: `you: -1`, for which `KnockoutRoom`
hands back a seat that is in nobody's room, out and placed after everybody
(`ghost`), so every reader of `room.you` sees a room whose player's part is
over. It is kept under the room as a match gone back from is (`parked`,
`onlooker` on `matchPlay`), so the room says MATCH ON, the scores, the rings
and WATCH. Nothing on the ground is touched until a story is opened: then
`stageOnlooker` does what walking out does for a player, with no innings
begun (the room's screens away, the canopy lit, the batter dressed, the game
left as it stands after an innings), and ✕ is the room. The standings say
You are watching this one; MATCH OVER says You watched this one from the
room, and the Results' back is the room, there being no end screen of this
phone's under them. A match already won on the cards the store holds is not
built, and one tried is not tried again that round (`spectated`). A seated
player whose page is loaded again while they are still heard from is walked
out again and bats on from where their card stands, as before: only somebody
not batting is an onlooker. `tests/knockout-together.test.ts` holds the room
the same on a phone with no seat.

Reactions travel (the owner sent one and the other device never showed it,
19 November 2026: they only floated where they were sent from). The tray's
tap goes to the store for the friend watched (`sendReaction`, the store's
`react`, `reactInMatch`): a field of its own each
(`rx:<round>:<when>:<who>`), so two sent at once never overwrite each other,
told in every answer for twenty seconds (`reactions` on the view,
`REACTION_FRESH_MS`: who it is for and who sent it by handle, the sender by
name and face), one a watcher every 350ms at most (`REACTION_GAP_MS`), only
one of the tray's six (`REACTIONS`), only to a player seated in the match and
never to oneself; the stale ones are swept as new ones come and all go with the
round. A phone shows each once (`showReactions`, `reacted` on `matchPlay`):
the ones for its own player, and the ones for whoever it is watching that
somebody else sent, as the emoji alone floating up the left edge
(`hud.knockoutReaction`, `.ko-rx`, Web Animations, taking no touch). It rode
a dark pill with the sender's face and name at first, which the owner found
distracting for the player batting (23 November 2026): not to be built
again. They are shown as the room's news is, so never with a ball live. A
sub has nobody to tell.

Points (`PRODUCT.md`; Figma Battle Royale page, "Points by real players",
K11 to K13 and section 42). Who won is the one thing the store does not
leave to the phones. When a phone says a match is over (`doneMatch`) the
store plays the room back itself from the seed and the cards it holds
(`src/game/knockout-replay.ts`, `src/server/knockout-result.ts`), with the
phones' own engine: only if that comes to a winner is the match over, and
said too soon nothing changes. A room everybody has left is brought to its
end the same way, a sub batting every ball never sent (`settleMatch`, the
replay's `fill`). The engine is loaded by the function for it, so
`knockout.ts`, `DeliveryGenerator.ts`, `ShotResolver.ts`,
`DeliveryTrajectory.ts`, `super10-field.ts` and `free-hit.ts` carry `.js` on
their imports like every server file (`function-check` holds it), and
`KnockoutScreen` lives in `src/game/knockout-screen.ts` so the engine never
reaches the scene. The game takes its match bowling (`matchPlan`) and a
card's balls (`seatBallOf`) from the same file, so the two cannot bowl or
count a match differently.

The result (`MatchResult`, kept on the match under `res` and told in every
answer as `result`: this round's once it is over, the round before's in the
lobby) places all twelve seats, handles only. What it is worth is
`src/game/knockout-points.ts`: the top three by place in the whole field, by
how many real players batted a ball of their own (3: 3/1/0, 4 to 5: 5/2/1,
6 to 7: 7/3/1, 8 to 9: 8/4/2, 10 to 12: 10/5/2); fewer than three is
practice and counts for nothing, and a win goes on the record only with
four. A place a sub took pays nobody, and neither does a seat a sub batted
to its finish (`stood`: the player's place stands); walked out of while
still batting it is `ran`, RAN AWAY. **A preview and the dev server pay from
two real players** (`PREVIEW_RULES`, `POINTS_RULES` in the store, by
`VERCEL_ENV`), on their own keys, so a phone and a computer are enough to
see points land; production is the product's three and four. Paid once a
round (`paid:<round>`, set if absent, kept through the room's swap so a
second phone settling off the same read pays nothing), and a ledger out of
reach never fails the match.

Where it lands is `src/server/knockout-ledger.ts` (`upstashLedger`:
`kocareers`, `koboard:<ladder>`): one Knockout career a player (played,
wins, top three, finishes added up, best total, best finish, points, the
last five finishes with 0 for a match run away from, and the week's points,
wins and matches, the week turning over on Monday in India, `weekOf`), and
six ladders, Points and Wins this week and all time, Highest total, and Win
rate from ten matches. No tiers. A match run away from counts as a match
and as last place, so leaving never helps an average. Only a player whose
name the registry says is theirs is ranked, and a ladder ranks only who has
something on it (no points is no place on Points, no win none on Wins): a
player with one match and nothing from it stood first of the week on an
empty board. `GET
/api/challenge?knockout=1&board=1` is every ladder at once (edge cached,
`KNOCKOUT_BOARD_CACHE`) and `&standing=<player>` one player's record,
places and how far the place above is this week.

On screen: the lobby's chip beside the count (`#ko-lobby-worth`: UP TO 5
POINTS in gold, or POINTS FROM 3 PLAYERS in grey; the store's `worth` and
`pointsFrom`, so the game holds no table of its own); WINNER's pill and a
knocked-out line that was in the points (`KnockoutMoment.paid`,
`tellPaid`, `data-points` on the moment); the room's Results off the
store's result once it is in (`src/game/knockout-told.ts`, `resultsOf`: +N
pts in gold on the podium, the room's code on the pill, the dock's line
with what this player was paid, somebody who ran away at the foot with no
place and their seat the sub's); the lobby's Last match card off the same
(`lastCard`, `lastOf`), so it is up on every phone whichever asked the room
back to its lobby; the home's card, which turns from practice rooms to
Points this week, Best finish and Wins once a match has counted and opens
the leaderboard (`#ko-home-figures`, `showKnockoutHome`); and Super
Knockout's leaderboard (`src/ui/KnockoutBoard.ts`, `#ko-board`,
`knockoutBoardView`): the game's leaderboard screen in Knockout red, the
ladder pill opening the picker, the dock saying where the player stands and
what the place above is ahead by, a row opening that player's profile over
it. `tests/knockout-points.test.ts`, `knockout-told.test.ts` and
`knockout-board.test.ts` hold it; `tests/knockout-play.ts` bats a match to
its end against the store as the phones do.

On My profile (Figma section 42, S1 and S2; `src/ui/KnockoutStats.ts`,
`knockoutStats` in `tests/knockout-stats.test.ts`) Super Knockout is one more
tab on the rail, the last, for a named player wherever matches with friends
are played: the knockout's picture under a red ground where the careers have
a rung's material, a red dot on its tab where they carry a badge, SUPER
KNOCKOUT and the matches played under the name, and at a glance the points
this week, the place this week and the wins; then THIS WEEK (the points and
how far the place above is, or how the first points come, Resets Monday),
LAST FIVE as five chips (a top-three finish in gold, Ran for a match run away
from) and six figures: Matches, Wins, Top 3, Highest total, Average finish,
Best rank (the best place held on any of the six ladders,
`knockoutBestRank`). It rides the rail the careers ride: its stage, hero, tab
and slide carry the slide number after theirs (`knockout` on
`StatsSheetView`, `koSlide` and `statsKnockout` in the HUD, set in
`showStats` from the standing last heard and again when the store answers).
There is no card of it to send yet, so with it in front the foot's key is
PLAY SUPER KNOCKOUT (`on-knockout` on the page, `#stats-knockout`), which
opens the Knockout home. The Leaderboard's mode menu offers Super Knockout
under the modes (`also` on `modeMenuMarkup`, `boardAlso` and `onBoardAlso` in
the HUD): its own board opens over that one, with no key to play, since the
Leaderboard may be up in the middle of an innings; and the player's own row
on the Knockout board opens My profile.

Away in the lobby (section 56's "not in this build", built). A phone with a
room's lobby on screen says it is still there every eight seconds
(`LOBBY_BEAT_MS`, `beatInMatch` from `lobbyNews`; the poll alone is a read
and tells the store nothing), and a friend unheard from for `LOBBY_AWAY_MS`
(25 seconds: a closed tab, a phone put down) is `away` on their member,
never the host, never once a match has begun. Away, they are not waited
for: START wakes on everybody still here with at least one of them ready
(`notReady` takes the clock), they are not nudged, their face is dimmed with
Away under it and the line says who is away. Seated only if they had said
I'M READY before going quiet (a sub bats until they are back); one who never
said it sits the match out and stays in the room for the next. Nobody is
away the moment a room comes back to its lobby (`settleMatch` marks everybody
heard from). Not to be built, the owner's decision of 24 November 2026: a
timer that starts the match by itself, and the host starting without a
friend who is not ready (a sub in their seat). The rule stands as it is:
until every real player in the room has said I'M READY the host cannot
start. Empty seats are not waited for, as before. The one exception is the
away rule above, which the owner kept the same day: a friend gone quiet who
never said I'M READY is not waited for and sits the match out, so a closed
tab does not hold the room; made strict, the host's only way on would have
been REMOVE FROM MATCH.

On Notifications (Figma section 42, R5; `knockoutNotices` in
`src/game/notices.ts`, in `tests/notices.test.ts`) Super Knockout adds two
kinds of row for a player wherever matches with friends are played, from
what the game already asks the store for: a match they have been asked into
and not joined is NEEDS YOU with JOIN in gold (`readMatchInvites`, kept from
the banner's poll as `matchInvites`), counted on the bell until it is joined
or lapses; and each of their last five matches is a result, You finished 2nd
of 12 with what it paid and its finish on a chip, green in the points' places
(`recent` on the Knockout career, a time and what was paid beside each of the
last five; the standing asked again once a minute old). A row's tap joins
the match, or opens the Knockout leaderboard. Not built: a place taken on its
board, and a room that ended without you, which need events the store does
not keep.

On another player's profile (Figma section 42, S3; `PlayerSheet.ts`) Super
Knockout is one more tab after the careers' (`playerTabs`, `playerTab`,
`knockoutSheetMarkup`), wherever matches with friends are played: the
knockout's ground, their wins and matches under the name, the points this
week, the place this week and the wins this week at a glance, and the six
figures My profile's tab has (`knockoutStats`). It is asked for by handle
when the sheet opens (`GET /api/challenge?knockout=1&career=<handle>`,
`readKnockoutCareer`, `onPlayerKnockout`): the store turns the handle back
into the id itself and answers the standing it answers a player's own, and a
handle it has never filed answers an empty record (`emptyStanding`), never an
error. At its foot, beside CHALLENGE, INVITE TO A MATCH (`#player-invite`,
`inviteFromProfile`): Play with friends hosting a match with them asked into
it; only from the cover, Choose a mode or an end card, never over an innings
or a room.

N WATCHING (section 51). A phone with somebody's story open says who it is
watching, at once and every ten seconds after (`tellWatching`,
`WATCH_BEAT_MS`, the store's `watch`, `watchInMatch`): a field a watcher
(`wt:<player>`, the seat, the time and the round), fresh for twenty-five
seconds (`WATCH_FRESH_MS`), dropped when the story closes or the room moves
on, never for one's own seat. Every answer says who is watched by seat, how
many and three faces (`watching` on the view). The story's header counts
them from two, this phone among them (`.ko-watch-n`, 2 WATCHING); and the
player watched sees a quiet pill under their scoreboard between balls
(`#ko-watched`, `hud.knockoutWatched`), gone once their batting is.

The finish as a picture (X7, `893:4879`; `src/game/KnockoutCard.ts`, what it
says `knockoutCard`, in `tests/knockout-card.test.ts`): the mark, the face in
a ring, the name on a tag, how it ended, the big word, runs, balls and sixes,
and at the foot the dare with the address and the QR code, painted in the
design's own 402 by 714 and scaled to a story's 1080 wide. A winner's is the
design's: gold, crowned, WINNER, OUTLASTED 11 · LAST ONE STANDING, Can you
outlast me? Anybody else's is the same card in Knockout red with no crown:
5TH OF 12, OUTLASTED 7 OF 11 (BEATEN IN THE FINAL for second, FIRST ONE OUT
for last), Can you do better? SHARE on either end screen sends it through
the phone's share sheet with its words and the link (`shareKnockout` in the
HUD), saved where the sheet will not open, WhatsApp's own link with the words
where no file can leave the browser; hidden while the place is still to come
with the cut. GoatCounter counts `knockout-share`.

`scripts/spectate-check.mjs` walks the three that need a match in one
browser, the other two players batting through the API (a ball is one POST,
so it does not lean on how fast the machine draws): the link opened while
the match is on, the room built with no seat of its own, MATCH ON, both
friends in the story ring, WATCH; a face opening their game with the ground
put up for it; a second watcher counted on the header and told by the store
with no id; the tray's six and a reaction floating up as the emoji alone;
✕ to the room; the standings saying this phone is watching; the
match ended and the room's card saying who won; then the profile's Knockout
tab off the Knockout board, its figures, INVITE TO A MATCH, and an unknown
handle's empty record. `knockout-check` presses SHARE on a practice room's
end screen and reads what the share sheet was handed.

Not yet: SHARE MY CARD on My profile's Knockout tab (a career card, where
the picture is a finish), and the two Notifications rows above.

`scripts/friends-check.mjs` walks it in two browsers in real time, nobody
swinging: Play with friends, a wrong code, PASTE and a paste of INVITE's
line, the lobby, an invite into the other player's list, a friend opening the
link, START NOW asleep and the store turning a START away while the friend is
not ready, the host's sheet and a nudge reaching the guest as a banner, I'M
READY, START NOW, the walk-out on both, the bowler held at the
over's end, the first cut, the guest's first ball turned away by the store and
sent again, `?matchlog=1`'s line, the same seats and winner on both phones at
the end, and a third match whose other phone never
walks out, the sub batting its over, and a fourth whose host is the one who
never walks out, the guest's room carried past a sub batting seat 0; BACK TO
ROOM from both end screens and the room's second match started and walked out
to; a guest out of a match the script's host is still batting (the end screen
at once, stamped OUT, and the place landing on it with the cut; BACK
TO ROOM never over the game, the store not told it is over, the rings and
LEADERBOARD on the end screen, the live standings and back, a ring's game
watched, a swipe, a reaction from the tray reaching the store and one sent
to the guest floating up on their phone, the fielding side in one kit
through the host's balls, ✕), going
back to the room where the match is kept (MATCH ON, the host's seat in the
story ring with their score, the rings and WATCH), a tap on their seat
opening their game and ✕ coming back to the room, a ring doing the same,
LEADERBOARD over the room, then the match over, the kept match let go and
the host's next START once the guest is ready again; and an invite reaching a phone on the cover as a banner
with JOIN, and listed on Play with friends. For the points it reads the
lobby's worth chip alone and with a friend in, the store's result after the
first match (twelve seats placed, the phones' own winner, no id told), each
player's record, what each end screen was told it paid, the last match's card
on both phones and its Results, and at the end the home's card and the
leaderboard: its rows, the picker, a row's profile and the way back. Its
expectations follow the store's result: a page this machine starves into a
sub's hands all match does not count as a real player, and then the match is
practice. Never edit the source while it
runs: the dev server reloads the pages under it.

## Super10's kits

In Super10 the batter always bats in a Super10 kit, never a Dressing Room
kit (`src/game/super10-kits.ts`, from the designer's sheets on the Super10
page: `524:616`, `525:618` and `532:625`). Each kit is a team's, and they run
up a ladder (`SUPER10_KITS`, easiest first): Midnight Panthers (purple and
lime), everybody's from the first innings, then Apex Vipers (neon), Nova
Kings (butter yellow, royal blue trousers and helmet), Frontier Falcons (cherry), Aura
Farmers (orange, navy trousers) and, at the top, Royal Mavericks (violet, a teal
helmet). What earns each is `SUPER10_LADDER`, agreed with the designer and
counted on team totals, never one batter's: the Vipers 10 innings, the Kings
50 sixes and 1,500 runs, the Falcons 10 innings of 100 or more, the Farmers
5,000 runs, the Mavericks an innings of 200 or more and 10,000 runs, all in
Super10 (`super10Steps` in `dressing.ts`, read off the Super10 career alone).
`?s10kit=neon`, `yellow`, `cherry`, `orange` or `violet` puts any of them on,
earned or not, for looking at it, and is not practice. Each has its own gloves and pads
(`SUPER10_GLOVES` in `gloves.ts`, never on the GUARD shelf), and its helmet
is plain. Each of the five batters has his number on his back in the print
(`SUPER10_NUMBERS`: 10, 17, 9, 23, 77, by how many are down; `shirtNumber`
as he walks out, `snapshot().shirt`), in Saira Black Italic in the kit's
number colour, painted the other way round on a mirrored stage as the bat's
stickers are. The game's camera sees his back at an angle, so the number
shows only in part there. The side in the field wears any other team's kit,
drawn afresh each innings, printed too, the Falcons in cherry caps (`cap`);
the LED stumps are raspberry (cherry red) behind the Panthers, the Vipers, the
Kings and the Farmers, and violet behind the Falcons and the Mavericks, whose
kits are cherry and violet themselves (`stumps`, `STUMP_THEMES`, `colourway` on
`LedStumps`); the raspberry ones light white when the bails go, where the
violet ones light raspberry (`stumpLight`). All of it is `GameScene.dressBatter`'s last argument, which
`Game.super10Kit` hands it at the start of a Super10 innings. The designs
came out of an image model, so they are followed for their colours and
where the bolts lie, not stroke for stroke, and their palettes' printed hex
codes do not always match their swatches: the swatches are taken, and the
purple (#271473) and cherry (#E92568) were set by the designer after a look.

The lightning bolts are the Panthers' alone, the first team's mark; each
other team has a pattern of its own from its name (`Mark`'s `shape` in
`kitPrint.ts`): the Vipers after the designer's concept shirt (`shards`),
purple lightning, cherry streaks spattered along their edges and yellow
slashes all over the lime, running up the diagonal, seeded so it is the same
every time, the bolts kept apart (overlapping, they made one purple patch on
the chest) and off the number; lime sleeves with a purple cuff (purple
sleeves, `sleeves`, were tried), the number edged in lime (`numberEdge`), and a lime streak of barbs up
each leg (columns of purple barbs, yoke stripes and hip spikes, a
diamondback and angular blocks came first), the Kings a big four-pointed star on the chest with two small ones and a
yellow stripe down each leg to a star at the knee, the Falcons three stacked
V's across the chest like spread wings and two small ones down each leg, the
Farmers after the designer's concept shirt (`squares`): the orange shirt
and sleeves with a navy cuff, a grid of navy squares on the front alone,
packed at the hem and fading up the chest into the orange, the back plain,
and two orange stripes down each leg (three arcs from the shoulder came
first, then the shirt half navy with the squares in orange, then a diagonal
band of navy squares round his side), the Mavericks, the top of the ladder,
an all-over print after the designer's reference (`swirl`): teal waves
flowing round the whole violet shirt and its sleeves, fading into teal at
the hem, the number edged in violet, and a teal stripe down each leg (a band
of crown points and then a sash were tried, and read as bland for the top).

The patterns are a print (`src/entities/kitPrint.ts`): drawn in a canvas and
read by the jersey's and the trousers' own shaders (`printable`), so a print
costs a texture and no mesh or draw call. The garments are rings of vertices
whose first and last share a vertex, so a texture laid by ordinary
coordinates wraps backwards across one strip; each vertex carries where it
is round its ring as a point on a circle instead (`kitPrint`, set by
`setPrint` in `ConnectedJersey` and `ConnectedTrousers`), and the shader
turns it back into a place on the texture, its rate across the pixel taken
from the circle too so the mipmaps see no jump. The torso is painted flat in
metres up the cloth and its rows taken from where each really is
(`CLOTH_UP`): the jersey's rows are even in its profile, whose top three
eighths are the shoulders, and a print laid evenly on them was squeezed up
into the shoulders. Under the floodlights each bolt glows in its own colour,
as the shirt does in its (`kitsUnderLights`). Each part reads only its own
stretch of the shirt's texture, with a clear strip between (`GUTTER`), and
the first ring of each sleeve, laid between the torso's armhole and the
sleeve, is left plain: read through, both drew lines down his back and
round his shoulder. The bowler wears the same
textures on materials of his own (`printed` in `Cricketer.ts`), one a
print and garment however many wear it; the fielders, built of boxes and
tubes and a few dozen pixels tall, wear the kit's colours without it. `kits.html` (`src/kits-preview.ts`)
shows the three on the batter from the chest, side on, behind and from the
game's camera, under lights or by day.

Wherever Super10 is played beside the other modes (`SUPER10_SHELF`:
every build but the two Pages tester builds), the six stand at the foot of the
Dressing Room's kit shelf, each tile tagged S10 and the foot saying Only in
Super10 (`kitsOf` in `DressingRoom.ts`), and count in the room's card ("N of
26 earned"). A locked one is tried on with its targets and PLAY SUPER10; an
earned one's key is WEAR IN SUPER10, which sets Super10's own pick
(`super10` on the saved dressing, travelling and merged with the rest of the
pick) and leaves the kit he wears everywhere else alone, so both carry a
tick. A Super10 innings is batted in that pick while it is earned, and
otherwise in one of the earned kits drawn once an innings
(`super10KitFor`, `Game.super10Kit`): the Panthers alone for a new player.
That kit is what the innings is counted in: GoatCounter's
`super10-kit-<id>` once a finished innings, and the year recap's kits, where
`inningsLookOf` (`src/game/recap.ts`) takes a team's kit only in Super10 and
the room's only elsewhere, and counts no guard for it (a team's gloves and
pads are its own). Before, a Super10 innings was counted in the room's kit,
and every innings's guard as the free one, the guard never being sent.
Earning one is an unlock like any kit's (`freshUnlocks`, `super10Moment`),
from the kit he would have batted in to the new one, and one earned before it
was seen waits in the room for its key; the Panthers are never celebrated
(`FREE_SUPER10`). The room's stage prints a team's kit wherever it shows one,
the opener's 10 on his back and the kit's own gloves (`put`, `guardFor` in
`DressingStage.ts`), and the unlock's scan sweeps the new kit, print and all,
up over the old one's colours: the scan's shader is added to the print's
hook, never in its place, which dropped the print in the room. `dressing-check`
unlocks the Vipers in the room, tries on the Mavericks and bats a Super10
innings in the pick.

## Super10's squads: who bats with the player

Super10's five have names (`src/game/super10-squads.ts`, in
`tests/super10-squads.test.ts`). The opener is the player, by the name they
gave at the gate, with (c) on the batting card; a player with no name opens as
OPENER. The other four come from the squad of the team whose kit the innings
is batted in (`SQUADS`, by `Super10KitId`), a pool of nine — five batters, two
pace bowlers, two spinners — drawn from once an innings (`drawFrom`, `lineup`
in `src/Game.ts`, on the page's dice and never the seed): two batters at No. 2
and No. 3, then a pace bowler and a spinner either way round as the tail, which
suits the last two batting on the tailender's windows. Forty sides a team; with
one squad of four every card read the same. Each wears the number on his back
for the place he bats in. Every team has overseas players; every surname is
used once, and every name fits the card in fifteen letters (the tests hold
both). The names sound like real players and are never one — the first
name and the surname each a little off (Viraj Kohle, AJ de Viljoen, BroHit
Sharma, DSP Siraj), chosen by the owner team by team; the Royal Mavericks, the
top of the ladder, are the big names, their spinners modern ones (Wani
Hasaranga, Varun Chakra, in place of Murali and Kumble). The walk-out says NO. 3 · SHUBH GILANI #9
(`walkOut`, through `callOut`); the card prints the whole name (`card`):
surnames alone, as a scorecard prints them, were tried and said nobody,
the joke being in the pair (KOHLE, DHARAN). The big screen and the Batters
board still say OPENER and NO. 2: a board row does not know the kit it was
batted in. `super10-check` reads one of the Panthers' batters walking out at
No. 2 and the same name on the card.

## Choose a mode: one mode in front, five tiles

The homescreen, redrawn with the Weekly Slogger's update (Figma "Weekly
Leaderboard", `1702:15180`; `src/ui/ModeSelect.ts`, its dress `src/modes.css`).
One mode at a time across the top: its picture, its logo, the format on a
white tag, what it is, the player's best and place, and its own PLAY in its
colours. Under it five tiles, the Blast, Super10, the Test Marathon, Super
Knockout and Test Survival (`MODES`, the order the owner set on 23 December
2026: the design has Super10 first), the one in front lit in gold.

`ModeHero` (`src/ui/ModeHero.ts`) moves between them. The heroes are one strip
a screen to a mode (`#modes-rail`, CSS scroll snap), so a swipe carries the
picture with the thumb; a tile goes straight to its mode, past none between,
and plays its entrance (`is-arriving`); the arrow keys step (`stepMode`). A tile
or a swipe never starts an innings: only PLAY does, and PLAY keeps the ids
the picker always had (`#mode-classic`, `#mode-super10`, `#mode-marathon`,
`#mode-knockout`, `#mode-survive`), so a check that clicks one still plays:
Playwright scrolls its hero in first. It opens on the mode played last
(`hitman-last-mode`, written in `choose`), the Blast for a new player. A mode
that cannot be played takes its hero and its tile off together (`offer`).
The stage is drawn 350 high with a phone's status bar in it, and stands on the
strip's foot, so a browser with no bar to clear takes that off the top.

Under them: the recap's card in its month, the week's card, Rivals across the
row (how many matches wait on the player in the record's place, `challengesOpen`),
then My profile (`#modes-stats`: the Blast career's runs in the material of
its rung) beside the Dressing Room with how much of it is earned as a bar.
The Leaderboards tile went: ALL BOARDS on the week's card is the way there.
So did Super Knockout's card, the owner's call, the mode being a tile; and
Super10's PLAY card with its lightning. No mode says NEW. The mode tiles'
taps are counted as `modes-tile-<mode>`.

Super10's coming-soon card went at release; the store's count of I'M EXCITED
stays (`countExcited`, `super10-excited` in `TALLIES`,
`scripts/super10-report.ts`).

## The action replay

A stroke worth seeing again is played again once the ball is dead, from an
angle the camera behind the bat never has (`src/game/replay.ts`, in
`tests/replay.test.ts`). It is the ball itself, told to the scene again: the
game keeps what it told the scene — the ball, the swing with every argument
and when, the outcome once resolved (`Kept`, `keepForReplay` in
`src/Game.ts`) — and tells it the same again shifted on to now
(`stageReplay`, `replayFrame`), opening on the stroke `LEAD_IN` before he
swings, the bowler already in his follow-through and the ball out of sight
until the bat meets it (`hideBall`: picked up in the run-up, the ball came in
slowed and hung in front of him before the bat came down, which the owner
found odd), under one of the stroke's cameras (`REPLAY_ANGLES`,
through `GameScene.cinematic`) and on a clock slowed to two fifths through
the bat meeting the ball and out on his held finish (`replayPace`,
`AFTER_MS`; a quarter was too slow, the owner said). Nothing is scored, counted or sent again.
After his finish it cuts to the ball going away (`CUT_AFTERS`, a time for each
stroke from when its finish is there: the square cut's wrap is three tenths
of a second after the ball, and cut at a quarter of a second it read as a
stroke left unfinished; `fieldCamera`,
the owner's choice of stroke then fielder): a camera up high behind the bat
on the side towards the bowler's end, looking down at the ball and following
it, zoomed so about fourteen metres of ground is always in the picture
(`FOLLOW_FRAME`), the ball crossing it against the grass with whoever goes
for it; past the rope (`ropeAt`: thirty metres round a point ten up the pitch, as
the field's `ropeAlong` has it, so forty straight, twenty-eight square and
twenty behind; it was taken for forty and thirty-five all round, which stood
a six's camera inside the boards and the stand for the reverse scoop and the
square drive) it holds wider just
inside the rope, and a six it follows into the front of the stand. Stood near
the rope looking out, the first build had the stands behind the ball and lost
it in them. A six is not followed down into the stand, where a long lens
showed up the crowd's few polygons: its camera stands low by the rope it is
going over, a little off its line, and looks back up at it against the sky
(`sixCamera`), follows it to `SIX_HOLD` short of the rope and holds there as
it climbs out of the top of the picture, and the replay lets it go
`OVER_MS` after it is over the rope (`overRope`). Anything else is held
`ARRIVED_MS` on where the ball got to (`replayTimes`' `arrives`, from the
live ball). A replay's field has every
man there is (`replayField`): Super10's nine, or the field in play and four
men behind square, fine leg, deep square leg, third man and deep point
(`REPLAY_DEEP`, three metres inside the rope; at thirty-one they stood in the
stand), whom play never shows because its camera sees nothing there;
the field holds up to ten (`MOST_MEN`, those past the marks hidden), and in a
replay anybody may go for the ball wherever it is (`everywhere`).
Outside a replay who goes for the ball is judged from the game's own view
whatever the camera is doing (`judge` in `GameScene.inShot`). A replay has a wicketkeeper (`keeper`, `keeperIn` in
`GameScene`): stood back to pace, the game's camera stands where he would, so
he is drawn in play only in the spinner's overs, and a replay's cameras,
looking at the batter from round the ground, showed the stumps with nobody
behind them. He stands a little to the off side eleven metres back to pace;
up to the spinner (`spinning`) he squats outside off stump, level with the
stumps (`KEEPER_UP` in `src/game/stumping.ts`), as in the owner's reference
picture, so the game's own camera sees him every ball of those overs without
him ever standing between it and the batter (`placeKeeper`), and he moves
across to take a ball that beats the bat (`gathering`, `keeperGloves`).
Crouched until the ball is played and standing up out of it after, in the
fielding side's kit. He is the bowler's clean build (`connected`, draped each
frame he is shown), not a fielder's boxes and tubes, which up close read as
a balloon on sticks, and wears the keeper's gear (`keep` on `Cricketer`): a
helmet in the cap's colour (`wearHelmet`: the batter's shell, peak and grille,
sized to his head), padded cream gloves with tan palms and the side's colour
at the cuff, and short keeping pads aimed down each shin every pose. His squat
is `keepingPose`: on his haunches, the hips just over the heels, knees and
toes a little out (`kneesOut` on the pose, which the knee's solve and the shoe
follow), the back leant over the thighs, head up, the gloves together low
between the knees, palms to the bowler. The knees stay near his line: turned
far out, the thighs splayed flat to the sides and the trousers' seat hung
between them like a sling, which from the game's camera behind him was most
of what showed. He is drawn at `KEEPER_SCALE` (0.84) about his spot: the
figure stands a little taller than the batter, and a metre and a half nearer
the camera at full size he looked the bigger man; his gloves (`keeperGloves`)
and the stumps his strike reaches for are worked out at that scale. An edge
caught behind with him up (`edgeTaken`) finishes in his gloves, where it had
flown on through him to where the keeper stood back to pace, and he comes up
out of his crouch with both gloves thrown up over his head, the ball in them,
and lets them down a couple of seconds later (`KEEPER_CHEER`). A ball in his
gloves down between his knees showed between his legs to the camera behind
him, so it is drawn only once he is on his way up (`keeperRise`), for a ball
he gathered as for an edge.

Which balls (`qualifies`): a stroke on `REPLAY_STROKES` — the cover drive,
the pull (the hook and the pull off the spinner with it), the square cut (at
pace or off the spinner), the late cut, the two scoops, the lofted straight
drive in either version (`straight`), the on drive's six (`on`), the straight
drive along the ground in its version two (`drive`), the flick
versions two and three (off the back foot), the Supla shot (`supla`), the pick-up six (`pickup`), the back-foot punch (`punch`),
the helicopter (`heli`, from the bowler's end and low at mid-on, the cut
to the field once the bat is round and out to the off side), the orthodox sweep, the slog sweep and the charge — for four or six however
it was timed, short of a miss; the lofted drives and the charge are only
ever six (`REPLAY_RUNS`). Any other stroke a shade mistimed or off the edge
that still went for four or six is replayed too (`mistimed`, from above:
`keepForReplay` names it, the owner wanting the camera on those as well).
The meter's strokes are replayed for four as well: for six alone a scoop's
replay was so rare the owner never saw one. Which one a ball was is decided
in `Game.shoot` beside the swing it keeps (`stroke` on `Kept`); the classic
straight drive and the on drive along the ground, well timed, and flick
version one for four are not replayed. A new rig on a stroke that is not on
the list is not either: the new straight drive and the Supla shot went live
without theirs, and the owner had to ask where they were. A batter bowled (`bowled`, played on, beaten
or leaving it) is replayed too, from the bowler's end: opened on the
bowler's last strides (`BOWLED_LEAD`, his action wound on through the
replay's frames), the ball seen all the way to the stumps, and held on the
bails and him (`BOWLED_AFTER`), with no cut to the field. How often
(`replayDue`): the special strokes — the scoops, the slog sweep, the charge
— a batter bowled, and a pull or hook for six every time (`always`, as the
owner asked); the rest every one that qualifies, the next ball too, with
no cap (`REPLAYS_PER_INNINGS` is every ball; it was one in three, an over
apart, five and three, then two in three, two balls apart, ten and six,
then sixteen and ten, which a good Blast used up by its fourth over, and the
owner found each too rare); and a player who
skips two running sees only a stroke not yet replayed that innings
(`SKIPS_TO_QUIET`), the page's dice deciding nothing any more. Never
over anything else the ball brings: a milestone, a moment, a chase passed,
nor a new batter or the innings' last ball, but for bowled, which plays
before the next man walks out or the card comes up. Super10, the Blast
and a Rival Match in either, where a replay waits for the other innings'
flash after the ball to go (`ghostDownAt`), or the bars would hide it; never
the tutorial, a demo or Survival. The Test Marathon has them at a pace of
its own, its innings running over after over, three batters long
(`MARATHON_PACE`): the first of each stroke, then never two balls running
and four in five of those, forty an innings (one an over, half of those and
twenty was too rare, the owner said), and bowled, the meter's strokes and a pull
or hook for six every time as everywhere; its wipe and tag wear its end
card's green with Dukes-red chevrons (`ReplayLook`). It plays in the RESULT phase, which waits for it, so
the next ball is bowled after it and nothing about the batting moves.

The cameras are the owner's, set in the replay camera lab for the cover
drive, two more from the bowler's end straight down the ground at him for the
sixes down it, the charge and bowled, as the owner asked — at the
sightscreen, low and a little to leg of the line, and the umpire's eyes
behind the stumps (`BEHIND`: `sightscreen`, `umpire`; a first pair high over
the sightscreen and from the big screen did not look good) — and each stroke is shown from the ones that suit it
(`STROKE_CAMERAS`: on the side the ball goes, or in front of him, never one
that sees his back as the ball goes away from it — the square cut from the
leg side did not look good, the owner said; nor the square cut at pace from
point, square on the off side, which the cut off the spinner keeps: they are
`cut` and `spincut`), two at least, switched in the
lab's Cameras for this stroke and copied out with Copy camera choices: seven — mid-off, a spider cam over the umpire and one over leg slip,
square on either side, and mid-on and mid-off at ground level on long lenses
— all held still, all well back, so he fills a sixth or so of the picture
(`tests/replay.test.ts` holds every camera under a third). The first build
crept in from in front on the off side until he filled two thirds of it, and
a model of this detail does not stand that; a camera turning after the ball
looked at the turf at its own feet. Each replay is shown from one of them,
never the one the last used (`pickAngle`, off the page's dice);
`?replayangle=midoff` (any id) asks for one and is not practice.
`replay-camera.html` (`src/replay-camera.ts`) is the lab: the game's own
scene playing any of the strokes on a loop in a phone's frame (`BALLS`: each
at the ball it answers, perfectly in time, the hook beside the pull, and the
cut and the pull off the spinner on balls the game's own spinner bowls,
`spinBall`), from
the swing as the replay is, the bars
on, a free camera, the cut to the ball going away (Cut to the ball going
away, on as the game has it), how much of the picture he fills, the stroke's cameras and
other ideas to start from, a move from a start to an end, saved angles, and
Copy camera, which gives the numbers in the game's frame as `REPLAY_ANGLES`
takes them. `scripts/replay-camera-artifact.mjs` builds it into one file; it
is published as the claude.ai artifact "Replay Camera Lab".

It is cut into and out of under a wipe in the end card's band (`WIPE_MS`,
900ms, `#replay-wipe`, `HUD.replayWipe`): the mode's band gradient as one great
chevron, the band's own shape with its point the way it goes, on a train with
the band's two paler chevrons ahead of it and two behind, gliding across and
easing to a stop while it covers the screen, where the cut is made, then
easing away; over it the game's title or Super10's mark above ACTION REPLAY in
the card's lettering, over the band's two chevrons stretched across the whole
screen (small and to the right, as on the card, they were lost, and at most
of its width still too small). The Blast's in
its card's blue, Super10's in violet over ink, and the REPLAY tag the same. A
broadcast stinger of slanted slabs, a light on the edge, racing lines and a
slammed plate came first and was too aggressive, the owner said; a plain
orange or violet band before that. Between the walk-on's
bars with everything else put out of sight (`intro-on`), a REPLAY tag top left
(`#replay-tag`). A tap, Space, Enter or Escape skips to the wipe out; a pause
or a new innings cuts it short with none (`stopReplay`). The pause sheet has a
Replays switch (`#replay-switch`, kept in `hitman-replays`); the NEW tag
that stood beside it on a browser's first three pause sheets was taken off
with the sheet's redraw, as the owner asked. Off under
`?debug=1` and reduced motion; `?replay=1` replays every ball that qualifies,
debug or not, `?replay=due` the ones a player would get, debug or not, and
`?replay=0` none; none of them is practice. `snapshot()` carries `kept`, the
`replayLog` and `changed`, for a check to see why a ball was not replayed.
`__cricket.snapshot().replay` says what is playing. GoatCounter counts
`replay-<stroke>` and `replay-skipped-<stroke>`, and each again with the
camera on the end (`replay-cover-midoff`), so the cameras players skip show. `scripts/replay-check.mjs`
drives a cover drive for four on `?cover=1&replay=1`, photographs the replay
through and skips a second with a tap (`MODE=super10` for Super10,
`MODE=marathon` for the Test Marathon, `ANGLE=<id>` for one camera, `DUE=1` for the replays a player would get
rather than every one, `EXTRA=&…` for more of the link, `STROKE=pull` for the pull at a bouncer, `STROKE=straight` for the straight
six, `STROKE=cut` for the square cut at `?latecut=1`'s ball, `STROKE=drive` for the new straight drive, `STROKE=supla` for the Supla shot, `STROKE=pickup` for the pick-up six, `STROKE=bowled`
for late cuts at that ball until one is bowled, `STROKE=punch` for cover swipes at that ball until a back-foot punch goes
for four). The lab has the
straight six, the on drive's six, the flick, the sweep and the slog sweep
beside the first strokes.

## The catch camera

A ball skied to somebody is not replayed: the camera goes with it live
(`src/game/catch-cam.ts`, in `tests/catch-cam.test.ts`). Which balls
(`catchShotOf`): one off the bat that goes up to a fielder and is caught,
on the rope or under a skier, or put down — never an edge to the keeper, a
ball off the body, or a ball caught flat in the ring. Survival's and the
Marathon's skiers not held are put down already (`skied` in `Survive.ts`);
in the Blast and Super10 a skier that fell safe for four (`spillable`: a
stroke played to keep it down that went up, or one reached for) is shown
put down half the time (`SPILL_ODDS`), off his hands and running on over
the rope (`spilled` on the outcome, `spillTo`, `SPILL_ROLL_MS`, the scene's
`spillEnd`), the call DROPPED · FOUR. Its four is the four it was: only the
picture and the call change, off the page's dice and never the seed.

The game's own picture off the bat (`CATCH_CUT_IN`), so the stroke and the
ball going up are seen as they always were; then the cut, between the
walk-on's bars, to a camera up behind the bat and off the ball's line
(`catchCamera`), looking at the ball and the man under it together and
zoomed on the two of them: wide while it climbs and he gets there, closing
in as it comes down, never nearer than `CATCH_MIN_FRAME` (he is a quarter of
the picture at most; at seven metres he was nearly half), and widening again
for a spilled ball running away. Slowed to under half through the take
(`catchPace`, `CATCH_SLOW`), held `CATCH_HOLD` on him with it or on the ball
on the turf, and cut back. The call, the crowd and the score go up the
moment he takes it, puts it down or gets to it (`presentationAt` at the
take), the call standing over the camera's picture between the bars
(`is-catching`, `HUD.catching`); held to the cut back, the owner found it
late. The next ball waits for the cut back (`resolveEndsAt` carried to
`until`). A pause or a new innings cuts
it short.

The field is set before the ball is struck so the catch is planned on it
(`catchShot` in `src/Game.ts`, `GameScene.catchField`): the men the game's
view never shows joined to the field in play — the replay's men behind
square (`REPLAY_DEEP`), or Super10's men not drawn — each on his mark and the
rest left to what they are doing (`Field.join`, `leave`), and every man able
to go for it wherever it is (`everywhere`). A skier to fine leg is caught at
fine leg now, where before every catch was put where the game's camera
could see it, in the V. The wicketkeeper is in the picture. A ball put down
is never replayed after.

In Super10 a ball a boundary rider cut off or saved out of the game's
picture (`offScreen`: a sweep or a pull fielded in the deep, square or
behind) is followed to him the same way (`'field'`): the camera on him and
the ball together, slowed through his collect or his dive. He is one of the
men joined for the camera, and taken off again at the cut back with the ball
on its way in from him: `Field.leave` lets the ball go with him (`gatherer`),
where the throw went on reading his plan after he had gone, threw, and froze
the game (`tests/field.test.ts` holds it).

A four stops at the boards wherever it is hit (`boardsAlong` in
`flight.ts`, 35.1 metres round a point ten up the pitch): its flight ran
forty-four metres from the bat, the boards straight, and behind him, where
they are twenty-five away, a scooped four went through them into the stand
as if it were a six. And a four that pitches on its way (scooped, swept,
hooked, or skied off a stroke played to keep it down: `bounced` in
`GameScene.hit`) is fielded as one along the ground is: steered a stride and
a half past the man there (`Field.clear`) and dived at or chased to the rope
(`Field.ground`), but never dived under while it is still in the air
(`airborne`, the share of the way it flies) — it went past the men behind
the bat close enough to touch while they stood and watched.

A batter stumped goes to a camera of its own the same way (`'stumped'`,
`src/game/stumping.ts`, in `tests/stumping.test.ts`), in every mode,
Survival too: the game's own camera sees the keeper only from behind him. Cut in just after the ball beats the bat (`STUMPING.cutIn`), side
on from square leg (`STUMPING_CAMERA`), the batter drawn down the pitch past
his crease and turning back too late (`out`, `back`, the scene's `lure`), the
keeper squatting up at the stumps, the ball into his gloves
(`keeperGloves`), a lunge and both gloves onto the stumps, the bails going
only then (`breakBails`' `struck`, `stumpingAt`'s `bails`), and him getting
up out of it (`keeperAt`'s stumped branch); slowed round the take, the call
going up as the bails go, cut back `STUMPING.hold` after the take.

Off with the pause sheet's Replays switch, under `?debug=1` and reduced
motion, in the tutorial and a demo; `?catchcam=1` shows every one, debug or
not, and every spillable skier put down, and `?catchcam=0` none. Neither is
practice. `snapshot().catchCam` says what is on. GoatCounter counts
`catch-cam-catch`, `-drop`, `-spill`, `-field` and `-stumped`. `scripts/catch-check.mjs` skies a
cover drive on `?cover=1&catchcam=1` and photographs it through
(`MODE=survive` bats seeds until it has a drop as well, `MODE=super10`).

## The bat meeting the ball

Every ball the bat finds is felt (`src/game/contact.ts`, in
`tests/contact.test.ts`): the doodles, the replays and the catch camera made
the rare ball rich and left an ordinary well-timed stroke plain. `contactOf`
names it off the outcome: `sweet` (PERFECT for four or six, or the charge
out of the ground), `clean` (GOOD, or PERFECT for less), `soft` (the rest, and
a block), `edge` (edged or onto the pad); none for a ball that missed or hit
him. On the frame of contact (`strike` in `src/Game.ts`, beside the special
stroke's flash): a knock in the hand (`buzz`: two for sweet, one shorter the
worse it was hit, a double tick for an edge); and chips off the blade the way
the ball went. A beat was held on a boundary too, the game's clock all but
stopped for up to 70ms on a middled six: on a Motorola it read as the game
lagging at the shot, and `?contact=0` felt better, so it was taken out. Not
to be built again: a phone shows a held beat as a dropped frame. Only a special stroke that came off
(`landedSpecial`: the charge, the slog sweep, a scoop for six) also pushes the
camera in by a couple of degrees of its field of view and lets it back out
(`pushAt`, `GameScene.struck`; only the picture, who fields is judged from
`judge`): on every boundary it read as a camera shake, and the owner took it
off the ordinary strokes. The bat's clips are
voiced by it (`GameAudio.play`'s `voice`): played a touch faster or slower,
drawn afresh each ball, softer the worse it was hit, with a low synthesized
knock under a middled one (`thock`). Dust comes up where every ball pitches
(`DUST`). The dust and the chips are `Puff` (`src/scene/puff.ts`): one
`Points` each, a draw call only while a burst is up, every piece a
closed-form flight off the game's clock so a held beat holds them.

The pause sheet has a Vibration switch (`#haptics-switch`, `setHaptics`
and `hapticsWanted` in `src/game/haptics.ts`, kept in `hitman-haptics`):
off, nothing in the game buzzes — the bat meeting the ball, Level Up, New #1
or a verdict — since every buzz goes through `buzz`. A player felt their
phone buzz on every stroke (an iPhone, the game saved to the home screen:
Safari has no vibrate, and the buzz is the system's tick from a switch
flipped by script) and asked for a way to stop it. The switch the tick is
played on is made once and kept hidden (`tickLabel`): it used to be built
and thrown away on every tick, two elements in and out of the page on the
frame the bat met the ball.

The ball is resolved before any of it, so it moves no score, window or seed,
in any mode, a Rival Match included, and it is on under `?debug=1`. Reduced
motion keeps the knock and the sound and drops the push, the chips and the
dust. `?contact=0` turns all of it off, for holding the two side by
side, and is not practice. `snapshot().contact` is the kind and what is
showing (`__cricket.contactShown()` between balls).
`scripts/contact-check.mjs` drives a straight six on `?cover=1` frame by
frame and then the same on `?contact=0&follow=0`.

## The follow-through: weight in the body

A stroke is keyed poses eased one to the next, so every part of him arrived
and stopped on the same frame: accurate, and a little mechanical. The game's
batter has weight laid over that (`src/entities/followThrough.ts`,
`FollowThrough`, `springy` on `Batter`, in `tests/follow-through.test.ts`): the
trunk's lean over the hips and the hips' height are each followed by a
second-order spring (`FOLLOW.lean`, `FOLLOW.give`), so the trunk rocks on past
a finish and settles, the knees give as the weight lands, and the head goes
with the shoulders a moment late (`FOLLOW.head`). It is drawn in `apply`, on
the way to the meshes: the pose kept, and the next stroke's start, are the
stroke's own. Small by rule: the trunk within `FOLLOW.most` (5cm), the hips
`down` 3.5cm and `up` 1.2 (a straight leg cannot lengthen), the trunk leant
and never stretched. Two bumps a stroke, about three centimetres each: just
after the ball and coming home into the guard.

The grip, the bat's turn and the feet are never touched, and from the swing
to the ball it is off altogether (`before`, `after`), so the bat meets the
ball from exactly the body the stroke drew. After the ball the bat moves only
where a stroke eases it clear of his helmet or body, which it now does from
where they are drawn. The bat's toe was left out on purpose: sprung, it would
turn the bat in his hands, which the batter tests hold every stroke against.
Not in a film (`staged`) or a fall; a gap of more than `FOLLOW.gap` between
frames (a pause, a replay staged) starts it again at rest, and a slow frame is
taken in steps so it holds at any frame rate. Only the game's batter: the
previews, the Dressing Room and the batter tests keep the poses as authored.
`?follow=0` turns it off, for holding the two side by side, and `?follow=2`
or `3` draws it that many times over, limits and all, for seeing what it
does (the owner felt it at one and could not pick it out by eye); none is
practice; `snapshot().follow` is how far it has him from the pose, and
`contact-check` reads it.

## The picture's finish

Two small things laid over the scene as it was (`src/scene/polish.ts`, in
`tests/polish.test.ts`), neither of them a post-processing pass, which an iPhone
pays for every frame. **The dark under his boots** (`ContactShadows`): one
mesh of a soft disc a boot, one draw call and no texture, moved each frame to
where his soles are (`Batter.soles`), wider and fainter as a boot lifts and
gone by `CONTACT.lifted`. It is laid `CONTACT.over` above the ground, over the
strip, and is dark out to two fifths of its width, since the boot covers its
middle and what shows is what is round it: at half the size, or fading from
the centre, nothing of it showed. Everybody else already had a patch (`under`
in `createGround`); he had only the sun's own shadow, which falls beside him.
**A light along his edges** was built too, a line in his own shaders on the
crown of the helmet, the shoulders and the tops of the pads, and taken out:
on a phone the whitish shine made him look laminated, the owner said. Not to
be built again. **The corners let fall away**
(`.stage-vignette`, `is-night`): a still layer on the page over the canvas,
no blend mode or filter, faint by day and deeper at night, where it makes the
pitch a pool of light.

**The richer light** (`RICH`, `RICH_NIGHT_HAZE` in `night.ts`, `relight` in
`GameScene`) is the first step of redoing the whole picture, which the owner
asked for after the two above changed too little: the batter, the bowler, the
fielders, the pitch and the stands all at once, through the lights they
share. By day the sun comes in lower and from the side, stronger and warmer,
and the sky's own light is turned down and cooled, so every figure and stand
has a lit side and a shaded one where they were evenly bright all over. By
night the sky gives less, the floodlights and the far towers more, and the
haze begins nearer, so the stands sink into the dark behind a lit ground: the
stadium's stands had been as bright by night as by day. The shadow map is
spent on the square and the ring (the men further out have their patch), so
the batter's and the bowler's shadows are nearly twice as sharp. The arena
keeps its own night (`ARENA_NIGHT`). Photographed on the stadium, the
pavilion and the canopy.

The owner liked the light ("feels like golden hour") and asked for two
things on it. **A Test's day moves** (`DAY_ARC`, `dayArcAt` in `night.ts`, in
`tests/day-arc.test.ts`; `dayAt` in `GameScene`, `dayNow` in `src/Game.ts`):
morning to evening by the balls bowled: Survival's sixty, or twenty
overs of a Marathon (twenty-five at first, too long, the owner said), the evening then held for ten more, and one over of
dusk and dawn before the next morning (`marathonDay` in `night.ts`, the
owner's pacing: the light turned down over three balls on the evening and
brought back up over three on the morning, `dim` on `dayAt`, since evening
one ball and morning the next was a cut), and round again every thirty-one
overs. `?day=evening` (or `morning`, `noon`,
`afternoon`, or a number from 0 to 1; `DAY_ASKED`) holds any innings played
by day at that time, the Blast's too, and is not practice. The sun is low and
cool-white from the off side at the start, overhead through the middle, in
the afternoon the other games stand in, and low and golden from behind the
leg side at the close, the dome's horizon warming with it. It is moved as
each ball is bowled, and only the lights, the dome's two colours and the haze
move: nothing a frame, no shader, and the reflections stay the day's. Only
the light, so no ball is bowled differently and it is not practice.
`__cricket.day(0.5)` puts it anywhere for looking at, until the next ball.
**The outfield is level with the strip** (`createGround`): it lay 47mm under
the strip's top, so from a replay's low camera the strip was a slab set down
on the grass, with a dark side and the batter's shadow broken over its edge.
It is laid just under the strip's top now, the standing blades lifted with
it; everything else stands by the strip's top as it did. The creases are
painted on the strip, two millimetres of white: as boxes they stood nineteen
proud of it and read as raised bars.

**The fielders are the bowler's build** (`connected` on `Field`, from
`GameScene`): one shirt and one pair of trousers bent to the rig, as the
bowler and the keeper wear, where they were tubes meeting in joint balls,
which a replay's and the catch camera's lenses showed up. Half the meshes a
man. Fitting the clothes to the rig is the dear part (about a third of a
millisecond a man on a desktop), so a fielder's are fitted again only when
some part of him has moved six millimetres from where they last were (`lazy`,
`LAZY` in `Cricketer.ts`): men stood waiting cost nothing, and only those
moving are fitted each frame. They wear a kit's print now, as the bowler
does. Not yet timed on a phone.

**The square and the strip's edge** (`groundsmans` and `feathered` in
`turf.ts`, painted once, nothing a frame): the outfield has the table's
other pitches either side of this one, straw where they have been used, the
bowler's run-up worn in behind his crease, and the fielding ring in white
dots (`RING`: fifteen metres round each wicket, the ground being smaller than
a real one). The strip is its top face alone, see-through at its sides and
ends with tufts rubbed in, so the grass grows in over it where a painted
verge met the turf along a ruled line; it is drawn first of everything
see-through (`renderOrder`), under the shadows laid on it.

**The stadium redone** (`rich` on `stadium`, through `buildGround`; the
stadium alone, the pavilion and the canopy having been drawn later): the
steps dark (`STADIUM.deck`) and half as deep, so there are twice the rows,
the seats closer (`RICH_PITCH`), a home crowd in the game's navy and orange
among the whites (`HOME_CROWD`), a rail along the front of each tier, a light
stair down every aisle and a navy band between the tiers where the grey
glass was. Cream people on cream steps, a row every 1.4 metres, had read as a
half-empty stand. Still one batch and one instanced crowd: about 2.3 times
the people and two more draws of scenery (`tests/grounds.test.ts`). Not yet
timed on a phone, and `scene-check`'s budget was not run on it.

`?polish=0` turns all of it off, the light with it, for holding the two side by side, and is not
practice. `__cricket.polish()` says what is showing. The owner saw no
significant improvement from these two on a phone: they are kept as cheap,
not as the answer to the fielders' and the stadium's look. Looked at with close
crops and measured off the pixels (the turf beside a boot about a quarter
darker): by eye at a phone's size the boot's dark is soft enough to miss.

## Shaders compiled before the first ball

Every material in the scene is compiled when an innings has been dressed and
lit (`GameScene.prewarm`, from the innings' start in `src/Game.ts`), hidden
ones too: `compile` walks every mesh and takes only the visible lights, so it
compiles for the light the innings is played in. Before, the first ball of a
visit compiled five shaders while it was in the air and at the shot — a
stall an iPhone shows as a hitch, after a report of lag on Safari on an
iPhone 17 Pro. With it nothing compiled during play through a Blast's cover
drives, a chop-on wicket, the walk-in after it and sixes at the canopy by
night (counted by wrapping `linkProgram` in a page script). `compileAsync`
where the browser has it, so the compiling is off the main thread there.

## The bowled ball's streak

The ball on its way to the bat carries a streak (`STREAK` in `GameScene.ts`):
fourteen ghosts of it in its own colour, each five milliseconds further back
along its flight (`flightProgress` at the time since release, which the game
hands the scene with the progress), so it always covers the last seventy
milliseconds. Set a share of the flight apart, as it was and as the struck
ball's trail still is, a fast ball's streak covered two frames of its travel:
Super10's sling bowler's ball, under half a second to the bat, jumped most of
a metre between frames at sixty a second, and on an iPhone, which holds a page
at sixty, it read as frames dropped while the frame-rate readout held at 59.
Now it is about three and a half metres behind the fastest ball and a metre
and a half behind the Blast's, about the trail it had. `snapshot().streak` is
how many ghosts show and how far back they reach.

## No forced layout in the middle of a ball

Restarting a CSS animation by taking its class off, reading `offsetWidth`
and putting it back makes the browser finish every pending style and layout
change on the page in that frame. The speed gun did it the instant the ball
left the hand, which only the Marathon and Super10 have, and the call, the
field map's line, its men and its tag, and the body blow did it at the shot:
thirty to sixty milliseconds a time at a quarter of a desktop's speed, frames
a phone dropped while the eye was on the ball. `src/ui/replay.ts` takes the
animation off now and puts it back at the next frame (`replayClass`,
`replayAnimation`, the second holding the element out of sight for that
frame). Use it for anything that restarts during play. The canopy's screen
and its stings draw into canvases kept in memory (`willReadFrequently`) for
their uploads to WebGL. `?perf=1` also shows the worst frame of the last five
seconds and how many ran over 25 ms: a second's average hid them.

A moment's cut-out (`drawCutout` in `GameScene.ts`: the special stroke's
flash, the big hundreds) was the worst second on an iPhone: 29 to 40 frames a
second in two playtests, the readout's only real drop. Every picture of him it
takes is a render more and a read back off the GPU, which an iPhone pays for by
stopping to hand it over. The outline is drawn again thirty times a second
(`OUTLINE_MS`), not every frame, and him alone is rendered only for it (at
half CSS pixels too it came out in steps on an iPhone, and went back): between, he and his stumps are one render and
one read. Three reads a frame became one and a half, and the cut-out's own
work about forty per cent less at a quarter of a desktop's speed.
`batterOnScreen` takes the size the renderer was given rather than measuring
the canvas, which laid the page out every frame of it.

In Super10 the score bar, its keys, the nearing card and the field's tag are
solid ink with a violet edge, with no `backdrop-filter` (`s10-solid` on the
body, its rules at the foot of `src/super10.css`). The glass blurred the 3D
picture under it every frame, which an iPhone's compositor pays for, and the
bars being ninety-five per cent opaque already, the blur barely showed. It was
tried behind `?glass=0` first and the designer kept it.

Neither the bowler nor the fielders go grey in a special stroke's moment, in
any mode: they are dressed for each innings on new materials, which the grey
(`greyable`, made once when the scene is built) never reaches. The designer
is happy with that.

## Super10 on GitHub Pages, for testers

`.github/workflows/pages.yml` publishes two serverless builds to the
repository's Pages site: Survive at the root (`VITE_SURVIVE_ONLY`) and Super10
at `super10/` (`VITE_SUPER10_ONLY`,
https://ekcuttingchaidesign.github.io/Hitman-Cricket/super10/). The Super10 one
plays Super10 and nothing else (PLAY and HOW TO PLAY both walk out into it), is
practice as it is everywhere until it has a board, keeps the player in the
browser as a private window does (`main.ts` passes `canRegister: false` and
skips the private-window notice and the return ticket), and counts nothing:
GoatCounter is off (`counting`) and its script is left off the page
(`noCounter` in `vite.config.ts`). Both builds share `NO_BOARD` in `Game.ts`
and `no-board` on the body, which hides every key that needs `/api` (the
boards, My profile, Played before?, the feedback forms). The workflow runs on
pushes to `codex/cricket-batting-game` and to the Super10 branch; Pages is
one site, so whichever ran last is what is up, and a production merge before
Super10's lands builds both from production.

The workflow's test step had failed every run since 20 October on an
unhandled "Timeout calling onTaskUpdate" with every test passed:
`tests/batter.test.ts` is two minutes of synchronous work in one worker, and
the runner never gave the event loop a turn between its tests. Its `afterEach`
yields once (`setImmediate`); keep it.

## The arena: Super10's ground

Super10 was to have a ground of its own, so it does not feel like an old
mode played again, and the arena (`src/scene/arena.ts`) was built for it:
Super10's ground is the canopy now (below, `groundFor`), and the arena is
kept behind `?ground=arena` in any mode. The screen's stings and the LED
boards' states have moved across already (`Showboards`, below); the brand's
other pieces built into it — the LED stumps, the floodlights that answer
the game, the phone torches — are ready to. It is played at
night only, whatever the clock or the link says (`nightOnly` in
`grounds.ts`; its pause card has no Lights row).
It is the stadium's own night first — its crowd, its white sightscreen, its
sky, its grass and pitch, the red ball — and an improvement on it second,
from real grounds: no towers, but one ring of LED floodlights along the
roof's edge with a glow every three degrees, as the Narendra Modi Stadium has
its 580 LEDs on the front of the canopy, a cleaner white than the stadium's
metal halide (`ARENA_NIGHT` in `night.ts`); floodlights that answer the game,
as Wankhede's DMX LEDs can (`lamps` in `arenaFrame`: struck once for a four,
crackled for a six, taken down for a wicket, breathing for a milestone); phone
torches twinkling in the stands (`torches` in `crowdLife.ts`, one draw: a few
always, more in Power Surge and the death overs, most for a six or a
milestone, none near the eyeline); a city skyline against the night's sky;
and a big screen over the far end in place of the commentary box.

What was tried first and taken down, so nobody builds it again: a violet LED
halo along the roof's fascia, a sky tinted violet, the crowd in two sides'
yellow and blue, an ink sightscreen, six violet searchlights over the far
end, a white ball, and greener grass with a darker strip for it. The stadium's
night looked better than all of it.

The Super10 brand sheet, Figma section 17 (node `467:5197`), dresses what is
the brand's: the screen, the LED boards and the stumps. Ink, plate slabs,
violet, lime (volt) for the one thing that is charged, raspberry only when a
batter is out, Saira Black Italic for the shouted words
(`src/assets/saira-*`, OFL), and the mark itself
(`src/assets/super10/mark.png`, and the one-colour lime for the LED boards),
exported off the sheet. Its colours are `ARENA`, the sheet's names. The front
of the upper tier and the fence along the rope are LED boards showing the
sheet's board states (`boardPanel`: idle, the lime mark and violet slashes
drifting at the lean, at 40% while the ball is live; FOUR +4 on full lime; SIX
over MAXIMUM on plate; WICKET, or how he went, on raspberry; and a word on its
plate for the rest — the sponsors are not up in the arena). The screen has
the mark, and the score in the sheet's lettering (`lettering`: white faces
cut in mist on the diagonal, a plate outline, on a plate slab rising 6° with
a lime shard over and a violet one under, a figure's face lime) with the over
and who is in tracked under it (`scoreboard` in `src/Game.ts`). It stands in
the band between the score bar and the roof's edge: lower, its foot went
behind the ring of lamps. `?screen=0` is its fallback, the commentary box
back.

The stumps are LED stumps (`buildWicket`'s `ledWicket`, Figma section 18),
up for every Super10 innings wherever it is played and on the arena
(`LedStumps` in `arena.ts`: the scene builds the plain pair and the LED pair
once and shows the one the innings wants, `brand` and `raiseStumps` in
`GameScene`), printed with SUPER10 reading up (`stumpWrap`, turned over with
the mirrored stage, `mirror`), in violet (`483:5197`: plate timber, the rings lit lime
at rest, the 10 in volt). A raspberry colourway (`485:5198`) was built with
a switch on the pause card and taken out: violet was kept. The batter's light up
once the bails go (`stumpLight`): a white strike, raspberry with one dip,
held, and back to rest. `__cricket.arenaCue('stumps')` lights them with no
wicket, for photographing.

It reacts (`arenaFrame`, a function of the clock, every case in
`tests/arena.test.ts`) by the sheet's ground rules: light, not paint (the
grass, the pitch and the kits are never coloured); lime is a budget; no
strobe (`MOST_FLASHES`: nothing flickers more than three times a second,
which the tests count frame by frame for every mood and moment, and a mood
alone never flashes the floodlights); a wicket means out. The word goes on
the boards and on the screen, slammed on from big with one overshoot
(`slamScale`) and let go up for good news and down for a wicket; a milestone
is its figure (`MILESTONE_WORDS`: 50, 100, 150…). For a boundary and a
wicket the screen plays the brand's stings over the drawn word — FOUR, SIX,
BOWLED, OUT and DUCK, the design's own Lotties at 1024 by 384 and thirty
frames a second, each a whole board on its ground, violet or raspberry
(`public/lotties/super10-<name>.json`, `STINGS`, `stingOf`). Each is built
into a canvas of its own and held still (`filmFrames` in `Lottie.ts`), and
the screen draws every other frame of it, fifteen a second, at the frame the
moment's clock has reached (`STING_FRAME_MS`, `STING_STEP`), repainting and
laying it over only then: painted at every refresh, a SIX doubled the
JavaScript a frame and an iPhone dropped to thirty or forty frames a second,
and at thirty a second, lottie's own clock driving it, a sting cost twice
what it does at fifteen. The screen is small and far off in a phone's
picture, and nobody sees the difference. The screen is laid out 1024 wide whatever its
canvas (`SCREEN_WIDTH`); the canopy's canvas is half that, with no mipmaps
to rebuild on each upload and no pixel grid (`pixels`, kept for the arena's
full-size screen), which at half size ran in bands across it. The stings are
fetched and built, one every 300 ms, and every ring's FOUR, SIX and wicket
faces painted and sent to the GPU when a ground is first cued (`warm`,
`warmShow` in `GameScene`), not at the first moment: built at its first play,
the first SIX of an innings froze a frame for fifty milliseconds at a quarter
of a desktop's speed. So the drawn word shows only until a film is built,
and under reduced motion, where no sting plays and the word stands still. A
wicket is told how he went (`BOWLED`, `DUCK` for a batter out with none, else
`OUT`).

The screen and the boards are one piece any ground can carry, `Showboards`
in `arena.ts`: the brand's states on every ring of board it is given
(`ring`), the stings and the words on its screen (`BigScreen` in
`stadium.ts`, handed over on the ground's lights as `screen`), every frame
`arenaFrame`'s. `GameScene` cues the one belonging to the stands in use
(`show`, through `cheer`, `arenaCue`, `arenaMood` and `scoreboard`), and the
arena's own pieces — the lamps, the torches, the wave, the stumps — light by
the frame it hands back. A board that is the brand's shows the brand's idle
between moments (the arena's ribbon and rope); one with a face of its own
keeps it, and takes the brand's only in a moment (`ring(…, true)`: the
sponsors along the canopy's rope, back at the night's level, `lit`); the
screen shows the mark and the score between moments. A ground going out of
sight under another's lets its moment go and leaves the rope's boards as it
found them (`rest`). On a ground with a screen (`bigScreen` on the scene,
`has-screen` on the stage) the call over the field comes down onto the grass
under the fence, where it sat on the screen; where the screen plays the
moments (`screenMoments`, `screen-moments` on the stage: Super10's) a
boundary's word is left to the screen and the fence, the line under it — the
timing, or who fielded it — kept. A wicket's call is always on the grass: the
screen says OUT, BOWLED or DUCK, and the call says how (CAUGHT BEHIND), which
the first build left off and a caught behind read as nothing at all. `tests/arena.test.ts`
holds the rings, and `super10-check` cues a four on the canopy at the end of
its innings.

The crowd is never still (`src/scene/crowdLife.ts`, `lively` on the stands):
everybody bobs on their seat and sways from the hips to a rhythm of their own,
in the crowd's vertex shaders off one clock, on materials of their own (the
scenery's shared ones are drawn on boxes with no instances). A Mexican wave
goes a lap and a bit round the bowl at the top of the third, sixth and eighth
overs (`WAVE_OVERS` in `src/Game.ts`, `waveAt`), coming into a phone's picture
a few seconds in. Flags on poles wave over the heads, in a home crowd's
colours, and fans hold banners across a few seats (`BANNERS`, one painted
sheet a row an instance), most of them at the far end and none near the
eyeline, both hung in the scene's frame so the words read the right way
round. Fireworks go up over the far end for a six and a milestone. Reduced
motion keeps every word and stills every chase, strike, crackle, twinkle,
sway and wave. The crowd's sound is the game's own clips, as everywhere.

`__cricket.arena()` says what it is showing, and `__cricket.arenaCue('six')`
(or `'wicket', 'BOWLED'`, or `'wave'`, or `'stumps'`) puts any moment up, for
photographing.

## Which ground, and the pavilion

Three grounds are played on (`groundFor` in `grounds.ts`, every case in
`tests/grounds.test.ts`):

- **The Blast**, and a Rival Match with it: the pavilion, the stadium or the
  canopy, a third each, by day or under lights by the player's clock — all
  three have a day and a night of their own.
- **A Test**, Survival or the Marathon: the pavilion, the stadium or the
  canopy, a third each, always by day.
- **Super10**: the canopy, always at night, with the LED stumps.

The Blast's and the Tests' coins are tossed once a visit, one each
(`VENUE_COIN` in `src/Game.ts`), so the ground holds for the visit, a reload
may change it, and the Blast's says nothing about a Test's; the Lights
switch changes the light, not the ground. A link's `?ground=` is every
innings' ground in any mode, day or night, and a check that wants one names
it: nothing else on a link leaves it to the coin. The scene builds each
ground's stands the first time they are asked for, into a group of their own
with their crowd, lamps and glows, and from then on only shows and hides them
(`GameScene.stands`); the game asks for one wherever it sets the lights
(`light` in `src/Game.ts`). The canopy's screen and the boards along its rope
play the brand's moments only in a Super10 innings (`cued` in `GameScene`): a
Blast or a Test there has the plain stumps and the game's own screen, never the Super10
mark — the title down the left, and the game being played in gold, the score
in Jaro and the overs under it on navy (`branded` and `paintPlain` on
`Showboards`, `p|` in `__cricket.arena().screen` where the brand's is `b|`).

The pavilion (`src/scene/pavilion.ts`) was drawn from a reference picture the designer gave: a members' pavilion behind the bowler,
cream verandahs on white posts with fretwork, two decks over a raked lower
tier, every one of them full of crowd, under green roofs, a clock tower with
a flag over the middle and a turret with one over either end; a wing either
side turned in from its corners, so a phone sees the pavilion in the middle
of its picture and a wing at each edge; trees behind them; and a floodlight
of round lamps on either wing's roof (and a pair of towers out of shot behind
the batter). Lamps hang in
every verandah bay and are lit at night with the stadium's.

A Victorian pavilion behind the bowler was tried before and read on a phone
as a banquet hall (the README's "How it got here"): a building's front. This
one is a stand: there is crowd in front of every wall a phone sees. It is the
stadium's bowl with its own far end (`StandsOptions.end`: the bowl's
sections straight behind the bowler and two either side are left out,
`pavilionSkips`, and the pavilion is built into the same batch and the same
crowd), so it costs the stadium's draw calls and its crowd cheers and moves
as the stadium's does. The middle of the lower tier and the first verandah's
front row are left empty behind the bowler's arm, under a green cover (boarded
black, it read as a slot cut in the stand), and the sightscreen stays white
for the red ball (the reference has it dark). `tests/grounds.test.ts` holds it.

The second pass, from photographs of the first: at night it was the day's
stand under a dark sky, so the verandahs' back walls, their ceilings and the
eaves' undersides glow warm after dark, as the canopy's do (`warm` on the
lights), and a lamp in every bay and the towers' windows are dark glass by day
and lit at night with a glow each (`spots`). The steps went grey and the crowd
into a home crowd's colours (`CROWD` in `pavilion.ts`): cream on cream, crowd
and stand had been one beige block. The roof is corrugated, ribs down its
front slope, with a white fascia and cresting; the clock tower has pilasters,
its hours marked and a belfry with two lit openings under the cap; the turrets
are bigger with a lit window each. Where each wing turns in from the centre's
corner the two stands' roofs and decks pulled apart behind their fronts and
left a wedge of sky and trees: a stair tower stands over each join
(`stairTower`), set back behind the lower tier and no wider than the gap —
at the stands' full height and width it covered the wings. The trees are
clusters of rounder crowns. The far floodlights stand on the wings' ridges a
little out from the joins (`lampHead`, `CROWN`, `WING_LAMP`), small enough to
clear the score bar and the keys: as towers behind the joins only their heads
showed over the roofs, lamps with nothing under them; over the far corners
taller they stood behind the score bar; and on the stair towers they took
the towers' caps and flags, which the stand is not the same without.

The pavilion and the canopy are laid with their own outfield (`turfOf` in
`grounds.ts`, `FRESH_TURF` in `turf.ts`): its light stripe #6DA637 and its
dark a shade under, brighter and yellower than the stadium's, which every
other ground keeps. The strip is the same on every ground, in every mode and
light: the stadium's #d3b683, and a Test's green and worn strips on it. A
warmer strip was tried at these two (#DEAC67, #E5BD85, #FDC375) and taken
back. The outfield and its standing blades are shared by every ground's
stands, so the scene paints each turf the first time a ground laid with it
goes up and lays it whenever the stands change (`lay` in `GameScene`,
`__cricket.turf()`).

## The canopy: Super10's ground

The canopy (`src/scene/canopy.ts`) is where Super10 is played, always under
lights, and a third of the Blast's innings, by day or night, and of the
Tests', by day (`groundFor`; `?ground=canopy` asks for it in any mode): a third stadium, built from the designer's reference
picture of a modern ground, for a ground with more in it than the
stadium's. Over the far end a block the width of the section
behind the bowler: dark glass behind the sightscreen, two VIP boxes (a white
slab each, two rows of people on their feet at the front showing from the
chest up, the upper behind a see-through glass balustrade on white mullions
and the lower behind a solid parapet — the first build sat them behind panes
drawn solid and nobody was seen — a back wall lit warm, lamps in the
ceiling) and on its roof the big screen, in
a dark frame with a white edge, a flag over each corner, painted by the
brand (`Showboards`, above): the Super10 mark and the score between moments
(it carried HITMAN CRICKET under a crown, which said nothing about the game
under it), and in a moment the brand's sting or word, while the boards along
the rope put the brand's state up over their sponsors for as long as it
lasts, FOUR +4 on lime, SIX over MAXIMUM, OUT on raspberry, then go back to
their sponsors. Round the rest of
the ring a section of its own (`tiers`, the stadium's `section` option): a
lower tier, a warm concourse band behind its last row under the upper deck,
the deck's soffit with a lamp every couple of metres, its white fascia with
glass on it, an upper tier of eight rows; a stair aisle down the middle of
every tier with a white nosing on each step and handrails on posts; the
crowd closer packed than the stadium's (`SEAT`) on darker steps, in the home
side's greens and whites, every shirt drawn at random. The canopies are two
shells (`SHELL`, `shellAt`): in section an arc that climbs back and up from
its bottom edge over the upper tier, stands furthest back at mid height and
curls forward to a lip, so its concave, lit inside faces straight down the
ground at the camera; along the ring a petal, closed to a point low beside
the screen and grown to full size by the edge of a phone's picture, the
bottom edge easing down as it grows. A roof laid level along the ring, swept
or tilted, was tried twice and read as two planks from the crease: the
camera sees a roof's underside only edge on, and a shell stood on end is the
one shape that shows it face on. Each stands on a column and beam behind
every grown section. Square floodlight heads of twenty round lamps stand
over the far corners, trees behind, and after dark the arena's city skyline
(`skyline` in `arena.ts`, hung unmirrored and marked `nightOnly`) behind
those.

The lighting is what makes it at night, and none of it is on by day: the
downlights in the soffits and the hospitality ceilings (a material of their
own, grey fittings by day: the stadium's lamp material glows a little in
daylight), the canopies' undersides, the concourse and hospitality walls and
the soffits all glow warm only at night (`warm` on the lights, `lightStands`
in `GameScene`), and each downlight has a small glow (`spots`, a third cloud
in `glows`). The screen hangs in the
scene, not the mirrored stage (`unmirrored`), so its words read the right
way round for either hand. Every stand built after the scene was put
together is made greyable for a hundred (`greyable`). It costs the
stadium's budget in `scene-check`; `tests/grounds.test.ts` holds its crowd,
towers, screen, lights and the empty seats behind the sightscreen.

## A newcomer's first innings

The first three finished innings in each mode are batted a little easier
(`src/game/newcomer.ts`): the OK window is widened into POOR and the block's
clean band into the edged one, by `EASE` — 1.35, 1.2, 1.1 — and then not at
all. PERFECT and GOOD are never moved, because they are where the sixes and
fours come from: the help turns a skied catch into a single and a beaten block
into a dead bat, so it keeps a newcomer in without handing anybody a boundary,
and a good player who clears their browser for an easy innings gains next to
nothing. They are bowled no yorker — none owed for sixes, and the express
bowler's is a full, fast ball in its place — and every other ball as before:
the pace stays. Nothing on screen says so, and the innings count on the boards
and the career as any other.

A mode is new on its own. The count is this browser's (`hitman-newcomer`),
added to in `end` beside the career's count — only a finished innings, so a
restart does not keep the help going — or the career's where that is further
on, as it is for a player brought back by a key. A browser that had batted
here before the help shipped is written down as past it on its first load
(`seedPlayed`). None in a Rival Match, in practice, or under `?debug=1`, whose
checks time their strokes to the real windows; `?newcomer=1` beside it lets
the help back in by the browser's own count. `scripts/newcomer-check.mjs`
walks when it moves on. GoatCounter counts `newcomer-1` to `-3` a mode.

## The walk-on: before the first innings of each mode

Every player's, by day and under the lights: before the first innings of each
mode in a visit — never on PLAY AGAIN or a restart, once for each mode chosen
(`walkedIn` in `src/Game.ts`), and never in a Rival Match, where the other
player may be waiting — one of two slow films, each a function of its own
clock (`src/game/IntroReel.ts`), drawn through `GameScene.cinematic`. Not
under `?debug=1`, whose checks time their innings to the ball, nor for a
player who has asked for less motion; `?intro=0` turns it off, `?intro=1`
asks for either film anywhere, and `?intro=bat` or `?intro=duel` for one.
They take turns: each opens on the other one from last time (`nextFilm`, kept
in `hitman-walk-on`, the first a coin from the page's dice, never the
innings' seed, so no ball moves). `__cricket.introAt(t)` pins the clock and
`__cricket.walkingOn()` says which is playing.

Over each, part-way through, the player card (`src/ui/WalkOnCard.ts`, what it
says `walkOnCard` in `src/game/walk-on-card.ts`, when `cardShown`): a
broadcast's lower third for the batter walking out, cut from his career card.
It wears his rung's material from the player sheet's tiers — `profile.css`
lists `.woc` beside the sheet, so navy, brushed bronze, chrome with the star
and black and gold with the rings, the Marathon's green and Dukes red, the
sheen at Star and Hitman, are the sheet's own and cannot drift from it —
with his face in the rung's ring and its medallion on it (`tierBadge`), his
name in the profile's face (chrome at Star, gold at Hitman), the rung's pill
in the career card's words (TEST STAR in the Marathon), and four of My Stats'
figures for the mode, set as the profile's glance, from this browser's copy
of the career (`heldCareer`, there before the store has answered). A player
who has never batted in the mode — a debut is per mode — gets one row, no
wider than it needs: the face, FIRST INNINGS, and the DEBUTANT pill. It is the
one thing left on screen over the film (`#walkon-card`), wiped in and away
again before the hand-over.

**The bat** (`BAT`, seven seconds): the bat close to on a long lens, drifting
up the back of the blade — where a skin's big art is — as a light runs up it
(`sweep`, a band always compiled into the blade's material and parked off it,
so it never compiles a shader mid-film); he stands in the four's lean for it
(`LEANING`), framed to stop short of his glove. Then from behind him on the
leg side — where the stumps are not in the way and his body hides the hand on
the handle — low on his front foot scuffing his mark across the crease, the
bat over his shoulder (`SCRUB`'s pieces, slowed), craning up to over his
shoulder with the pitch running away to the bowler; his head comes up, the bat
comes off into his guard, and the camera pulls back onto the game's view
(`GameScene.homeView`). The batter is staged through `stage` (`WALK_ON`).

**The duel** (`DUEL`, under seven seconds): high above the pitch looking
straight down, the 22 yards square in the frame with the batter at the foot
and the bowler at his mark at the top, turning square and sinking — centred
between the two of them, high enough that the bars leave both in the
picture, and below 48 metres, where the scene's haze begins; then a cut to
the bowler's eyes, just in front of his face at the top of his mark, his own
stumps in the foreground and the batter at the far end as big as he is from
there — no zoom, a held 40 degrees (`EYES_FOV`) — the look panning slowly
left to right on the screen for either hand (`side`, the stage's mirror) and
breathing as a held eye does: the bat over his shoulder, his front foot scuffing his mark
(`DUEL_ON`, `SCRUB`'s pieces), his head up the pitch at the bowler, into his
guard, and a tap of the bat (his own waggle and taps, on the film's clock);
cut on the game's view as the real run-up starts, so the first ball is its
last shot. Nobody is shot close: the figures do not hold up near to — an
earlier cut that put the bowler on a long lens from in front and side on
made a mannequin of him. The bowler's eyes are where the stage draws him
(`walkOn` reads it off the stage: he is mirrored back on his own inside it),
so a spinner's mark or round the wicket moves them with him.

Two things hold for both, and for any film added: the gloves are kept out of
every close shot (their mesh does not hold up near to), and a phone held
upright sees a narrow slice — a 26-degree lens is a twelve-degree-wide
picture — so a subject meant to be in frame is aimed at, not framed by
eye from a wide angle. The bowler waits at his mark (`bannerUntil`), the
scoreboard and keys are out of sight between two bars (`intro-on`), and the
coachmarks and the chase's card wait for it; a tap, Space, Enter or Escape
skips it, and no other key does anything while it plays. GoatCounter counts
`walk-on-bat`, `walk-on-duel` and `walk-on-skipped-…`.
`scripts/intro-check.mjs` walks both, the turn-taking and PLAY AGAIN, and
photographs their beats; `tests/intro-reel.test.ts` holds the landing, the
light, the duel's framing and both cameras to a crane's pace.

## The new batter's arrival

After a wicket, or a man carried off, with the innings going on, the next
man walks in before the next ball (`src/game/arrival.ts`, in
`tests/arrival.test.ts`), in every mode, a Rival Match's too: the owner
asked for it after a wicket had the batter pop back into his stance with
nothing between. Built from a clip the owner sent of a batter walking out.
It opens on a cut, under which the wicket is tidied away (the scene's
`reset`: the bails back on, the ball gone, the field on its marks); he is
already walking, the last four strides to his crease from behind his stumps
on the leg side, the camera tracking five metres behind him so his back
(and in Super10 his number) leads the picture, head to boots — at two and a
half metres he was a back from the knees up. The walk (`walkPose` in
`Batter.ts`) is worked out from the clock, not keyed: each heel strikes half
a stride ahead of his hips and stays exactly where it landed until it lifts,
the trailing foot swinging through in an arc, the hips lowest with both
feet down; the bat carried in the bottom hand by the handle, the blade
hanging beside his leg with its toe just off the grass, both arms swinging
against the legs, the bat's the less. He carries it one of three ways,
dealt at random each arrival off the page's dice (`WalkStyle`,
`WALK_STYLES`, the batter's `walkStyle`; `?arrivewalk=carry`, `shoulder`
or `tucked` asks for one, not practice): by his side as in the clip, the
toe angled out away from the leg (splayed the other way it went into his
leg, which the owner saw); on his shoulder (`shoulderBat`, the scuff's bat
on the shoulder, lifted out for both); or tucked under his arm as in a
photograph the owner sent (`TUCK`): both hands off it (`letGo` and
`otherFist` on the pose, the bottom hand's let-go beside the top hand's
`release` and `fist`), the blade clamped between the upper arm and his ribs
with the handle forward at chest height and the toe out behind sloping
down, the flat against his side, that arm hanging with the hand free at his
hip. The blade lies against his ribs and that elbow is aimed down and back
(`TUCK.elbow`, the bottom hand's own pole in `apply`; a fist let go swings
its elbow out), so the upper arm lies over the blade: 7cm out, with the
elbow out wide, the bat hung in the air beside him from in front. Held by the handle at the hip, first level and then rising behind his
shoulder, it read as a rifle and then as the wrong thing, the owner said. Walking, each knee bends forward over its own shoe (`stride` on
the pose, eased off as he takes guard): the knee solve bends a standing
man's knees out to the off side, which turned across the crease twisted
the back leg, as the owner saw. He slows into the last stride
(`walkedBy`), steps into place one foot then the other (`intoPlace`; stood
up only as the back foot comes in, or the leg could not reach it), holds the
bat upright in front of him in both hands with his head up the pitch to the
umpire, nods, turns to look out over the leg side and round to the off, and
goes into his guard as the camera rises onto the game's view (`ARRIVE`, 5.3
seconds). The walk is shot one of three ways, dealt with the carry
(`ArrivalAngle`, `ARRIVAL_ANGLES`; `?arrivecam=behind`, `front` or `side`
asks, not practice): tracked from behind; from in front on a 34-degree lens,
walking towards the camera as in the clip's steps (`FRONT`); or side on from
the leg side keeping pace (`SIDE`). The two others cut over his shoulder as
he stops (`CLOSER`); the tests hold every angle to him in the middle third of
the lens and never nearer than three metres. He stands with the knees soft for it (`AT_EASE`): the game's own
`STANDING` has the shins a centimetre past their length, which turned he
would show. A name card is up over the walk (`ARRIVAL_CARD`): the walk-on's
lower third with the score in its eyebrow (`eyebrow` on `WalkOnCard`), the
squad's man and his place in Super10, a teammate in the Blast and the
Marathon (its NO. 3 and TAILENDER the same way, the owner finding the
player's name on every one repetitive; `blastMate` reads its place off
`marathon.current`), the player in Survival. The Blast's No. 2 and
No. 3 are teammates (`src/game/blast-squad.ts`, `mates` and `blastMate` in
`src/Game.ts`, in `tests/blast-squad.test.ts`): the player walking back in
after every wicket made the arrival the same man three times, the owner
said. They have no names, the owner not wanting the Blast's named: each
walks out as NEW BATSMAN IN by his place (NO. 2 · NEW BATSMAN IN #17),
#17 and #9 printed on the back over the player's kit (a plain kit takes an
empty print to carry it), a man's face on the card that is never the
player's (`mateFace`, `MATE_FACES`), and the player's own guard and bat as
picked in the Dressing Room (`GameScene.teammate`): each was dealt a guard
and a bat of his own at first, and the owner wanted the room's pick on every
man in. The innings is counted in the player's look, to the player's career
and board, and he bats the player's way round. It rides the walk-on's machinery
(`walking` in `src/Game.ts` with the film `'arrive'`, the scene's `walkOn`,
the batter's `stage`): the bowler waits at his mark, the bars and a tap,
Space, Enter or Escape to skip it, `__cricket.introAt` to pin its clock and
`__cricket.walkingOn()` saying `'arrive'`. Never in the tutorial or a demo,
nor under reduced motion; off under `?debug=1` unless `?arrive=1` asks, and
`?arrive=0` turns it off; not practice. `rig-sheet.html?shot=ARRIVE`
(`&view=side`, `front` or `back`, `&times=`, `&arrivewalk=`) draws it on
its own clock, unmirrored, so as a left-hander. GoatCounter counts
`arrival-<style>-<angle>` and `arrival-skipped`.

## `?moments=1`

A row of keys along the foot of the picture, one a milestone — 50, 100, six
sixes, and the Test marks 150 to 400 — for looking at any celebration on a
phone without batting to it. A tap between balls plays the moment at once and
holds the bowler at his mark until it is over; with a ball on its way it waits
for that ball to be dead, which is when a real one goes up. It is the same
celebration with none of the innings: no runs, nothing counted, nothing sent.
Add `&mode=marathon` for the Test kit and ground.

## `?actions=1`

Two rows of keys along the foot of the picture — ADMIRE, LEAN, WATCH, TWIRL,
BRUSH, SHADOW, SCRUB, SKY, DOWN, RIBS, HAND, HELMET — one a thing the batter does once a ball is done with (`AfterBall` in
`src/entities/Batter.ts`), for looking at each on a phone without waiting for
the ball that brings it, which for most of them is only some of the balls that
call for one (`afterBall` in `src/game/afterBall.ts`). A tap between balls plays the stroke
it follows, at no ball, and then it, and the bowler waits at his mark until he
is back in his guard; with a ball on its way it waits for that ball to be dead.
FALL is the retired-hurt fall, on the helmet, the ribs, the glove and the thigh
in turn; he gets up again for the next ball, which a real one never does.
Nothing is bowled, scored or counted, so it is not practice
(`tests/practice.test.ts` names it). `scripts/actions-check.mjs` walks it.

## `?rate=1`

A row of keys along the foot of the picture — GAME, BLAST, MARATHON, SURVIVAL,
RIVALS — each putting the star sticker up for that thing, for looking at it
and playing with it on a phone without finishing the innings that earns it.
It is the real sticker and the real follow-up, and nothing is sent or
remembered: the stars go nowhere, the follow-up's last screen says so, and
asking again is one tap. It changes nothing about the batting, so it is not
practice (`tests/practice.test.ts` names it). `rating-check` walks it.

## Level Up

An innings that carries a career onto a new rung ends on Level Up
(`src/ui/LevelUp.ts`) before the innings card, which waits underneath. Each
rung opens its own way, built from the game's own pieces (`opening` in
`levelUpFx`, the story in `src/game/levelup.ts`):

- EMERGING PLAYER, the road: the player's own Road to Hitman (the real
  `roadToHitman`, over the place the card will stand), its fill running on to
  the next medallion, which squats, lights and pops, then flies off the track
  spinning like a coin to land big in the middle; the cannons go, LEVEL UP
  drops in, the card rises and the medallion flies into its badge.
- STAR, the six: the card waits with the old rung showing; the ball comes in
  from the corner already at full speed and hits it square, and the card spins
  like a struck coin onto the new rung as LEVEL UP bursts out of the impact.
- HITMAN, the chevron rush: the end card's chevron springs up in gold, squats,
  charges and fires a train of five up the screen — a gold flash as it passes
  LEVEL UP, chevron fireworks off the top — and the card is pulled up in its
  wake; a last chevron dives into it.

All three end the same way: the card flips over to the new rung, the cannons
fire from both bottom corners, the figure counts on, and the rung's name and
two keys follow — SHARE STATS CARD (the new card as a picture, `shareCareer`
in the HUD) and GO TO SCORECARD (Escape too), which lets the innings' unlocks
follow. Everything on it is worked out from one clock: every move a
closed-form spring (`spring`, `SPRINGS` — bounce for small moves, `soft` for
long travel, or the card sails past and covers the words) and every piece of
confetti a closed-form flight, paper that sways and turns over with a darker
back. So any moment can be drawn on its own: a tap before the keys jumps to
them, and reduced motion is the last frame, still. The game's ground is not
drawn while it is up.

The way here is a list of things that did not work, and they are the rules
now: no field of arrows or rays behind the words (too busy), not a flat dark
ground with nothing happening (too quiet), not a three.js room of chevrons
(cluttered, generic), not the ball sliding from A to B (no speed), not a
cinematic in the stadium (read as an advert). What worked was the game's own
pieces, springs with anticipation and overshoot, and paper confetti — the
Duolingo playbook.

It is the store's answer that decides it — `climbedTo` between the career as
it stood before the innings was sent and the one `/api/innings` hands back —
so it goes up a moment after the card does, and only while that innings' card
is still up. The career before is read *before* the send: `countInnings`
writes its answer into the mirror, so a mirror read on the answer is already
the new career and nothing would ever have been climbed (which is what the
`tier-` counts had been doing on a session's first innings).

Each rung is a bigger occasion than the one below it, and both halves of that
are held in `tests/levelup.test.ts`: which rung opens which way, and
`levelUpFx`'s figures — confetti a wave, waves of it, the gold shower (HITMAN
alone), the burst out of the moment itself, shockwaves, flash, shake, glints,
the crowd — none may fall going up, and none may pass a ceiling. The beats
(`levelUpBeats`) and the buzz in the hand (`levelUpHaptics`, played by
`src/game/haptics.ts`) come from the opening: ticks as the road fills and a
knock as the medallion pops, one hard knock as the ball hits and ticks
slowing with the spin, a rising buzz as the chevron charges and a tick for
each in the train; then the turn's burst, longer up the ladder.
`navigator.vibrate` where there is one, and on an iPhone the system tick a
switch gives, one a pulse.

`?levelup=1` is a row of keys — EMERGING, STAR, HITMAN, and TEST STAR and TEST
HITMAN in the Marathon's green — putting it up over a made-up climb, counting
and following with nothing (`tests/practice.test.ts` names it), and
`__cricket.levelUp('star', 'marathon')` does the same for the checks.
`scripts/levelup-check.mjs` reaches it the real way first — two Blasts of 180
for a named player, the second over 350, opening on the road — then every rung
by name, each on its own opening, ending flipped onto the new card.

## `?welcome=1`

A row of keys along the top of the picture — NEW, BACK, EDIT, TAKEN, SIBLING,
MONTH, OFFLINE — each putting the welcome before the first innings up the way
a player in that spot would see it: a new player, one coming back with their
name filled in, the edit from My Stats, and the four answers the store can turn
a name down with (somebody else's name, a sibling claimed in the last day, a
second new name inside the month, and no board at all, which opens the gate).
The rules for a name are the real ones; the store's answer is stood in for
(`answerPreview` in `src/Game.ts`, in the store's own words), so nothing is
sent and nothing is kept, and each can be tried again with one tap. It changes
nothing about the batting, so it is not practice (`tests/practice.test.ts`
names it).

## UI v1: the handover and `?ui=1`

The way in is redrawn (phase 3): the cover (`src/ui/Cover.ts`) — the poster,
the profile chip that always opens My Stats, the board widget quoting your best
and place (asked of the store below the fifty), the leader, or a big score made
in the last day, turning over every few seconds — and a poster that moves, the
handover's section 11 motion poster, and stands still under reduced motion; Choose a mode (`src/ui/ModeSelect.ts`) — the Marathon and Blast
posters then, one mode in front and five tiles since (its own section, above),
its figures drawn into keys bound once so ids
never go stale (`modesFill`); and the name screen (`Profile.ts`). No sound key
on Choose a mode: that corner is the avatar. `scripts/entry-check.mjs` walks all
three for a new player and a returning one and photographs them.

The end of an innings is redrawn (phase 4, the handover's section 05): one
card for every mode, its parts in `src/ui/EndCard.ts` — the Blast's
over-by-over chart, the Marathon's worm and batting card, Survival's injury
ring — and the player card under them. A named player's card says the place
the store answered with (`placeNow` in `src/Game.ts`), on the fifty or below
it, new best or best still standing, never a guess off the board on screen;
every named innings is posted, so it always has one. The keys along the foot
stand on the overlay, outside what scrolls (`.ec-screen>.ec-keys`), so the
card scrolls up from under them to its last line, the career key included —
inside the scroller they rode over it. `scripts/endcard-check.mjs` writes a
Blast and a Marathon through the debug hooks (`__cricket.blast`, `marathon`)
and lets a Test end itself — `finish` stops one mid-innings, lost with no
wicket down, which the store turns away as impossible — then photographs each
card and scrolls one to its foot.

The game is being redrawn from a Figma handover (file `JhIdkSdtMSriYe3W5y3NAa`,
canvas `125:4590`), a phase at a time. The foundations come first and change
nothing on screen: the design's colours, faces and measures are named in the
`:root` block of `src/styles.css` (`--c-*`, `--f-ui`, `--f-display`, and `--u`,
one design pixel of the 402-wide phone it was drawn on), and its components are
in `src/kit.css` under a `k-` prefix with their markup in `src/ui/Kit.ts`. A
screen moves onto them when it is redrawn; until then nothing older reads them,
so an untouched screen cannot change colour under it. Write new sizes in `--u`
(it is container units underneath, so the desktop column scales it too).

`?ui=1` is every part in every state on one page, decided in `main.ts` before
the game is imported, for holding against the Foundations page on a phone. It
changes nothing about the batting, so it is not practice
(`tests/practice.test.ts` names it). `scripts/ui-check.mjs` holds each part to
its Figma master's size, checks both faces load and every target is 44, and
photographs the page at a phone's width and in the desktop column.

The leaderboard is redrawn (phase 5, the handover's section 06): one screen
for every board, drawn by `src/ui/Board.ts` from one description
(`BoardScreen`) that each board is turned into — `blastBody`, `surviveBody`,
`marathonBody` (Team and Batters) and `careerBody`. A top bar, the mode and
ladder pills (the mode menu with each mode's place, the ladder sheet, and
How ranking works under the (i), with What's new beneath it), a pager, a
podium of three under spotlights that folds to chips as the list scrolls,
the list in a sheet tinted to the mode, and a dock: the player's line, which
steps aside while their own row is on screen, and PLAY AGAIN after an
innings of that mode, the mode's own PLAY from anywhere else, none
mid-innings. A swipe sideways or the arrow keys go to the next mode. After an
innings the board says what it did (entered at #N, up N places, best still
holds, outside the top 50) from the store's answer to the post
(`boardFrame` in `src/Game.ts`), tags the row and opens on it; a guest's
innings stands where it would, green and dashed, with Add name. My Stats is
no longer a tab on the board: it is the cover's profile chip and the end
card's door, and the page's "Played before?" link is wired there now.
`scripts/board-ui-check.mjs` walks it on `?demo=1` and photographs every
state, the empty and offline boards stubbed at the network (offline on Test
Survival: in development a Blast board out of reach stands in invented rows).

My Stats is redrawn (phase 6, the handover's section 07): `src/ui/StatsSheet.ts`
draws the career card in the page, in the material of the tier (matte navy,
brushed bronze, black with a chrome edge, black and gold foil; the
Marathon's in its green with crimson rising, gold on it at HITMAN, but its
EMERGING PLAYER the red of a Dukes ball with bronze trim and faint chevrons,
and its STAR the Star card's black and silver, as TierCard's `marathonOf`
paints it), then Road to Hitman, six figures a mode with Best rank
(`bestRank` in `src/Game.ts`: the innings board's place and every career
ladder's, the best of them), and the key as a ticket stub. A switch at the
head moves between the modes; the cards are still a rail, one a mode, so a
swipe does too. SHARE MY CARD is pinned to the foot, or PLAY YOUR FIRST
INNINGS before anything is counted. The painted card (`StatsCard.ts`) is no
longer shown — it is painted behind the screen as before and is what the
share key sends, a picture as it always was. The four tier cards are on
`?ui=1`. The key's two sheets and Bring your record back are bottom sheets
now (`CareerKey.ts`, `Restore.ts`), their ids as they were.

Rivals is redrawn (phase 7, the handover's section 08) over the same logic
and the same ids: every screen stands on BG / Rivals (your blue bloom top
left, theirs orange bottom right, a halftone, `src/assets/rivals/`). Rival
Matches has the record as drawn (`rivalsRecordMarkup` in `src/ui/Record.ts`:
won, lost, drawn, the last four results as chips from `recentForm`, a win
share bar) and one card of challenges, each row two faces, "You vs …", the
verdict or what it waits on with its age (`ageOf`), and a W / L / … chip; an
empty list says NO RIVALS YET. The room's faces carry a ring in their side's
colour and a JOINED / NOT BATTED / BATTED chip, a hidden score is `???`; the
result puts the winner under a crown with the two innings as cards. The
invite and the head-to-head (now with fours) are sheets from the foot, the
ranking a table, joining from a link a card over the stadium, and can't reach
the match a screen of its own. `challenge-check.mjs` walks all of it (with
`SHOTS=dir` it photographs each step); `?room=won` and its siblings put any
room face up.

In play (phase 8, the handover's section 09), redrawn since (the claude.ai
design canvas "Pause Sheet Layouts", D2, the owner's pick of five): one card
no taller than the screen, 12 in from its edges. At the top PAUSED, the
game's name by a dot in its colour and where the innings stands, and the
sound key (`#pause-sound`, pressing the game's own `#sound`, whose picture
it wears): the card covers the score bar, so its keys step aside while it is
up (`pause-open` on the stage). In the middle, which scrolls when the screen
is short (`.pause-body`), Crowd, Ambience, Replays and Vibration as a two by
two grid of tiles (`.pause-tile`), Lights under them in the Blast, then the
cameras. Pinned at the foot, under the thumb, RESUME INNINGS over RESTART
and CHANGE MODE, and the declare key in the Marathon. The sheet it replaced
was centred under the score bar's keys with 64 of padding over it and did
not scroll, so on a phone in a browser with its bars showing (about 664
high) the Camera and Lights rows ran off the foot out of reach
(`pause-check` reads the game's colour off the dot). The physio card is headed BATSMAN CRITICALLY
INJURED, with the injury ring and the real figure beside PHYSIO ON, and
`__cricket.physio()` puts it up by name. HOW TO PLAY on the cover opens the
coachmarks a first innings shows (`howToPlay` in `src/Game.ts`), ending on
CHOOSE A MODE and PLAY NOW, which starts a Blast; the three-ball tutorial is
no longer reached from there. SHARE MY CARD paints the new
tier card (`src/game/TierCard.ts`), on the cover with the address and the
mode's line for the story, or on black with the address and BEAT MY
NUMBERS.

The last of the redraw (the handover's sections 09 and 10): the coachmarks
(`ShotsIntro.ts`, `MarathonIntro.ts`, drawn by `marathonIntro` in the HUD)
are one card at the foot in the game's colour, over the ground under the
design's scrim, with whatever a card is about drawn on the ground — the
swipes fanned from the bat, a widget outlined in a hole cut in the scrim and
named on a tag, the pitch marked. HOW TO PLAY from the cover stands on a
picture of the Blast before its first ball (`howto-ground.webp`, laid whole,
its sides blurred in a wider column), the lanes and the outline drawn on the
picture's bat and meter (`HOWTO_GROUND` in the HUD); `scripts/howto-ground.mjs`
takes it again, and prints those, when the in-game screen changes. The star prompt (`Rating.ts`) and the
questionnaire (`Feedback.ts`) are the same card over the screen dimmed and
softened: the stars in the design's gold, the answers rows with a mark each,
the kit's keys for the ways on. The free-text screen the design leaves out is
kept, last, in the same material; the shared link is the new black with the
orange bloom, the grain and the logo over the card.

Checks that create players name them with letters and give each run a new
id: a name with a number on the end is a sibling of the last run's for a
day, and a player takes a new name once in thirty days, so a fixed id or a
digit suffix fails the second run on the same server.

The orange key is redrawn (Figma `149:18107`, and `149:18112` for the one that
moves): an orange rim lit from above round a face warming from white to peach,
named `--g-cta-rim` and `--g-cta-face`, at the sizes it already had. The older
white-on-orange keys (`.play-button`, `.key-button`, `.rate-more`, the Rivals
PLAY) wear the same colours until their screens are redrawn. `cta({ moving:
true })` adds the two faint chevrons crossing the face — the cover's PLAY and
both PLAY AGAINs — and leaves them at rest under reduced motion.

Road to Hitman's fill is `roadOf` in `src/game/tier.ts`: the medallions stand
evenly, so the fill is a whole rung per tier climbed and the share of the gap
across the last, not a fraction of the top figure.

## The camera row: Classic, Close, Pro Cam and Dynamic

The innings can be watched through more than one camera
(`src/game/camera.ts`, in `tests/camera.test.ts`), chosen on the pause
sheet's Camera row (`#camera-row`, `cameraSwitch`), each key a small
picture of that camera's own view over its name (`src/assets/cameras/`,
taken by `scripts/camera-thumbs.mjs` off the dev server: run it again when
a camera or the ground's look changes), taken at once mid-innings and kept
in `hitman-camera`. Three fill the row; a fourth and any after it make the
row scroll sideways with the next one showing at its edge
(`.camera-picks`, each key at least 96 wide), so a new camera needs only
its entry in `CAMERAS`, a cut in `camera-thumbs.mjs` and its picture;
`?cam=classic`, `close`, `pro`, `dynamic` or
`broadcast` asks for one for the visit, and is not practice. GoatCounter
counts `camera-<id>` for a pick on the row, `innings-cam-<id>` for every
finished innings by the camera it ended under, and `camera-quit-<id>` for a
camera switched away from within `CAMERA_QUIT_BALLS` (six) of being picked in
the same innings; each takes the mode's prefix. The camera also travels with
every counted innings to the year recap (`camera` on `/api/innings`, checked
by `cameraOf` in `src/game/recap.ts`): the player's innings and runs under
each (`cams`, `camRuns`) and the year's `cam:<id>` and `camruns:<id>`, so a
camera can be set against what is scored under it. The batting cams' story
counts `cams-got-it` or `cams-left-<beat>`, how far into it a player got.

- **Classic**, the game's own view from behind the bat (`homeViewFor`).
- **Close** (`CLOSE_CAM`, `closeViewFor` in `homeView.ts`): low and close
  behind him over the stumps, just high enough that the line to the
  bowler's hand clears his helmet, on a 50-degree lens held whatever the
  screen's shape: he stands big at the foot of the picture, the bowler runs
  in over his shoulder, the stand fills the top. It was the first build of
  Pro Cam, and the owner liked it and kept it when Pro Cam became his eyes.
- **Pro Cam**, the batter's own eyes (`PRO_CAM` in `homeView.ts`,
  `eyesView` in `GameScene`), from a clip the owner sent of a broadcast
  game's pro camera: the camera at his eyes (`Batter.eyes`), a hand's width
  behind them (`behind`, `above`), eased after his head as he moves
  (`follow`) and always looking nearly level down the middle of the pitch at
  a fixed point, never where his head turns: the stand across the top, the
  bowler small in the middle, the pitch running down to the foot, and in his
  guard nothing of him on the screen. Nothing of him is drawn but the gloves
  and the bat (`Batter.firstPerson`, every frame from `render`), which swing
  up into the picture as he plays; his head, body, legs, the arms (the
  jersey's, one garment with the body) and the gloves' gauntlets go onto
  `BODY_LAYER`, which the sun's shadow camera still sees, so his shadow stays
  on the turf. The IK's own forearm pieces stood in for the arms at first,
  and with the gauntlets' open ends read as a hand chopped off; the shoulder
  and upper arm before that were a blob of shirt. A hand's width back, the
  bat's handle is never nearer the lens than about 0.6m through a stroke;
  closer, the follow-through came up past the lens and the near plane cut the
  gloves in two, so the bat and gloves go onto the body's layer too while the
  handle is within `clear` of the lens (`proBat` in `snapshot()` says how far
  it is and whether it is drawn). The ball is drawn at `ball` of its size.
  Under any film's camera (the walk-on, the arrival, a replay, the catch
  camera) he is drawn whole. A moment drawn round him — the special
  stroke's flash, a pulled bouncer's, a milestone's celebration — has nobody
  to draw round from his eyes, so the picture cuts to Close for as long as
  it lasts and back to his eyes after (`GameScene.moment`, called before the
  doodle asks where he stands), as television cuts away for a celebration.
  The coachmarks' lanes are placed where the classic view has him
  (`batterOnScreen` through `judge` while the camera is his eyes).

After the bat meets the ball, Pro Cam and Close go after it
(`src/scene/ballLook.ts`, in `tests/ball-look.test.ts`; the scene's
`lookAfterBall`): the owner asked for the batter's eyes to go where he hit
it, a four or a single alike, and for Close, low behind him, not to lose the
ball running to the rope as Classic shows it. Pro Cam's look turns after the
ball quickly, as a head turns, stays on it through its flight and
`BALL_LOOK.hold` after, on the man who has it or where it stopped, then comes
back down the pitch before the next ball; never further round than
`BALL_LOOK.yaw` either side of straight, so a sweep to fine leg is a look
over the shoulder. Turned after it, the follow-through's bat and gloves
filled the picture and hid the ball, so they go out of it `batGone` after the
ball is met until the look comes back, and the ball is drawn bigger the
further it goes. Close cranes up and back to `CLOSE_FOLLOW.eye`, about the
classic view's place, as its look pans after the ball, and comes back down
before the next ball (`closeFollow`): only panning from where it stands was
tried beside it and read the same at the ball's distance, and the owner kept
the lift. A special stroke's moment under Pro Cam cuts to
Close, and so follows the ball Close's way. Not an edge, a block, the pad,
the body or a ball played on (`followed`), and a replay's or the catch
camera's picture is drawn over it. Only the picture, and the field is judged
from the classic view as ever. `?camturn=0` turns both off; neither switch is
practice. `snapshot().ballLook` says what it is doing, and
`scripts/ball-look-check.mjs` drives a cover drive under each.

**Dynamic** (`'dynamic'`, fourth on the row, `classicFollow` in
`GameScene`, `CLASSIC_FOLLOW`) is Classic's view going after the ball, its
own camera at the owner's word so Classic stays the view players know. It
stands where Classic does and turns its look `share` of the way after the
ball (`partialLook`), no further than `yaw` round, on an ease (`turn`), and
eases back down the pitch on Pro Cam's `back` once the ball is dead. A ball
that brings a celebration (`milestoneDue`, a `?moments=1` moment) is not
gone after under any camera (`letBallGo`, from `Game` once the ball is
struck): turned away after a century's square cut, the camera came back
halfway through the celebration. And a moment drawn round him (the special
stroke's flash, a pulled bouncer's) puts it back on its line at once and
lets that ball go, so the doodle stands round him. That is the first build,
which the owner kept over every one tried after it, not to be built again:
him held inside the picture with the lens opened for a square ball, a ball
behind square left alone, the way out and back on a spring, and the way
back as a cut, which looked abrupt. A zoom in on the ball was tried too,
and the owner kept the pan. It was tried first behind `?classicfollow=pan`
on Classic, which is gone. Its picture on the row is taken turned after a
cover drive (`camera-thumbs.mjs`, `ONLY=dynamic`), since at rest it is
Classic's. `ball-look-check`'s `ONLY=dynamic` runs its two cases (a cover
drive and a square cut, panned and eased back).

Close, Pro Cam and Dynamic are behind him as Classic is, so the swipes, the side
labels and Super10's map are Classic's under all three.

The doodles are drawn round where the camera has him (`batterOnScreen`) and
to his size there, held to `MOST_OF_SCREEN` of the screen's height
(`sizeOf` in `src/ui/Milestone.ts`), about what the classic view gives him on
a phone: under Close he stands nearly half the screen tall, and the bursts at
his boots and the hundred's lines were drawn three times over and off the
foot of the screen.
- **Broadcast**, the television's (`broadcastViewFor`), from a screenshot the
  owner sent: high behind the bowler's arm on a long lens, the bowler in the
  foot of the picture from his back. Built first, and the owner did not like
  its look, so it is off the row and only on the link, for comparing; a
  Broadcast kept from when it was on the row reads as Classic (`readCamera`),
  or it would be stuck on with no key to leave it. Facing the batter, the
  swipes are read turned half round (`swipeAsPlayed`, `facesBatter`), the side
  labels turn (`hud.sides`), Super10's map is turned half round
  (`fieldMapMarkup`'s `facing`, `FieldUi.turn`), the keeper is drawn stood
  back to pace, the haze moves out with the camera (`haze`) and the ball is
  drawn at `BROADCAST.ball` of its size (`sizeBall`). It stands inside the
  rope, fifty metres back there: further, it was inside the stand.

Only the picture changes. Every ball is bowled, timed and scored the same,
and who goes for a ball is judged from the classic view under any camera
(`judge` in `GameScene.inShot`), so a Rival Match is one game whichever each
side watches. A special stroke's push in is scaled to the lens. The walk-on,
the new batter's arrival and the replays keep their own cameras, landing on
the classic view and cutting to the one picked. The first innings's
coachmark lanes are drawn for the classic view: a new player starts on it.
`scripts/camera-check.mjs` swipes under Broadcast, picks Pro Cam, Close and Dynamic
on the pause sheet, sees him drawn from his eyes under Pro Cam and whole
under the others, swipes under each, and reads Super10's map.

## The view on a tall screen

The game's camera behind the bat (`homeViewFor` in `src/scene/homeView.ts`,
`GameScene.homeView`) widens its height with the screen's to 67 degrees and
stops, which keeps the batter the size players know him at. Saved to an
iPhone's home screen the page is the whole screen, about 0.46 wide to high,
and 67 degrees up and down is 34 across there: mid-on and mid-off, at 24 and
25 degrees off straight, stood out of the picture, the owner saw. Widening
the view to bring them in made the batter smaller, which the owner did not
want, so the view is as it was and the men stand where it sees them: the
Blast's mid-on and mid-off seventeen degrees off straight, the Test's mid-on
sixteen and long-off fourteen (`BLAST_FIELD`, `TEST_FIELD` in `field.ts`).
Nothing is scored off where they stand in those modes. `tests/home-view.test.ts`
projects mid-on, mid-off, long-on and long-off through the real camera at
Safari's shape, the desktop column's and the home screen's, and holds each
inside the picture. Super10's own field (`super10-field.ts`) is the rules'
and was left alone: its mid-off and mid-on, at eighteen, already show.
