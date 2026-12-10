# Hitman Cricket today: what the analytics export and the code say about a weekly leaderboard

Sources used throughout:
- **[Export]** = the owner's GoatCounter export, 16 Sep to 10 Dec 2026 (`goatcounter-export-ekcuttingchaidesign-20261210T075833Z.zip`), analysed with `scratchpad/analysis/analyse.py` and `dims.py` (IST = UTC+5:30, weeks Monday to Sunday IST). Aggregated figures only; no individual players, IPs or names are reported here.
- **[README]** = `/home/user/Hitman-Cricket/README.md` ("What is counted", "Daily and monthly players").
- **[CLAUDE.md]** = `/home/user/Hitman-Cricket/CLAUDE.md`.
- Code files are cited by repository path.

Important reading note for every number from the export: it is **not** a per-hit CSV. It is GoatCounter's aggregate tables (`hit_stats` hourly by path and referrer; `browser_stats`, `system_stats`, `location_stats`, `size_stats`, `language_stats` daily by path). There is no session id, no per-hit "first visit" flag and no per-hit user agent. Every count is a **de-duplicated visitor count per path per period** ("visitor-days"), not raw events — the README says so and proves it from mutually exclusive bands ([README](README.md) line ~700: "GoatCounter's export counts unique visitor-days, not raw events"). So `innings-start = 2,078` means "2,078 visitor-days on which at least one Blast innings started", not 2,078 innings.

## 1. How much traffic is there, and is it growing or shrinking?

### Takeaway
Traffic peaked in early-to-mid October and has fallen by roughly 55–60% since; December (before and after the 2 Dec recap launch) runs at about 18–20 page-view visitor-days and ~12 "first shot" visitor-days a day. Spikes line up with LinkedIn posts and releases (Rivals late Sep, Test Marathon early Oct, 11 Nov polish release, 2 Dec recap), and each spike decays within days.

### Cited Findings
- Totals over the 86 days: 3,043 visitor-days on `/`; 2,241 visitor-days with a `first-shot` (a swing played); 590 `visitor-new` (new browsers, counted once per browser ever) — [Export]
- Monthly daily averages (visitor-days on `/` ; `first-shot`): 16–30 Sep 43.7 ; 37.9 — Oct 47.2 ; 33.1 — Nov 24.7 ; 17.6 — 1–9 Dec 19.8 ; ~13 (10 Dec is a half day: the export was taken 13:28 IST) — [Export]
- Weekly table (weeks start Monday, IST). "WAU" = sum of the game's own `week-active` event, which fires once per browser per week (exact weekly actives for counted browsers with storage; only exists from 27 Oct) — [Export]; event semantics from [src/game/playtime.ts](src/game/playtime.ts) and [README]

| Week of | days | `/` | first-shot | Blast starts | Marathon starts | Survival starts | Super10 starts | visitor-new | WAU (`week-active`) | board-open |
|---|---|---|---|---|---|---|---|---|---|---|
| 14 Sep | 5 | 233 | 202 | 188 | 0 | 115 | 0 | 79 | – | 65 |
| 21 Sep | 7 | 289 | 227 | 289 | 0 | 78 | 0 | 64 | – | 123 |
| 28 Sep | 7 | 250 | 269 | 324 | 14 | 60 | 0 | 84 | – | 105 |
| 5 Oct | 7 | 444 | 285 | 235 | 138 | 47 | 0 | 152 | – | 92 |
| 12 Oct | 7 | 364 | 227 | 213 | 112 | 49 | 0 | 66 | – | 96 |
| 19 Oct | 7 | 314 | 235 | 263 | 106 | 41 | 0 | 26 | – | 102 |
| 26 Oct | 7 | 256 | 168 | 167 | 36 | 23 | 41 | 18 | 22 (from 27 Oct) | 74 |
| 2 Nov | 7 | 169 | 110 | 100 | 20 | 7 | 57 | 11 | 20 | 36 |
| 9 Nov | 7 | 271 | 206 | 171 | 68 | 27 | 76 | 58 | 70 | 54 |
| 16 Nov | 7 | 142 | 97 | 43 | 42 | 30 | 28 | 5 | 11 | 19 |
| 23 Nov | 7 | 112 | 83 | 24 | 61 | 25 | 13 | 5 | 11 | 13 |
| 30 Nov | 7 | 147 | 95 | 46 | 54 | 21 | 12 | 19 | 27 | 39 |
| 7 Dec | 4 | 52 | 37 | 15 | 21 | 3 | 16 | 3 | 10 | 15 |

- Spike days and what the referrers show (page views by referrer that day) — [Export]:
  - 28 Sep–1 Oct: `challenge-accepted` 39 visitor-days on 28 Sep (Rivals challenges first seen 26 Sep, `rivals-list` from 28 Sep); 25 new browsers on 28 Sep.
  - 6–9 Oct: 141 new browsers in four days (38, 25, 51, 27); LinkedIn referrals appear (13 on 6–7 Oct) and the `hitman-cricket.vercel.app` → `hitmancricket.in` hop starts carrying traffic (11–22 a day). Test Marathon events first appear 3 Oct (`marathon-innings-start`).
  - 11 Nov: 82 page-view visitor-days, 36 new browsers, LinkedIn 17 and Google 7 referrals; production merged PRs #111–#118 (gameplay/graphics polish) on 10–11 Nov — [git log of `codex/cricket-batting-game`](https://github.com/ekcuttingchaidesign/Hitman-Cricket)
  - 2–3 Dec: 30 and 33 page-view visitor-days (from ~13–17 before), 12 new browsers; the year-recap events start 2 Dec (`recap-card-seen` 140 visitor-days to 10 Dec). Production merged PRs #129–#133 on 2 Dec.
- Releases visible as first-seen events: Super10 innings 29 Oct; profiles/chase 19 Oct; Notifications 1 Nov; Super Knockout 24 Nov; recap 2 Dec — [Export]

### Inferences
- The game is in a post-launch decline with a small loyal core; spikes are acquisition bursts from the owner's own posts (LinkedIn especially) that do not stick. A weekly board has to work for a population of roughly 10–30 weekly active devices, not hundreds.
- Releases bring short bumps; a recurring weekly event is the kind of re-engagement the data currently lacks (nothing recurring drives returns between releases).

### Gaps
- What content each LinkedIn/Instagram post had is not in the data; "caused by a LinkedIn post" is inferred from referrers.
- Daily counts on `/` look inflated relative to device-side counts (see section 2), so absolute daily figures should be read as upper bounds.

## 2. Who comes back? New vs returning, WAU/MAU, depth of the core

### Takeaway
The game's own device-side events say the real audience is tiny and loyal: ~80 browsers active in November, 26 so far in December, and 10–27 per ordinary week; most of the remaining visitor-days come from browsers that have played on 11 or more separate days. The weekly core that bats 20+ minutes is about 5–10 devices.

### Cited Findings
- The game sends its own retention bands because GoatCounter cannot recognise a visitor across days: `visitor-new`/`visitor-returning`, `back-same-day` … `back-over-30-days`, `days-played-1` … `days-played-11-plus`, `week-active`, `month-active`, `week-batted-1m` … `-300m`, `day-batted-…` — [README] "Daily and monthly players"; [src/game/visits.ts](src/game/visits.ts); [src/game/playtime.ts](src/game/playtime.ts)
- `month-active` (exact monthly actives, counted browsers with storage): November = 80; 1–10 December = 26; 27–31 Oct (first days of the event) = 17 — [Export]
- `visitor-new` (new browsers) by month: 16–30 Sep 201, October 287, November 80, 1–10 Dec 22 — [Export]
- Weekly batting depth (each figure = browsers whose week's batting passed that mark) — [Export]:

| Week of | week-active | batted ≥1 min | ≥10 min | ≥20 min | ≥60 min | ≥120 min | ≥180 min |
|---|---|---|---|---|---|---|---|
| 2 Nov | 20 | 19 | 12 | 10 | 7 | 5 | 0 |
| 9 Nov | 70 | 55 | 24 | 17 | 9 | 5 | 1 |
| 16 Nov | 11 | 16 | 10 | 8 | 6 | 2 | 1 |
| 23 Nov | 11 | 11 | 7 | 7 | 5 | 3 | 2 |
| 30 Nov | 27 | 21 | 12 | 8 | 5 | 4 | 4 |
| 7–10 Dec | 10 | 10 | 6 | 6 | 3 | 2 | 1 |

- `days-played` bands over the whole period (visitor-days): 1 day 755, 2 days 269, 3–5 365, 6–10 361, 11+ 1,431 (45% of all banded visitor-days). In the week of 23 Nov, 93 of 108 banded visitor-days were from 11+-day browsers — [Export]
- Return-gap bands over the whole period: back-same-day 2,148 (70%), back-next-day 676 (22%), back-2-7-days 178 (6%), back-8-30-days 45 (1.5%), back-over-30-days 10 — [Export]
- Session length marks (visitor-days passing each): played-1m 1,911; 3m 1,359; 5m 991; 10m 544; 20m 201; 30m 92 — [Export]
- Earlier measured play rates used to set career tiers: about 54 runs per Blast innings, about 2.5 innings on a day a player plays at all — [README] (career thresholds section)

### Inferences
- A Monday-reset weekly board will have single-digit to low-double-digit entrants per mode most weeks at current scale; with five modes the field splits further. Designs that need a crowd (divisions, leagues of 30) would look empty; a single combined weekly board, or one board per week across modes, fits the numbers better.
- Returners come back the same or next day (92% of returns), i.e. players either play in daily bursts or drop off; very few return after a week away (back-8-30 is 1.5%). A weekly cycle could add a reason to come back on day 7–8 that currently barely exists.
- Device-side WAU (11) being below daily page-view visitor-days (~15–20) in late-November weeks implies GoatCounter's daily counts include the same device more than once a day (session rotation/IP change), plus browsers without storage. Use device-side events for sizing.

### Gaps
- GoatCounter has no user ids, so there is no cohort retention curve (D1/D7 by install cohort); only the banded proxies above.
- Ad-blocked browsers, private windows and storage-off browsers send none of these events, so the exact WAU/MAU are lower bounds for "people", but include the owner's own devices.
- How many of the WAU are named players (eligible for boards) is not in GoatCounter; the store (`scripts/profile-report.ts`, `scripts/password-report.ts`) holds that but was not run (no database access, and contacting services was out of scope).

## 3. When and where do people play, on what, and how do they arrive?

### Takeaway
Almost entirely India, on phones, two-thirds iPhone; play peaks in the evening (18:30–22:30 IST) with a midday plateau, and midweek beats weekends, with Sunday the quietest day. Arrivals are overwhelmingly "direct" (which is where WhatsApp-shared links land), with small LinkedIn/Instagram/Google shares.

### Cited Findings
- Country (page-view visitor-days on `/`): India 97.1%, US 0.8%, Singapore 0.4%, Netherlands 0.3%, UK 0.3%; among new browsers India is 90.7% — [Export]
- Indian regions are mostly unknown (89.8% of `/` carry country only); where known: Delhi 4.9%, Haryana 0.9%, Uttar Pradesh 0.7%, Maharashtra 0.2%, Kerala 0.2% — [Export]
- OS on `/`: iOS 66.4%, Android 28.8%, Windows 2.2%, macOS 2.1%, Linux 0.5%; browsers Safari 66.5%, Chrome 33.3%; screen width <600px 95.1%, desktop ≥1024px 4.4% — [Export]
- New browsers are less iPhone-heavy (iOS 49.8%, Android 34.6%, Windows 6.8%, macOS 6.3%; desktop widths 13.2%), so the returning core skews further toward iPhone — [Export]
- Language: English 91.8%, unknown 8.1%, Hindi 0.1% (browser language, not content preference) — [Export]
- Hour of day (share of `/` visitor-days; buckets are UTC hours shifted to IST, so "18:30" = 18:30–19:30): 18:30 7.0%, 19:30 7.1%, 20:30 7.0%, 21:30 7.5% (four evening hours = 28.6%); 11:30–15:30 about 5.5–6.1% each; 02:30–05:30 under 1% each. `first-shot` follows the same curve (21:30 7.5%) — [Export]
- Day of week (average `/` visitor-days per day; `first-shot` per day): Mon 30.7; 24.4 — Tue 39.2; 28.1 — Wed 41.2; 30.5 — Thu 39.9; 28.3 — Fri 35.7; 24.2 — Sat 32.1; 23.9 — Sun 28.1; 22.4 — [Export]
- Referrers for `/` (visitor-days): none/direct 2,251 (74.0%); `hitman-cricket.vercel.app` 355 (11.7%, the old address handing visitors to hitmancricket.in, origin unknown); vercel.com 120 (3.9%, the Vercel dashboard, i.e. the owner/team clicking through); hitmancricket.in 94 (3.1%); Instagram (l.instagram.com + instagram.com + www.instagram.com) 81 (2.7%); Google 62 (2.0%); LinkedIn (app + web) 59 (1.9%); Bing 6; DuckDuckGo, ChatGPT, t.co, Slack 1 each — [Export]
- No referrer row names WhatsApp; WhatsApp's in-app browser and links opened from WhatsApp generally arrive without a referrer, so WhatsApp sharing is folded into "direct" — [Export] (inference about WhatsApp behaviour is general knowledge, not shown in the data)
- Rival challenge links (`/?c=CODE`) account for 281 page-view visitor-days, more than Instagram, Google and LinkedIn combined — [Export]

### Inferences
- A weekly reset at Monday 00:00 IST (as Knockout uses) lands after Sunday, the quietest day; a "final hours" push on Sunday evening (the evening peak) is the moment most likely to be seen. Announcing Player of the Week on Monday morning/evening reaches the midweek high days.
- iPhone dominance matters for any push-notification idea: web push on iOS needs the site installed to the home screen; the game's re-engagement channels today are in-game (bell, cover line) and shared links.
- Sharing (challenge links, WhatsApp) is a bigger acquisition channel than social posts; a shareable "Player of the Week" card fits how traffic actually arrives.

### Gaps
- Region-level data is too sparse to say which Indian states dominate.
- GoatCounter does not split in-app browsers (WhatsApp/Instagram webviews) for `/` in this export (browser stats show only Safari/Chrome/Firefox), so WhatsApp's share cannot be measured.

## 4. Which modes are played, and how do innings funnel?

### Takeaway
The Blast dominated until mid-November, but in the last four weeks the Test Marathon has become the most-played mode among the remaining core; Super10 is third/fourth, Super Knockout's real matches are essentially unused (3 matches started ever), and Rival challenges carried a lot of September–October play.

### Cited Findings
- Whole period, visitor-days with ≥1 innings started (ended): Blast 2,078 (1,195), Test Marathon 672 (296) since 3 Oct, Test Survival 526 (444), Super10 243 (105) since 29 Oct, Super Knockout practice rooms 37 practice-innings visitor-days since 24 Nov — [Export]. Blast events carry no prefix; others are prefixed `marathon-`, `survive-`, `super10-`, and practice is `practice-` — [README]
- Last four weeks (16 Nov–10 Dec) innings-start visitor-days: Marathon 178, Blast 128, Survival 79, Super10 69 — [Export]
- Monthly starts (Blast / Marathon / Survival / Super10): Sep 655/0/226/0; Oct 1,007/404/186/36; Nov 357/203/92/179; 1–10 Dec 59/65/22/28 — [Export]
- Completion (ended ÷ started visitor-days): Blast 57.5%, Survival 84%, Marathon 44%, Super10 43% — [Export]. `innings-restart` (walked out mid-over) on 1,081 Blast visitor-days; Super10 `super10-quit-over-1` 125 visitor-days — [Export]
- Blast score bands (visitor-days): 0–9 271, 10–24 268, 25–49 334, 50–74 323, 75–99 215, 100+ 395; Super10 bands from 29 Oct: 50–74 21, 100+ 16, 25–49 15; Marathon team totals: 0–49 63, 100–149 49, 150–199 44, 200–299 39, 300–399 14, 400–499 3, 500+ 4; Survival results: lost 380, won 56, almost 36, hurt 22, drawn 5 — [Export]
- Super Knockout (from 24 Nov): `knockout-home` 44, PRACTICE (`knockout-quick-match`) 29, PLAY WITH FRIENDS 21, hosted 7, invites sent 7, joined 9, `knockout-match-started` 3, `knockout-match-walkout` 6, `knockout-share` 12 — [Export]
- Rivals (from 26 Sep): `challenge-set` 185, `challenge-opened` 78, `challenge-joined` 88, `challenge-accepted` 206, `challenge-answered` 66, `challenge-rematch` 59, won 39 / lost 50; `rivals-list` 240 — [Export]. Profile challenges: `challenge-made-classic` 15, `-super10` 7 — [Export]
- Registration funnel: `claim-open` 120 → `claim-done` 107 (89%); `profile-named` (gate) 106; `key-issued` 157; `password-created` 20 — [Export]
- Year recap (from 2 Dec): `recap-card-seen` 140, `recap-card-open` 19, `recap-story-shown` 38, `recap-story-open` 8, early screens 11, `recap-furthest-season` 15, poster shares about 8 — [Export]
- Level Up: emerging 11, star 4, hitman 1; New #1 (`top-classic`) 1 ever — [Export]

### Inferences
- A weekly board limited to the Blast would miss the mode the current core plays most (Marathon). Either per-mode weekly boards (thin fields) or a cross-mode weekly measure is needed.
- Knockout already has weekly ladders, but with ~3 real matches ever its weekly boards are empty in practice; its weekly machinery is proven code, not proven engagement.
- Rivals/challenges show players respond to head-to-head and shared links; head-to-head weekly framing may lean on that.

### Gaps
- Counts are visitor-days, so innings per player per week cannot be counted directly (README models ~2.5 innings per playing day).
- Mode share among named players (who would appear on boards) is in the store, not GoatCounter.

## 5. How much do players look at boards and compete on them today?

### Takeaway
Boards are opened a lot (on about a third of playing days), but the competitive loops built on them rarely pay off: chases of another player's best are almost never won, being passed brings a few players back, and the top of the Blast board has been taken once.

### Cited Findings
- `board-open` 833 visitor-days (27% of `/` visitor-days; 37% of `first-shot` days); `modes-board` (from Choose a mode) 349. Ratio board-open ÷ first-shot by month: Sep 43%, Oct 39%, Nov 26%, Dec 41% — [Export]
- Board tabs/ladders opened (visitor-days): tab-survive 245, tab-classic 222, tab-marathon 192, tab-mine 141, tab-super10 99, tab-rivals 52; ladders: runs 219, individual 135, boundaries 102, best 96, marathon-solo 75, marathon-runs 45, balls 42, marathon-team 28, blows 27 — [Export]
- Profiles (from 19 Oct): `profile-open-row` 65, `profile-open-podium` 71; `stats-open` (My profile) 265 — [Export]
- Chase funnel: `chase-start` 51 → `chase-beat` 2, `chase-short` 16, `chase-passed` 2 — [Export]
- "Rank down" loop: `activity-headline` 96 → `activity-open` 42 → `activity-win-back` 32 → `winback-short` 3, `winback-beat` 1; `notices-open` 101, `notices-winback` 34 — [Export]
- Board events are kept by the store too (`profile-view`, `chase-beat`, `chase-short`, `passed` tallies, read by `scripts/profile-report.ts`) — [CLAUDE.md] "Player profiles"
- The cover's board widget already rotates "your best and place", "top of the board", "X just scored N / scored N today" and "beaten" lines — [src/ui/Cover.ts](src/ui/Cover.ts) (`CoverBoard`, `RECENT_MS` 24 h)

### Inferences
- Interest in standings exists (board opened on ~1 in 3 playing days, "Rank down" re-opened by ~44% who saw it, a third went on to WIN IT BACK), but targets drawn from all-time bests are rarely beatable (2 chase wins in 51 starts, 1 New #1 ever). That is the "boards barely move" problem in numbers, and the case for a resetting target.

### Gaps
- No event records how far down the board a player scrolls or whether they found their own row; `board-tab-mine` 141 is the nearest proxy.

## 6. How do the current boards rank, and why do they barely move?

### Takeaway
Every innings board is an all-time "best ever" sorted set of 50 visible rows, written only when a player's own best improves, with ties broken by who got there first — so a maxed-out score (180 in the Blast) is permanent. Where a player stands below 50 is one ZREVRANK away and is already shown.

### Cited Findings
- Blast ladder: one packed number — runs, then sixes, fours, fewest wickets, fewest dots, then "earliest submission, first to get there stays above"; 25 bits of rank over 28 bits of time; `BOARD_SIZE = 50`; the most a Blast can make is 180 (thirty sixes) — [src/game/leaderboard.ts](src/game/leaderboard.ts) (`packScore`, `BOARD_SIZE`, field widths)
- "Its player makes 180, the most a Blast can, so a board that already has one leaves nobody to take the top from" (from the New #1 check's instructions) — [CLAUDE.md] "New #1"
- Store writes with `ZADD GT CH`: a score is recorded only if higher than the player's own; the row hash is written only then — [src/server/upstash.ts](src/server/upstash.ts) `record`; [src/server/board-store.ts](src/server/board-store.ts) `BoardStore.record`
- Other ladders: Test Survival tiered won (fewer balls) / drawn (most runs) / lost (most balls), runs then injury meter as tiebreaks — [src/game/survive-board.ts](src/game/survive-board.ts); Test Marathon Team and Batters (runs, then not out, then fewer balls) — [CLAUDE.md], [src/server/board-store.ts](src/server/board-store.ts) `MARATHON_TEAM_LADDER`, `MARATHON_SOLO_LADDER`; Super10 team total, then fewer wickets, more sixes, earliest; Super10 Batters on the Marathon's solo ladder — `SUPER10_LADDER`, `SUPER10_SOLO_LADDER`; all sized 50 (`SURVIVE_BOARD_SIZE`, `MARATHON_BOARD_SIZE`, `SUPER10_BOARD_SIZE`)
- Career ladders (sums over all counted innings: Blast runs/boundaries/individual best; Test balls/blows/runs/boundaries; Marathon runs; Super10 runs), `CAREER_BOARD_SIZE = 50` — [src/game/career.ts](src/game/career.ts), [src/server/career-store.ts](src/server/career-store.ts)
- Standing: "The ranking has never been trimmed — every best ever posted is still in it — so a place off the bottom of the fifty is one command away"; `standing()` is a pipeline of ZREVRANK + ZSCORE + ZCARD; `GET /api/board?player=<id>` answers it uncached; `/api/score` answers each post with `standing` (place now, out of how many, place before) — [src/server/board-store.ts](src/server/board-store.ts) (`Standing`, `PostStanding`), [api/board.ts](api/board.ts), [src/server/upstash.ts](src/server/upstash.ts)
- `aroundAfter` names up to five players an innings passed and the one next above — [src/server/board-store.ts](src/server/board-store.ts) (`AROUND_NAMED = 5`)
- Every finished innings by a named player is posted (`autoPost` / `quietPost`), only one post per innings (`postOnce`) — [CLAUDE.md] "Who's batting"; [src/Game.ts](src/Game.ts) `postedOffer`, `postOnce`
- The public board is the same for everyone and edge-cached: `s-maxage=10, stale-while-revalidate=59`; career boards `s-maxage=300, stale-while-revalidate=3600`; Knockout boards 30 s — [api/board.ts](api/board.ts), [api/career.ts](api/career.ts), [src/server/knockout-endpoint.ts](src/server/knockout-endpoint.ts)

### Inferences
- Because only personal bests are written and the oldest equal score wins, an all-time board can only change when someone beats their own best and the 50th-place score; at the top it can be frozen for good. A weekly board needs its own keys (a fresh sorted set per week), not a filtered view of the all-time set, since the all-time set no longer holds the innings of the week once a better earlier best exists.
- A weekly "best innings" board would still tie at 180 in the Blast; the earliest-wins tiebreak would then decide Player of the Week by speed, unless the measure is changed (e.g. weekly aggregate runs from the counted-innings path, or a tiebreak other than time).

### Gaps
- The current live contents of the boards (how many players hold 180, how full each board is) are in Redis and were not read.

## 7. What stops cheating or farming today, and how would a weekly board change the risk?

### Takeaway
The innings boards are protected only by arithmetic plausibility, a per-address rate limit and name ownership; there is no server-side replay of the innings. The career-count path has more friction (nonce, 10-second minimum gap, 120 innings a day). The private-window, practice-switch, Rival-match and demo exclusions are client-side.

### Cited Findings
- `/api/score` → `submitScore` → `admit`: rate limit first (`RATE_LIMIT = 240` per address per hour), then shape, then `plausible`, then the name rules; the store stamps the time, never the browser — [src/server/board-store.ts](src/server/board-store.ts), [api/score.ts](api/score.ts)
- Blast `plausible` checks integers, ≤30 balls, ≤3 wickets, an innings that ended one of the two legal ways, and that runs fit the sixes/fours/dots/runners — nothing about whether it was actually played — [src/game/leaderboard.ts](src/game/leaderboard.ts) `plausible`
- Super10 posts write the Batters row only when the five batters add up to the side (`super10BattersPlausible`) — [src/server/board-store.ts](src/server/board-store.ts); [CLAUDE.md] "Super10"
- `/api/innings` (career count): nonce dedupe, `MIN_INNINGS_MS = 10_000`, `DAILY_INNINGS = 120`; "None of them is an anti-cheat measure… the ceiling would need accounts, and this game has none" — [src/server/career-store.ts](src/server/career-store.ts)
- Posting happens only when `autoPosting`: a named player, registration allowed (not a private window / no-board build), not practice, not a Rival Match, not a demo — [src/Game.ts](src/Game.ts) `autoPosting`; practice switches listed in [src/game/practice.ts](src/game/practice.ts) and [CLAUDE.md] "Practice"
- Newcomer help widens timing windows in each mode's first three innings but leaves PERFECT/GOOD alone, and those innings count — [CLAUDE.md] "A newcomer's first innings"
- Knockout points are worked out by the store itself by replaying the match from seed and cards (`knockout-replay.ts`, `knockout-result.ts`) and pay only with enough real players — [CLAUDE.md] "Points"; [src/server/knockout-ledger.ts](src/server/knockout-ledger.ts)

### Inferences
- A prize-like title ("Player of the Week") raises the incentive to post a forged 180 straight to `/api/score`; at today's scale one forger would win every week. Anchoring the weekly measure on the counted-innings path (`/api/innings`, with nonce/min-gap/daily cap) or adding replay checks would be safer than reusing `/api/score` as-is.

### Gaps
- Whether any forged rows exist on the live boards is unknown (store not read).

## 8. Where does weekly logic already exist, and what would a weekly board reuse?

### Takeaway
Super Knockout already implements exactly the weekly pattern needed (IST-Monday week key, per-week sorted sets with a 21-day TTL, week-scoped figures that read as zero once the week turns, "this week / so far" UI, "Resets Monday" copy). Most other pieces a Player of the Week needs exist too: per-player activity events, Notifications, the cover's rotating line, the New #1 celebration, profile tabs. The hard constraint is that `api/` is already at the Vercel Hobby limit of 12 functions.

### Cited Findings
- `weekOf(now)`: "The week a moment falls in, as the date of its Monday in India" (UTC+5:30, `2026-11-16`) — [src/game/knockout-points.ts](src/game/knockout-points.ts)
- Knockout ledger: `KnockoutCareer` keeps `week`, `weekPoints`, `weekWins`, `weekPlayed`, reset when the week changes (`creditCareer`); ladders `points`/`wins` all-time and per week via `ladderKey(ladder, week)`; `WEEK_TTL_SECONDS = 21 * 86_400` ("A week's sorted sets are kept three weeks, then go"); only registry-confirmed names are ranked; "A ladder ranks only who has something on it… A player with one match and nothing from it stood first of the week on an empty board"; `knockoutStanding` returns places and `behind` (points to the place above this week); a gone-by week is told as zeros — [src/server/knockout-ledger.ts](src/server/knockout-ledger.ts)
- Weekly UI already built: Knockout board "this week" / "so far" pills, "No match yet this week", My profile Knockout tab "THIS WEEK … Resets Monday", "Points this week" on the Knockout home — [src/ui/KnockoutBoard.ts](src/ui/KnockoutBoard.ts), [src/ui/KnockoutStats.ts](src/ui/KnockoutStats.ts), [src/ui/HUD.ts](src/ui/HUD.ts); [CLAUDE.md] "Super Knockout, stage two"
- Client playtime also keys weeks Monday–Sunday (`week-active`, `week-batted-…`) — [src/game/playtime.ts](src/game/playtime.ts)
- Counted-innings hook: `/api/innings` runs after every finished innings, and on a counted one already folds it into the year recap (`recordInnings`, per player per year, by day and hour, India time) — a natural place to fold a weekly tally too — [api/innings.ts](api/innings.ts), [src/server/recap-store.ts](src/server/recap-store.ts); [CLAUDE.md] "The year recap"
- Activity events on profiles: `ActivityEvent.kind` is `'beat' | 'short' | 'passed'`, with mode, runs, target, place; `EVENTS_KEPT = 50`, `EVENT_DAYS = 30`; profile views counted per day (`VIEW_DAYS = 7`) — [src/server/player-store.ts](src/server/player-store.ts)
- Notifications are assembled in the browser from rooms + activity + Knockout news (`noticesOf`), filters All/Challenges/Results/Board, a `winback` key on board rows; nothing new is stored for them — [src/game/notices.ts](src/game/notices.ts); [CLAUDE.md] "Notifications"
- Cover board widget kinds: `best`, `top`, `recent` ("JUST NOW / TODAY … scored N"), `beaten`, `challenge` — [src/ui/Cover.ts](src/ui/Cover.ts); the `recent` line comes from a board row's `at` within 24 h — [src/Game.ts](src/Game.ts) (~line 4485)
- Choose a mode shows the boards' podium and a Leaderboards card (`modes-board`) — [CLAUDE.md] "UI v1"; [src/ui/ModeSelect.ts](src/ui/ModeSelect.ts)
- Profile payload: handle, name, avatar, bio, `lastAt`, and per mode career, `granted`, best + place, `bestRank`, Marathon solo — no titles/badges field today — [src/server/profile-endpoint.ts](src/server/profile-endpoint.ts) `ProfilePayload`. Existing "titles" are the career tiers per mode (Debutant, Emerging Player, Star, Hitman; Super10's own card art) — [CLAUDE.md] "Super10", "My Stats"
- Celebrations that could announce a win: New #1 (`tookTheTop`, `src/ui/TopSpot.ts`), Level Up (`src/ui/LevelUp.ts`), the rank hero on the end card (`heroView` in `src/game/rank-hero.ts`) — [CLAUDE.md] "New #1", "Level Up", "The rank hero"
- Privacy rule: anything naming other players sends handles, never ids (`handleOf`) — [CLAUDE.md] "A player id never leaves the store"; [src/game/handle.ts](src/game/handle.ts)
- Function limit: "the Hobby plan stops a deployment at twelve functions"; Knockout's endpoint was folded into `/api/challenge?knockout=1` because a thirteenth failed the preview — [CLAUDE.md] "The year recap", "Super Knockout, stage two". `api/` holds exactly 12 files today: board, career, challenge, dressing, feedback, innings, live, me, name, profile, restore, score — [api/](api/)
- Redis cost notes in code: reading a board is "two commands… not fifty"; counting an innings is "two commands plus one `ZADD` a board" — [src/server/board-store.ts](src/server/board-store.ts) `readBoard`; [api/innings.ts](api/innings.ts)
- Scripts that write must be opt-in (`--write`, default to dev keys) — [CLAUDE.md] "Scripts that write are opt-in"
- Production is the default branch `codex/cricket-batting-game`; previews have their own `preview:`-prefixed keys — [CLAUDE.md] "Production is the default branch"

### Inferences
- A weekly board can be built almost entirely from existing parts: `weekOf` + a `…:week:<monday>` sorted set with EXPIRE (as `ladderKey`/`WEEK_TTL_SECONDS`) written from `/api/innings` (or `/api/score`), read through an existing function (`/api/board?week=` or `/api/career`), and drawn with the Knockout board's week/all toggle. Each counted innings would cost about one or two more Redis commands (ZADD/ZINCRBY + EXPIRE).
- "Player of the Week ×N" has no home yet: it would need a small per-player record (e.g. a hash of wins by week) surfaced in `ProfilePayload` and drawn on PlayerSheet/My profile; the announcement could be a new `ActivityEvent` kind (feeding Notifications and the cover's `beaten`-style line) and a TopSpot-style celebration on first open after the week turns.
- Settlement ("who won last week") can be computed lazily on the first read after Monday 00:00 IST (as Knockout's standing reads a gone-by week as zeros), avoiding a cron, which Hobby plans limit.

### Gaps
- Upstash plan and its command/day budget are not in the repository, so headroom for extra commands per innings is unknown.
- `vercel.json` defines no `crons`, so nothing runs on a schedule today; whether the plan allows one that fits a Monday settlement was not checked.

## 9. How trustworthy is the export? (data-quality notes)

### Takeaway
Good for shares, trends and device-side exact counts; weak for absolute daily volumes and anything needing per-user linkage; it includes some of the owner's own testing.

### Cited Findings
- Format: aggregate JSONL tables (`hit_stats` hourly path×referrer; daily browser/system/location/size/language stats), 1,580 paths of which 1,345 are events; no per-hit rows, sessions or first-visit flags — [Export] (`info.json` export_version 1.0)
- De-duplicated counts (visitor-days per path), proven in [README] line ~700.
- Not counted by design: localhost, `?seed=`, `?debug=1`, `?perf=1`, Vercel preview/development builds, the Super10 Pages build — [src/game/analytics.ts](src/game/analytics.ts) `counting`
- Owner/test traffic that is counted: 324 page-view visitor-days on production links carrying test switches (e.g. `?cover=1`, `?ground=…`, `?recap=1`, `?knockout=1`), 120 `/` visitor-days referred from vercel.com (the Vercel dashboard), and 587 `practice-*` event visitor-days (practice is counted under its own prefix, so it does not swell mode figures) — [Export]
- Bots: odd user agents exist in the browser dictionary (crawler/dataset names), but the browser stats for `/` contain only Safari, Chrome and Firefox — [Export]
- Hour buckets are UTC hours; IST's half-hour offset means each "IST hour" figure spans HH:30–HH+1:30 — [Export]
- 10 Dec is a partial day (export created 07:58 UTC) — [Export] `info.json`
- Event families appeared at different dates (e.g. `week-active` 27 Oct, profiles 19 Oct, Notifications 1 Nov, Super10 29 Oct, Knockout 24 Nov, recap 2 Dec), so whole-period totals for later events cover shorter windows — [Export]
- Browsers that block GoatCounter, private windows and storage-off browsers are missing from device-side events — [README] "Daily and monthly players"; [src/Game.ts](src/Game.ts) (`if (!storable || !counting(location)) return;`)

### Inferences
- For sizing a weekly board use `week-active` / `week-batted-*` / `month-active` (exact per device) rather than daily `/` counts; for timing use the hour and weekday shares; for mode choice use the last four weeks' starts.

### Gaps
- Could not separate the owner's real play on production from other players' (no identifiers by design).
