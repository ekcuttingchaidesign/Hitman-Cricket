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

# Moving to supersloggercricket.in

The same move again, for the new name, with one setting deciding which way
everybody goes. Any address that is not `VITE_HOME_ORIGIN` packs the player up
and sends them a step nearer to it.

1. **The domain** is connected: `supersloggercricket.in`, and `www` redirecting
   to it, on the same project (30 December 2026). Do **not** set a redirect on
   `hitmancricket.in` or `hitman-cricket.vercel.app`, now or on the day.
2. **Merge the build that knows the way**, leaving `VITE_HOME_ORIGIN` at
   `https://hitmancricket.in`. Nothing changes for players. The new address
   starts sending anybody who finds it early back to their own record.
3. **Walk it on real phones**, an iPhone among them, before anybody else does.
   Play at `https://hitmancricket.in`, then open
   `https://hitmancricket.in/?move=1`: it should end at `supersloggercricket.in`
   with the name, the career and the key there. Try it from a link in WhatsApp
   too. The game on a home screen should open and stay where it is.
4. **The naming day.** Change `VITE_HOME_ORIGIN` to
   `https://supersloggercricket.in` for **Production** first, then merge the
   build with the new name, logo and addresses, so that one deployment does
   both. A changed setting alone does nothing until the next deployment.
5. **Watch** `moved-in` on the dashboard, each player brought across once, and
   open the old link yourself.
6. **To go back**, set `VITE_HOME_ORIGIN` to `https://hitmancricket.in` and
   redeploy. Everybody is walked back the same way, and whoever joined at the
   new address goes with them.
7. **Keep `hitmancricket.in` renewed.** It is in every link shared since
   October, and somebody new at the new address is asked about there once.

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
