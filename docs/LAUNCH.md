# Going live with the career keys

The order matters, and one step is a one-way door: rotating the database token
breaks the live site until Vercel is redeployed with the new one.

Written to be followed by a person at a terminal, not by a script.

The career boards themselves are already live — that launch is done, and its
seed with it. What ships here is the career key: the three words and two
digits that let somebody whose browser has forgotten them get their record
back. Step 1 below is kept as a record of what was run and why; it has nothing
left to do.

## Before anything

The whole career key update lives on `claude/leaderboards-stats-card-ugrvex`.
Production serves the repository's default branch, `codex/cricket-batting-game`,
so until the two are merged nothing here is visible on
`hitman-cricket.vercel.app` — including `?demo=1`, which is why adding it to
the live URL appears to do nothing.

Check the preview build for the branch first: Vercel → Deployments → the
branch → **Visit**. Play an innings, register a name, and watch for the key
card it hands you; then open My Stats and check the key is there too. That
path is the one no automated check covers, because it needs a real database.

## 1. Seed the careers — done, kept for the record

**This ran when the career boards shipped, and cannot usefully run again.** A
player who already has a career is skipped, and on the live board every player
now has one, so a run today reports `0 to seed` and writes nothing. Everything
below describes what it did on the day.

The career boards start empty. Everybody already on an innings board has
played at least the innings that put them there, so the seed counts that as a
career of exactly one, and hands the first sixteen on each board a founding
tier — top five STAR, the next eleven EMERGING PLAYER.

The grant is a snapshot. Whoever stands in the top five **at the moment the
seed runs** keeps STAR for good, so run it in the same sitting as the deploy
rather than days ahead.

Get `KV_REST_API_URL` and `KV_REST_API_TOKEN` from Vercel → the project →
Storage → the KV database → the `.env.local` tab. Use the read-write token,
not `KV_REST_API_READ_ONLY_TOKEN`.

Dry run first. It reads and reports; it writes nothing, and can be run as
often as you like.

Which board it touches is decided by `VERCEL_ENV` alone, and it says which on
its first line before doing anything. There is no way to reach one board by
asking for another:

| `VERCEL_ENV` | What is read and written |
| --- | --- |
| `production` | the live board people are playing on |
| `preview` | the `preview:` keys a branch deployment uses |
| `development` | the `development:` keys, which is the local default |
| unset | `development` — harmless, and indistinguishable from an empty board |

The last row is the one to watch. An unset variable is not an error and the run
looks perfectly successful; it simply reports nobody on the board, because
nobody is on *that* board. In PowerShell `$env:VERCEL_ENV` lasts as long as the
window, so a second command in the same window inherits whatever the first one
set — and a fresh window inherits nothing.

PowerShell:

    cd "D:\Built with Claude\4.Hitman Cricket"
    $env:KV_REST_API_URL="https://…"
    $env:KV_REST_API_TOKEN="…"
    $env:VERCEL_ENV="production"
    npx vite-node scripts/career-seed.ts

Git Bash or a Mac:

    KV_REST_API_URL="https://…" KV_REST_API_TOKEN="…" VERCEL_ENV=production \
      npx vite-node scripts/career-seed.ts

What it should say:

    Dry run. Pass --write to do it.
    classic: 33 rows, 33 to seed (16 with a founding tier), 0 already have a career.
    survive: 16 rows, 16 to seed (16 with a founding tier), 0 already have a career.
    Nothing written.

`0 already have a career` means a clean day one. `0 rows` instead means the
credentials are pointing at the wrong database — stop rather than writing.

Then the real one, which is the same command with `--write` on the end. It is
safe to re-run: a player who already has a career is skipped, so nobody's best
innings is ever counted twice.

## 2. Merge and deploy

Merge the branch into `codex/cricket-batting-game`. Vercel deploys the default
branch on its own; nothing else is needed.

## 3. Rotate the database token

Any token that has been pasted into a chat, a screenshot, a terminal history
or an agent transcript should be treated as public. This one can write, so a
stranger holding it could empty the leaderboard.

Rotating is four steps and they cannot be reordered, because the live site
authenticates with whatever token Vercel is holding:

1. Upstash console → the database → **Rotate token**. The old one dies here.
2. Copy the new `KV_REST_API_TOKEN`.
3. Vercel → the project → Settings → Environment Variables → replace the value
   in every environment it appears in (Production, Preview, Development).
4. Vercel → Deployments → **Redeploy**. Serverless functions read environment
   variables at deploy time, so until this runs the site is still trying the
   dead token.

Between steps 1 and 4 the leaderboard is down, so the four run back to back.
That is the whole of the ordering: rotating before the seed is just as good as
rotating after it, as long as the seed is run with whichever token is current
at the time. The seed does not care which token it is given, only that it
works.

Every step is a dashboard step. Nothing here needs a terminal.

Then open the site and check the board loads.

## What the players already on the board get, and when

Every name on the live board was claimed before career keys existed, so none
of those names has a key behind it on the day this ships. They are not left
out: a key is minted on any successful registration where the name has none,
and somebody who already holds their name registers successfully every time
they put a score up. So each existing player is handed their key the next time
they register an innings, and the card asks them to save it.

The gap is the interval. Between shipping and their next registered innings
they hold no key, and a player who loses their device inside that window
cannot be brought back — the name is held by an id their browser no longer
has, so the claim is refused, so no key is ever minted for them. That is the
state the key exists to prevent and the one group it cannot reach backwards.

Nothing here can fix it safely. Handing a name back to whoever asks is exactly
the thing the name registry exists to refuse, and a key minted for a name
without proving who holds it would be a key posted to nobody. What is worth
doing is making the window short: the What's New story tells everybody the key
exists, and the card asks for it to be saved the first time it appears.

## Afterwards

Nothing in this file needs doing twice. The seed is one-shot by design, and
the token only wants rotating again if it leaks again.

# Moving to hitmancricket.in

A browser keeps what a site stores per address, so a plain redirect from
`hitman-cricket.vercel.app` would land every existing player on
`hitmancricket.in` as a stranger: no name, no career, no key. Instead the old
address loads, packs up everything the game wrote there and carries it across
in the link's fragment (`src/game/move-house.ts`, walked by
`scripts/move-check.mjs`). That only works while the old address still serves
the game, so the order matters.

1. **Connect the domain.** Vercel → the project → Settings → Domains → add
   `hitmancricket.in` (and `www.hitmancricket.in`, redirecting to it). At the
   registrar, set the records Vercel shows — usually `A @ 76.76.21.21` and
   `CNAME www cname.vercel-dns.com`. Wait for *Valid Configuration* and open
   `https://hitmancricket.in` to see the game there.
2. **Do not** set `hitman-cricket.vercel.app` to redirect in the Domains list.
   A server redirect happens before the page loads, and nothing gets carried.
3. **Switch the move on.** Settings → Environment Variables → add
   `VITE_HOME_ORIGIN` = `https://hitmancricket.in` for **Production** only, then
   redeploy production. From then on the old address forwards everybody, with
   their player, and the saved key picture names the new address.
4. **Months later**, once the old link has stopped getting visits, the Domains
   redirect (308 to `hitmancricket.in`) can replace the in-page one. Anybody
   who has not come back by then can still restore with their career key.

# Player profiles: handles for the players already on the boards

A row opens its player's profile by the handle it carries, and the store finds
the player behind a handle in `handles`, which is written whenever a player
posts, counts an innings or claims a name. Until a player does one of those
after the profiles ship, their rows open nothing. One run fills the map for
everybody who already holds a name. It writes nothing but handles, the same
value every time, so running it again is harmless.

1. **Merge and deploy** the profiles.
2. **Say what it would do**, in your own terminal, with your own token pasted
   in place of `…`:

       VERCEL_ENV=production KV_REST_API_URL=… KV_REST_API_TOKEN=… npx vite-node scripts/handle-backfill.ts

   It prints how many named players it found and writes nothing.
3. **Do it**: the same line with `--write` on the end.

# The Weekly Slogger Leaderboard

What ships: the weekly race, its board, the homescreen redrawn, the week's end
screen, the share picture, and the weekly kits and bats. The branch is
`claude/youthful-knuth-tg02s7`. Nothing has to be seeded and no database step
is needed: production has none of the race's keys, so everybody starts on 0.

**The day is Monday 4 January 2027, in the morning.** The race runs Monday to
Sunday in India's time, and a week won takes three days batted. Shipped in the
middle of a week, the first one is short and probably crowns nobody. In
December the year recap's story also stands in front of this one's.

## 1. Before the day

- [ ] **Decide on the crown rule.** A Slogger is named only when three players
      each batted on three days or more, with a name and either ten innings or
      a week behind them (`CROWN_FROM`, `DAYS_TO_CROWN` in
      `src/game/week-race.ts`). In the four weeks from 16 November the game saw
      10 to 27 devices a week, so a week with no Slogger is likely. Know the
      answer before shipping, not on the first Monday.
- [ ] **Read the database's usage.** Upstash console, the database, Usage. The
      race adds about 15 to 20 commands an innings and about as many a visit.
      A free database stops answering past 500,000 a month, and that takes
      every board down, not only this one.
- [ ] **`WEEK_LEFT_OUT`, if the owner is to stay off the ranking.** Vercel,
      Settings, Environment Variables, Production only, the owner's player id.
      It is `hitman-player` in the browser's local storage on
      `hitmancricket.in`, on a computer signed in to the same player. The id is
      a secret: into Vercel and nowhere else. Set it before the merge, since a
      deployment keeps the values it was built with. Left out, the owner is not
      one of the three the crown needs either.
- [ ] **Merge production into the branch**, then run everything again on the
      result: `npx vitest run`, `npx tsc --noEmit -p .`, `npm run build`,
      `node scripts/function-check.mjs`, each part of `week-check.mjs`,
      `dressing-check.mjs` and `scene-check.mjs`. Production moves: it was three
      commits ahead on 24 December 2026 (the new scoops), and a trial merge had
      no conflicts.
- [ ] **On a real iPhone, on the preview:** an innings to its end card with the
      week's points filled in; the Weekly Locker; SHARE from `?weekend=1`
      opening the share sheet with the picture in it; and an unlock not landing
      over an innings.
- [ ] **On the preview on Sunday 27 December, 11:30 PM to 12:05 AM in India:**
      the chip going red, the board saying it is closed, the week turning over
      at 12:02. It is the one real week's end there is to watch before launch.

## 2. The day

1. Merge into `codex/cricket-batting-game`. Vercel deploys it by itself.
2. Open `https://hitmancricket.in/api/board?week=1`. It should answer with
   `rows` and no error.
3. Open the game: the new homescreen, the week's card on it, and PLAY telling
   the Weekly Slogger's story.
4. Bat one Blast to its end card with a named player. The widget should fill
   with points, and the weekly board should have the player on it (not one in
   `WEEK_LEFT_OUT`).
5. Check the Pages build went green: it runs the whole test suite on the merge.

A browser left open from before the merge never told the store its innings
started, so that innings earns no weekly points (`week-unseen`) until the page
is loaded again. Some of those on the first day are expected. The career and the
other boards count it as always.

## 3. If it goes wrong

Vercel, Deployments, the one before, **Instant Rollback**. On the Hobby plan
only the production deployment just before can be gone back to, so merge nothing
else until this one is settled. After a rollback new merges do not go live by
themselves until a deployment is promoted.

No career or board is lost by going back, and the race's records wait in the
database. From the first Wednesday somebody may be wearing a weekly kit, which
the old game does not know: it puts that player back in OG Navy and forgets
which unlocks they have seen.

## 4. The first week

- [ ] **Each day:** `scripts/weekly-report.ts`, read-only, with
      `VERCEL_ENV=production`. After the first day *start not seen* should be
      near nought; a rise is honest players losing points.
- [ ] **Wednesday 6 January:** the first weekly bat or kit can be won, on a
      player's third day.
- [ ] **Sunday 10 January, late evening:** the report once more, for anybody
      marked QUICK or BIG near the top. `scripts/weekly-void.ts` takes a player
      off the week for good.
- [ ] **Monday 11 January, after 12:02 AM:** the first Slogger, or none, and the
      week's end screen for everybody who scored.
- [ ] **After two weeks:** how many entered, how many came back the second week
      (the report's target is 60%) and how many batted on three days.
