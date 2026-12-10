# Weekly / seasonal leaderboards and leagues: designs, mechanics and numbers

Research notes for Hitman Cricket's planned weekly board and "Player of the Week". Collected 10 December 2026.

Method note: this session could only search the web. Fetching full pages was blocked by the session's network allowlist (blog.duolingo.com, lennysnewsletter.com and library.usc.edu.ph all failed to resolve). So most findings below come from search-result summaries of the cited pages, not full reads. Where a figure is reported second-hand, from a vendor, or from fan wikis or SEO guides, it is flagged as such.

## 1. Duolingo Leagues in depth

### Takeaway
Duolingo Leagues is a weekly XP race in a closed group of about 30 users matched on activity (and time zone), with 10 tiers from Bronze to Diamond, promotion at the top and demotion at the bottom, and a Diamond Tournament on top. The headline effect numbers (+17% learning time; 3x "highly engaged" learners) come from a former Duolingo executive. They are self-reported, Duolingo has not published them, and nobody has verified them independently. The criticism is consistent: XP farming (easy lessons picked over learning) and compulsive leaderboard-checking.

### Cited Findings
- **Format:** a weekly leaderboard of 30 users ranked by XP earned over 7 days. A group closes once it has 30 participants, and a new open group starts. — [Deconstructor of Fun, Duolingo mechanics: Leagues](https://duolingo.deconstructoroffun.com/mechanics/leagues); [Duolingo fandom wiki](https://duolingo.fandom.com/wiki/League) (fan wiki)
- **Matching (Duolingo's own words, via search summary):** each week you are matched with people "who have similar study habits to you and who are in a similar time zone." — [Duolingo blog: Leagues/Leaderboards](https://blog.duolingo.com/duolingo-leagues-leaderboards/)
- **Matching (other accounts):** Deconstructor of Fun says users are paired with others at a similar pace, so a light learner does not face heavy users. The fan wiki says groups form by when a user earned their first XP of the week. One guide notes that "parking" mid-pack can make next week's matchmaking easier, which is a sandbagging vector. — [Deconstructor of Fun](https://duolingo.deconstructoroffun.com/mechanics/leagues); [fandom wiki](https://duolingo.fandom.com/wiki/League); [myspanishtravels guide](https://myspanishtravels.com/duolingo-leagues/) (SEO guide)
- **Tiers:** today there are 10 leagues (Bronze, Silver, Gold, Sapphire, Ruby, Emerald, Amethyst, Pearl, Obsidian, Diamond). The first version had only 5. — [Duolingo blog](https://blog.duolingo.com/duolingo-leagues-leaderboards/); tier list from [duoplanet](https://duoplanet.com/duolingo-leagues-the-essential-guide-everything-you-need-to-know/) (fan site)
- **Entry:** you join leagues after some activity. Sources disagree on how much: one says 10 lessons, another says a single lesson. — [fandom wiki](https://duolingo.fandom.com/wiki/League); [lingoly.io](https://lingoly.io/duolingo-leagues-in-order/)
- **Promotion and demotion zones:** Duolingo does not publish the cut-offs, and third-party sources conflict:
  - one guide says the bottom 7 (ranks 24–30) go down in most leagues and the bottom 5 in Diamond;
  - another says the bottom 5 (26–30) go down everywhere;
  - a third says zones vary by group.
  - The "top 7 promote" figure I was asked about appears in no source I found.
  - Several guides say you can move up at most one tier a week.
  - Sources: [duolingoguides: demotion zone](https://duolingoguides.com/what-happens-if-you-are-in-the-demotion-zone-in-duolingo/); [duoplanet](https://duoplanet.com/duolingo-leagues-the-essential-guide-everything-you-need-to-know/); [myspanishtravels](https://myspanishtravels.com/duolingo-leagues/) (all fan or SEO sites)
- **Week boundary:** guides say the league week ends on Sunday in the user's own time zone. They disagree on whether it runs Sunday–Sunday or Monday–Sunday. One says it always ends on the hour. — [unanswered.io guide](https://unanswered.io/guide/duolingo-reset-times-streaks-leagues-diamond-tournament); [stealthoptional: leagues end time](https://stealthoptional.com/apps/duolingo-leagues-end-time/)
- **Diamond Tournament:** an exclusive multi-week competition for top Diamond players. Several guides say the top 10 of a Diamond league qualify when it runs. — [duoplanet](https://duoplanet.com/duolingo-leagues-the-essential-guide-everything-you-need-to-know/); [unanswered.io](https://unanswered.io/guide/duolingo-reset-times-streaks-leagues-diamond-tournament) (fan sites)
- **Paid rescue (unconfirmed):** one guide reports a "Demotion Repair" that keeps your league for gems, about 2,000 gems by user reports. — [duolingoguides](https://duolingoguides.com/what-happens-if-you-are-in-the-demotion-zone-in-duolingo/) (unverified)
- **Origin:** the leaderboard design was adapted from Zynga's FarmVille 2 leaderboards. Finishing in the top tier moves you up a league the next week. — [kmoo/software-talks notes on Lenny's "How Duolingo reignited user growth"](https://github.com/kmoo/software-talks/blob/main/docs/articles/how_duolingo_reignited_user_growth.md); [James Bickerton substack](https://jamesbickerton.substack.com/p/duolingo-leaderboards-and-why-your)
- **Reported effect (key number):** Jorge Mazal (former Duolingo CPO) says leaderboards raised total learning time by **17%** and **tripled** the number of "highly engaged learners" (1 hour a day, 5 days a week).
  - These are preliminary internal figures from around the 2018–19 launch, cited to Lenny's Newsletter, February 2023.
  - Duolingo does not publish them.
  - Sources: [Bickerton substack](https://jamesbickerton.substack.com/p/duolingo-leaderboards-and-why-your); [kmoo notes](https://github.com/kmoo/software-talks/blob/main/docs/articles/how_duolingo_reignited_user_growth.md); [offline.club](https://www.offline.club/blog/duolingos-journey-350x-user-growth)
- **Other circulating numbers, unsourced:**
  - "+25% lesson completion" is the title of the Deconstructor of Fun page; a separate analysis calls such session lifts unverified ([Deconstructor of Fun](https://duolingo.deconstructoroffun.com/mechanics/leagues); [kilowatto analysis](https://math.kilowatto.com/en/research/mc-16-duolingo-gamification/)).
  - "65% YoY increase in daily usage" and "34% higher completion" appear on marketing blogs with no source ([openloyalty](https://www.openloyalty.io/insider/leaderboard-gamification-tactics)). Treat all three as unreliable.
- **User-side evidence (academic):** a 2025 University of Oulu thesis surveyed Duolingo users.
  - Most found leagues somewhat motivating or felt neutral; about 30% found them not very or not at all motivating.
  - Some said that because more lessons meant a better rank, they finished more lessons.
  - Source: [Oulu thesis "Keeping the Streak Alive"](https://oulurepo.oulu.fi/bitstream/handle/10024/54117/nbnfioulu-202502121605.pdf?sequence=1&isAllowed=y)
- **Cheating and XP abuse:** Duolingo says it "rarely" sees cheating or XP abuse, monitors for irregular activity, and removes learners with illegitimate XP gains. — [Duolingo blog](https://blog.duolingo.com/duolingo-leagues-leaderboards/)
- **Criticism: XP farming.**
  - A long-streak blogger says they stopped learning French to farm XP, and argues Duolingo should pay more XP for harder lessons.
  - Another writer describes "feverishly checking the leaderboard after each game" and says the app "brought out some of my worst traits."
  - Sources: [Matt Mecham substack](https://mattmecham.substack.com/p/what-a-one-year-streak-in-duolingo-taught-me-about-community-gamification); [Do you lingo? substack](https://meilaendersmicrostack.substack.com/p/do-you-lingo)
- **Notifications:** guides report alerts such as "you are in the relegation zone" and "this week's league is ending soon," which users can turn off. — [duolingoguides](https://duolingoguides.com/what-happens-if-you-are-in-the-demotion-zone-in-duolingo/) (SEO guide; no official wording found)

### Inferences
- What carries Duolingo's design is the **closed group of about 30 people at a similar pace**, re-drawn every week. That gives almost every user a reachable rank and a visible "zone" to escape or keep. The tier ladder adds long-term progress on top of the weekly reset.
- XP is a cumulative effort currency. It rewards volume, so it invites farming. For a skill game like cricket, a pure "runs added up all week" currency would reward volume the same way, and would reward farming the easiest mode.

### Gaps
- No official Duolingo numbers on promotion and demotion zone sizes, the current Diamond Tournament format, or changes to XP boosts (Double XP and similar). Official help pages and the Lenny's article could not be fetched.
- No primary source found for Duolingo's investor-letter statements on leagues.

## 2. Game and product examples (catalogue)

### Takeaway
Three patterns recur:
- **Seasons with a soft reset and floors:** Clash Royale, Hearthstone, Apex Legends.
- **Small weekly groups:** Candy Crush's 9-player Weekly Contest; Fishdom, Clockmaker and other match-3 games with 10-player contests.
- **Bucketed weekly best-score boards:** Subway Surfers' Top Run, by country and player level.

Platform services (Google Play Games, Apple Game Center) build daily and weekly boards in, beside the all-time one.

### Cited Findings
- **Clash Royale (June 2025):**
  - At the end of a season, trophies in Seasonal Arenas are partly reset into a 10,000–12,000 range, depending on where the player finished.
  - Ranked Mode (formerly Path of Legends) unlocks at 15,000 trophies; from August the requirement becomes reaching Champion League in the previous season.
  - The 2022 rework gave every arena a **trophy floor**: once you reach an arena you cannot drop back.
  - In the seasonal system, once you enter Seasonal Arena 2 you cannot return to Arena 1 until the season resets, and Trophy Road progress is never reset.
  - Sources: [Supercell, June update 2025](https://supercell.com/en/games/clashroyale/blog/release-notes/june-update-2025/); [RoyaleAPI 2022 Q3 update](https://royaleapi.com/blog/2022-q3-update); [Clash Royale support](https://support.clashroyale.com/hc/en-us/articles/49484906823195)
- **Hearthstone ranked:**
  - Floors at every fifth rank (Bronze 5, Diamond 10, and so on); once reached, you cannot drop below until the monthly reset.
  - Every season resets everyone to Bronze 10.
  - Floors reached earn a star bonus for climbing next season (2020 formula: floors hit minus 1, minimum 1).
  - Sources: [Hearthstone wiki: Ranked play](https://hearthstone.wiki.gg/wiki/Ranked_play); [PC Gamer: new ranked system (2020)](https://www.pcgamer.com/new-hearthstone-ranking-system)
- **Apex Legends ranked:**
  - Resets twice a season.
  - At the split, Silver to Platinum restart at their own tier's IV with 250 RP of demotion protection; Bronze restarts at IV with 1,000 RP; Diamond drops to Platinum III or II; Master and Predator drop to Platinum I.
  - Season 31 (November 2026) reportedly brings three visible "Demotion Shields."
  - Sources are boosting and guide sites, so verify in-game: [senseos.gg](https://senseos.gg/guides/apex-legends/ranked-split-reset/); [lfcarry](https://lfcarry.com/guides/apex-legends-ranks)
- **Brawl Stars:** ranked progress is tracked through a Pro Pass with XP; seasonal ranked starts with an update. — [Supercell: Ranked is dead and ranked is back](https://supercell.com/en/games/brawlstars/blog/news/ranked-is-dead-and-ranked-is-back/); [patch notes ranked update](https://supercell.com/en/games/brawlstars/blog/release-notes/patch-notes-ranked-update)
- **Clash of Clans Legend League (attempt cap):**
  - A League Day is a 24-hour cycle with **8 attacks** per player; unused attacks are forfeited. This was the 2019 redesign.
  - A 2025–26 rework reportedly split it into Legend I/II/III. That comes from unofficial guides only.
  - Sources: [Supercell FAQ: Legend League redesign](https://supercell.com/en/games/clashofclans/blog/news/faq-legend-league-redesign/); [alviran guide](https://alviran.net/blog/clash-of-clans-legend-league-legend-1-2-3-trophies-reset-explained-guide/)
- **Candy Crush Saga Weekly Contest:**
  - Pass the most levels in a week against **8 other players**; it starts every Monday.
  - Since June 2024 you must finish in the top 3 to earn a medal, and you lose a medal otherwise.
  - The top three of a Weekly Race go into a "Champions Race."
  - In Soda, finishing first three weeks running wins a "Champion Streak" prize.
  - One forum user claims opponent selection is heavily managed by the game (unverified).
  - Sources: [Candy Crush help: Weekly Contest](https://candycrush.zendesk.com/hc/en-us/articles/360001379009--Weekly-Contest); [King community: Champions Race](https://community.king.com/en/candy-crush-saga/kb/articles/329-champions-race); [King community: Soda weekly contest](https://community.king.com/en/candy-crush-soda-saga/discussion/392070/weekly-contest); [King community thread](https://community.king.com/en/candy-crush-saga/discussion/588446/about-episode-race-or-weekly-contest)
- **Playrix and others (Fishdom, Clockmaker, Truck Star):** 10-player weekly contests. Fishdom's unlocks at level 47, and a player who reaches it Tuesday to Sunday joins the next Monday. — [Playrix Fishdom help](https://playrix.helpshift.com/hc/en/4-fishdom/faq/17365-weekly-contest); [Clockmaker help](https://clockmaker.zendesk.com/hc/en-us/articles/36619509700113-Weekly-Contest); [Century Games](https://centurygames.helpshift.com/hc/en/129-truck-star/faq/5943-weekly-contest)
- **Subway Surfers Top Run:**
  - A weekly leaderboard ranked by your **best single run**, against players in your **country and level range**.
  - Rewards are paid by rank each week, then the board resets.
  - The country is taken from the device's language, not location.
  - Users report implausibly huge top scores in each country, which looks like a cheating problem (anecdotal).
  - The older Weekly Hunt was a token-collection event, not a board, and was replaced by a Season Hunt.
  - Sources: [SYBO help: Top Run](https://sybo.helpshift.com/hc/en/9-subway-surfers-city/faq/295-top-run); [Subway Surfers wiki: Weekly Hunt](https://subwaysurf.fandom.com/wiki/Weekly_Hunt); [App Store reviews](https://apps.apple.com/ro/app/subway-surfers/id512939461)
- **Google Play Games Services:** every leaderboard automatically gets daily, weekly and all-time versions. Daily resets at midnight UTC-7; weekly at midnight Saturday into Sunday, UTC-7. Up to 70 leaderboards per game. — [Android Developers: Leaderboards](https://developer.android.com/games/pgs/leaderboards)
- **Apple Game Center:** "recurring leaderboards" (introduced at WWDC 2020) are short-lived boards that repeat on a schedule, from every 5 minutes to every 30 days. Their duration may not exceed their frequency, so occurrences never overlap. — [WWDC20 session 10619](https://developer.apple.com/videos/play/wwdc2020/10619/); [WWDC21 session 10067](https://developer.apple.com/videos/play/wwdc2021/10067/)
- **Strava Local Legend:**
  - The title goes to whoever completes a segment **most often in a rolling 90 days**; speed does not count.
  - The rolling window makes the title change hands much more often than the speed crown (KOM/QOM).
  - Everyone can earn it, but only subscribers see the full histogram.
  - Sources: [Strava support](https://support.strava.com/en-us/articles/15401751-local-legends); [DC Rainmaker (June 2020)](https://www.dcrainmaker.com/2020/06/strava-legends-feature.html); [BikeRadar](https://www.bikeradar.com/news/strava-local-legend)
- **Lichess Arena (scoring for timed tournaments):**
  - Win 2, draw 1, loss 0.
  - Two wins in a row start a "fire" streak in which a win is worth 4 and a draw 2.
  - Berserk halves your clock and adds 1 point to a win.
  - Only the first draw in a streak scores.
  - Sources: [Lichess forum: arena scoring](https://lichess.org/forum/general-chess-discussion/scoring-in-arena-tournament); [checkmatex explainer (2026)](https://checkmatex.app/blog/lichess-arena-vs-swiss-tournaments-explained-2026)
- **Cricket games:**
  - World Cricket Championship ranks players by stars earned per challenge on **weekly, monthly and all-time** boards (fan guide).
  - WCC3 has a "League of Champions" where a higher rank pays more.
  - Real Cricket runs reward events with event leaderboards, a 50-level pass, and third-party tournaments on Challengermode.
  - No official weekly prize structure was found.
  - Sources: [cricketbuddies WCC guide](https://www.cricketbuddies.com/node/443); [Sportskeeda: WCC3 leagues](https://sportskeeda.com/esports/news-wcc-3-announces-international-leagues-tournaments-new-beta-update); [Real Cricket App Store](https://apps.apple.com/in/app/real-cricket/id1577721431)

### Inferences
- Skill games (Clash Royale, Hearthstone, Apex) handle a "board that barely moves" with **seasons plus a soft reset plus floors**. Experts still end up near the top, but everyone climbs again, and floors protect the time a player has put in.
- Casual games (King, Playrix, SYBO) handle it with **small or bucketed weekly groups**, so being "the best in your group of 9 or 30" or "in your country and level" is achievable.
- Strava shows a third answer: a **frequency crown** beside the speed crown, so a regular can wear one even where a pro holds the fastest time.

### Gaps
- No primary sources found for Fortnite ranked, Pokémon GO weekly challenges, chess.com weekly tournaments, or Nike Run Club challenges (not searched in depth, to save time).
- No sourced data on how Real Cricket or Stick Cricket structure weekly events.

## 3. What gets ranked: best score, points added up, improvement, placements, or capped attempts

### Takeaway
Shipping products split three ways:
- **Effort, added up:** Duolingo XP, Candy Crush levels cleared, Strava effort counts.
- **Best single result:** Subway Surfers' Top Run, all-time high scores.
- **Placement points from matches:** Lichess Arena, Super Knockout's points.

Adding up rewards volume and invites grinding. Best single score rewards skill and invites retry-spam and cheating. Capped attempts (Clash of Clans: 8 a day) and streak bonuses (Lichess) are the main levers that keep both in bounds.

### Cited Findings
- Duolingo ranks by total XP for the week; critics say this pushes users towards easy XP over learning. — [Deconstructor of Fun](https://duolingo.deconstructoroffun.com/mechanics/leagues); [Mecham substack](https://mattmecham.substack.com/p/what-a-one-year-streak-in-duolingo-taught-me-about-community-gamification)
- Subway Surfers' Top Run ranks your **best score of the week**, within a country and level bucket. — [SYBO help](https://sybo.helpshift.com/hc/en/9-subway-surfers-city/faq/295-top-run)
- Candy Crush's Weekly Contest ranks levels passed in the week, in a group of 9. — [Candy Crush help](https://candycrush.zendesk.com/hc/en-us/articles/360001379009--Weekly-Contest)
- Clash of Clans Legend League caps attempts at 8 a day, and unused attempts are lost. — [Supercell FAQ](https://supercell.com/en/games/clashofclans/blog/news/faq-legend-league-redesign/)
- Lichess Arena gives match points, with a bonus for consecutive wins and an optional risk/reward bonus (berserk). — [Lichess forum](https://lichess.org/forum/general-chess-discussion/scoring-in-arena-tournament)
- Strava's Local Legend counts **frequency, not speed**. — [Strava support](https://support.strava.com/en-us/articles/15401751-local-legends)
- World Cricket Championship ranks on **stars earned per challenge**: a bounded points-per-attempt currency. — [cricketbuddies](https://www.cricketbuddies.com/node/443)

### Inferences (applied to Hitman Cricket; my reasoning, not sourced)
- **Best single innings this week, one global board per mode:** the simplest option, but the same experts who hold the all-time board will usually win it too. A Blast is capped at 180. Once several players reach the ceiling, ties pile up at the top and the weekly crown turns into a lottery between whoever got there first. This repeats the "barely moves" problem on a shorter clock.
- **Runs added up over the week:** rewards volume, and is very sensitive to grinding. The Test Marathon makes it worse, since one long innings can score far more than many Blasts. It would need normalising per mode, or a cap.
- **Sum of best N innings (for example the best 5 Blasts, or best 3 Super10s):** caps the gain from grinding while still rewarding coming back several times a week. That is a DAU lever without unbounded volume. It sits close to "best of N runs" in arcade tournaments and to Clash of Clans' attempt caps.
- **Points from placements per innings (like Super Knockout's points):** bounds any one innings, so one freak 180 cannot decide the week, and it reuses something players have already learned in Knockout.
- **Improvement over personal best:** helps newcomers and mid-tier players, but invites sandbagging (deliberately poor early weeks). It is also hard to explain on a public board.
- **Frequency crown (Strava-style), for example "most innings completed this week":** a separate DAU-driving award, but on its own it rewards grinding.
- Hitman Cricket already enforces only finished innings counting, practice switches being excluded, a minimum time between innings (`MIN_INNINGS_MS`) and a 240-a-day rate limit. Those suit a capped-attempt or best-N design better than an uncapped sum.

### Gaps
- No published A/B test was found comparing "best score" with "cumulative" weekly ranking on engagement.

## 4. One global board vs small groups, friends-only and regional boards

### Takeaway
Field evidence supports small groups of peers at similar levels: one's peers on a leaderboard change one's behaviour, the effect depends on group size, and being far below the group is demotivating. Industry practice agrees: Duolingo uses 30, Candy Crush 9, Playrix 10, and Subway Surfers buckets by country and level.

### Cited Findings
- **Leung (CHI 2019):** a pre-registered field experiment with about 1,000+ MovieLens users who were randomly shown different peer groups.
  - Contribution went *up* when peer scores were more spread out.
  - Lower average peer contribution motivated users to contribute more.
  - Effects depended on group size, with a suggested inverted-U between rank and motivation.
  - The thesis version says peer effects motivate those near the top and demotivate those far below the mean.
  - Sources: [ACM DL, Leung CHI 2019](https://dl.acm.org/doi/fullHtml/10.1145/3290605.3300397); [UMN thesis version](https://conservancy.umn.edu/server/api/core/bitstreams/f4f85e78-b169-4d1e-9b21-533113feae28/content)
- **Augsburg study of learners:** top, middle and bottom learners on a *relative* leaderboard (one showing the neighbours around you) showed equal intrinsic motivation. Relative boards may soften demotivation for low ranks. — [Augsburg "From top to bottom"](https://opus.bibliothek.uni-augsburg.de/opus4/files/109038/109038.pdf)
- **Tier-based leaderboards (2025 dissertation, workplace setting):** no significant motivation difference for people in the middle; the gains from tiers came from high and low positions. Not peer-reviewed. — [Bross 2025, WSU dissertation](https://rex.libraries.wsu.edu/view/pdfCoverPage?instCode=01ALLIANCE_WSU&filePid=13426047850001842&download=true)
- **Practitioner view (opinion):** smaller group leaderboards motivate more because the people just above and below feel reachable. — [Yu-kai Chou: why most leaderboards demotivate](https://yukaichou.com/gamification-study/why-most-leaderboards-fail-and-how-to-fix-yours-in-5-steps/)
- **Duolingo:** groups of 30 matched on study habits and time zone. — [Duolingo blog](https://blog.duolingo.com/duolingo-leagues-leaderboards/)
- **Subway Surfers:** buckets by country (from device language) and level range. — [SYBO help](https://sybo.helpshift.com/hc/en/9-subway-surfers-city/faq/295-top-run)

### Inferences
- For Hitman Cricket, a **group of about 30 sorted by activity or skill** (for example by last week's innings count, or by career tier from the existing Debutant / Emerging / Star / Hitman ladder) gives mid-tier players a reachable top 3.
- India is one market, so a regional split adds little. A friends board fits the existing Rivals feature better than a separate board.
- The catch: groups split "Player of the Week." If there is one crown per group, there are hundreds of winners a week and "2x Player of the Week" stops meaning much. If the single crown goes to the best on a global weekly board, mid-tier players have no realistic shot.
- A two-level design resolves this:
  - group places produce "League winner" or promotion badges;
  - one global weekly board per mode (or one overall) names a single Player of the Week.
- This is my reasoning, not a sourced pattern, though it mirrors Candy Crush's Weekly Race feeding its Champions Race and Duolingo's Diamond feeding its Tournament.

### Gaps
- The CHI 2019 full text could not be fetched, so its exact effect sizes and group sizes are missing.
- No published data was found on Duolingo's own A/B tests of group size.

## 5. Promotion and relegation, tiers, resets, soft resets and floors

### Takeaway
Leagues pair a weekly reset of the *score* with a lasting *tier* that moves up and down. Seasons in skill games use soft resets (squashing scores back towards the middle) and floors (you cannot fall below a level once reached). Floors and limits on movement (at most one tier a week) protect what players have put in and stop a crash in their sense of standing.

### Cited Findings
- Duolingo: the top of each group moves up a tier and the bottom moves down; reportedly at most one tier a week. Zone sizes are not published. — [myspanishtravels](https://myspanishtravels.com/duolingo-leagues/); [duolingoguides](https://duolingoguides.com/what-happens-if-you-are-in-the-demotion-zone-in-duolingo/) (fan or SEO sites)
- Clash Royale: arena trophy floors (2022), and a seasonal soft reset into 10,000–12,000 (2025). — [RoyaleAPI](https://royaleapi.com/blog/2022-q3-update); [Supercell June 2025](https://supercell.com/en/games/clashroyale/blog/release-notes/june-update-2025/)
- Hearthstone: floors every 5 ranks, a monthly full reset to Bronze 10, and a bonus from floors reached to speed the next climb. — [Hearthstone wiki](https://hearthstone.wiki.gg/wiki/Ranked_play); [PC Gamer 2020](https://www.pcgamer.com/new-hearthstone-ranking-system)
- Apex: a split soft reset that places players by their previous rank, with demotion protection (RP buffer, or "Demotion Shields" from Season 31). — [senseos.gg](https://senseos.gg/guides/apex-legends/ranked-split-reset/); [lfcarry](https://lfcarry.com/guides/apex-legends-ranks)
- Candy Crush: medals gained for a top-3 finish and **lost** otherwise (since June 2024). This is a light version of relegation pressure. — [Candy Crush help](https://candycrush.zendesk.com/hc/en-us/articles/360001379009--Weekly-Contest)

### Inferences
- Hitman Cricket's careers already have permanent tiers. A weekly league tier (for example Bronze to Diamond) would be a *second* ladder beside them and could confuse players. A lighter option is to sort weekly groups by the career tier that already exists and keep the weekly board free of tiers. Then "Player of the Week" is the one weekly honour, and promotion is not needed.
- If a league ladder is built anyway, use few tiers (4–5, as Duolingo's first version had), at most one tier of movement a week, and a floor at the bottom tier. Inactive players should drift down only after missing a week, not be punished for one bad week.

### Gaps
- No published data was found on how promotion or relegation in particular affects retention separately from the leaderboard itself.

## 6. Rewards for weekly winners in free games without money

### Takeaway
Free products pay in recognition and progress, not cash: medals and their streaks (Candy Crush), titles that are public and can be lost (Strava Local Legend, Duolingo's tier name), exclusive next stages (Duolingo's Diamond Tournament, Candy Crush's Champions Race), and in-game currency or cosmetics (Subway Surfers' weekly rank rewards). A sponsored platform event (Google Play Leagues) paid Play Points.

### Cited Findings
- Candy Crush: medals for a top-3 finish (and lost otherwise); a Champions Race for weekly top 3s; a Champion Streak prize for three weekly wins in a row (Soda). — [Candy Crush help](https://candycrush.zendesk.com/hc/en-us/articles/360001379009--Weekly-Contest); [King community](https://community.king.com/en/candy-crush-saga/kb/articles/329-champions-race); [King community Soda](https://community.king.com/en/candy-crush-soda-saga/discussion/392070/weekly-contest)
- Strava: the Local Legend title (a crown on the segment) changes hands often. Only subscribers see the full histogram, so the free title also sells the subscription. — [Strava support](https://support.strava.com/en-us/articles/15401751-local-legends); [DC Rainmaker](https://www.dcrainmaker.com/2020/06/strava-legends-feature.html)
- Subway Surfers Top Run: weekly rewards by rank. — [SYBO help](https://sybo.helpshift.com/hc/en/9-subway-surfers-city/faq/295-top-run)
- Google Play Games Leagues: sponsored competitions that pay Play Points for in-game performance; Subway Surfers' League was promoted to 156M unique players. — [Google Play case study](https://play.google.com/console/about/subway-surfers-leagues-casestudy/)
- Duolingo: the tier name itself is the status; Diamond gives access to the Tournament. — [Duolingo blog](https://blog.duolingo.com/duolingo-leagues-leaderboards/)

### Inferences
Hitman Cricket already has the parts for a strong non-cash reward:
- a count on the profile ("2x Player of the Week"), like Candy Crush's medals and streak;
- a mark on the face wherever it is painted (as `watchLive` paints the online dot);
- a spot on Choose a mode or the cover for the reigning winner;
- a shareable card (TierCard or KnockoutCard style);
- possibly an exclusive Dressing Room kit or bat, or a crown, held only while reigning.

A crown that can be **lost** (Strava) drives return visits more than one kept forever. A permanent count rewards history. Doing both covers both.

### Gaps
- No controlled evidence was found on which recognition reward (badge, title, spotlight, cosmetic) lifts engagement most.

## 7. Showing a weekly board beside the all-time board without confusing players

### Takeaway
Platforms treat weekly and all-time as **time-frame tabs on the same board** (Google Play Games builds daily, weekly and all-time automatically; Game Center's recurring boards sit beside classic ones). League products instead make the weekly board a *separate destination* with its own name (League, Weekly Contest, Top Run) and a countdown. No published UX research on confusion between the two was found.

### Cited Findings
- Google Play Games: every leaderboard has Daily, Weekly and All-time time frames built in. — [Android Developers](https://developer.android.com/games/pgs/leaderboards)
- Game Center: recurring leaderboards are a separate leaderboard type with their own schedule. — [WWDC20 10619](https://developer.apple.com/videos/play/wwdc2020/10619/)
- Branded weekly features with their own names: Duolingo "Leagues," Candy Crush "Weekly Contest" / "Weekly Race," Subway Surfers "Top Run." — [Duolingo blog](https://blog.duolingo.com/duolingo-leagues-leaderboards/); [Candy Crush help](https://candycrush.zendesk.com/hc/en-us/articles/360001379009--Weekly-Contest); [SYBO help](https://sybo.helpshift.com/hc/en/9-subway-surfers-city/faq/295-top-run)
- World Cricket Championship shows weekly, monthly and all-time boards on the same star currency. — [cricketbuddies](https://www.cricketbuddies.com/node/443)

### Inferences
- Plain "Weekly" and "All-time" tabs on one board are the most confusable option, because the rows look the same.
- A named weekly feature, with its own colour, a "Resets Monday · 2d 4h" countdown, and "this week" in the headline figure, separates them more clearly. Hitman Cricket already has the ladder pill and a picker (Top score / Batters / Runs), so "This week" could be one entry, with its own visual treatment and a countdown.
- Super Knockout's existing "Points this week · Resets Monday" copy is a precedent already in the game, so players have seen the pattern.

### Gaps
- No A/B or usability data was found on confusion between weekly and all-time boards.

## 8. Timing: weekly vs daily vs monthly, reset day and time, final-hours pushes, notifications

### Takeaway
Weekly is the dominant cadence for casual leagues (Duolingo, Candy Crush, Playrix, Subway Surfers). Daily is used as a sub-cap (Clash of Clans attacks). Monthly or seasonal cadences suit skill ladders (Hearthstone monthly; Clash Royale and Apex seasons and splits). Resets fall on a fixed weekday boundary in the user's own or the game's time zone. Products push notifications around rank threats and the end of the week.

### Cited Findings
- Duolingo: weekly, ending Sunday in the user's time zone (per guides). Notifications reportedly include "in the relegation zone" and "league ending soon." — [unanswered.io](https://unanswered.io/guide/duolingo-reset-times-streaks-leagues-diamond-tournament); [duolingoguides](https://duolingoguides.com/what-happens-if-you-are-in-the-demotion-zone-in-duolingo/)
- Candy Crush and Playrix: weekly, starting Monday. — [Candy Crush help](https://candycrush.zendesk.com/hc/en-us/articles/360001379009--Weekly-Contest); [Playrix](https://playrix.helpshift.com/hc/en/4-fishdom/faq/17365-weekly-contest)
- Google Play Games: weekly resets at midnight Saturday into Sunday, UTC-7, with a daily board too. — [Android Developers](https://developer.android.com/games/pgs/leaderboards)
- Hearthstone: monthly reset. — [Hearthstone wiki](https://hearthstone.wiki.gg/wiki/Ranked_play)
- Clash of Clans: a 24-hour League Day with 8 attacks. — [Supercell FAQ](https://supercell.com/en/games/clashofclans/blog/news/faq-legend-league-redesign/)
- Game Center: schedules from 5 minutes to 30 days. — [WWDC21 10067](https://developer.apple.com/videos/play/wwdc2021/10067/)

### Inferences
- For Hitman Cricket, a **Monday 00:00 IST** reset matches Super Knockout's weekly ladders (`weekOf`, Monday in India), so there is one weekly clock across the game.
- A Sunday evening end puts the final push on a weekend evening, likely peak time for an Indian mobile audience. A reset in the small hours of Monday also avoids crowning someone mid-session.
- End-of-week reminders ("2 hours left; you are 12 runs off #1 in your group") need a channel. This is a browser game without push, so they would have to be in-game banners or a Notifications row. Notifications on Choose a mode already exists.

### Gaps
- No published numbers were found on the size of final-hours surges for any product.
- No data was found on the best reset day or time.

## 9. Published numbers on engagement and retention lift, and on negative effects

### Takeaway
The trustworthy-ish numbers are few, and all self-reported or vendor-reported:
- Duolingo: +17% learning time and 3x highly engaged learners (from a former executive);
- Subway Surfers Leagues: +45% engagement, +3% new installs, 3.3x daily in-app spend (Google marketing).

The negative evidence is academic and consistent: players far below the group are demotivated, and the board pushes some users towards farming and compulsive checking.

### Cited Findings
- Duolingo: +17% total learning time; 3x users doing 1 hour a day, 5 days a week (Jorge Mazal; internal, self-reported). — [Bickerton substack](https://jamesbickerton.substack.com/p/duolingo-leaderboards-and-why-your); [kmoo notes](https://github.com/kmoo/software-talks/blob/main/docs/articles/how_duolingo_reignited_user_growth.md)
- **Google Play case study (vendor marketing):** adding Leagues gave Subway Surfers +45% engagement, +3% new installs and a 3.3x uplift in daily in-app spend. The integration needed little work: existing data such as coins and run time was routed into Play. — [Google Play: SYBO boosts engagement by 45%](https://play.google.com/console/about/subway-surfers-leagues-casestudy/); [Google Play Level Up](https://google.play/business/levelup/)
- Unsourced marketing claims: "65% YoY daily usage" and "34% higher completion" ([openloyalty](https://www.openloyalty.io/insider/leaderboard-gamification-tactics)). "+25% lesson completion" is a page title with no method shown ([Deconstructor of Fun](https://duolingo.deconstructoroffun.com/mechanics/leagues)). Do not use them.
- **Negative effects:**
  - Low scorers far below the mean are demotivated ([UMN thesis](https://conservancy.umn.edu/server/api/core/bitstreams/f4f85e78-b169-4d1e-9b21-533113feae28/content)).
  - An energy app study of 18 interviewees found low scorers demotivated and high scorers motivated ([ACM CHI 2019 summary](https://dl.acm.org/doi/fullHtml/10.1145/3290605.3300397)).
  - Health-behaviour research calls leaderboards "controversial" ([KIT publication](https://publikationen.bibliothek.kit.edu/1000169056/152385336)).
  - About 30% of surveyed Duolingo users found leagues not motivating ([Oulu thesis](https://oulurepo.oulu.fi/bitstream/handle/10024/54117/nbnfioulu-202502121605.pdf?sequence=1&isAllowed=y)).
  - Farming and compulsive checking ([Mecham](https://mattmecham.substack.com/p/what-a-one-year-streak-in-duolingo-taught-me-about-community-gamification); [Do you lingo?](https://meilaendersmicrostack.substack.com/p/do-you-lingo)).
- **Learning-context longitudinal quasi-experiment** on leaderboard effectiveness exists (found, not read). — [ResearchGate](https://www.researchgate.net/publication/386305695_A_longitudinal_quasi-experiment_of_leaderboard_effectiveness_on_learner_behaviors_and_course_performance)

### Inferences
- The Duolingo and Subway Surfers figures are the best available, but both are self-interested reports with no methods published. They show direction, not a reliable estimate of size for Hitman Cricket.
- Hitman Cricket's own GoatCounter and store tallies can measure the real effect. A/B testing a single global weekly board is hard because everyone sees it, so a before-and-after on DAU, innings per player per week and the share of players returning ≥3 days a week is the realistic check.

### Gaps
- No GDC talk or investor-letter figure on leagues was retrieved; the GDC Vault and Duolingo's investor relations site were not reached.
- No published figure on churn caused by relegation.

## 10. Anti-grind and anti-cheat for time-boxed boards

### Takeaway
Products bound effort with attempt caps (Clash of Clans: 8 attacks a day), best-of rules (Top Run counts the best single run, so volume does not add up), and matching on pace (Duolingo). They police cheating by monitoring irregular gains and removing offenders (Duolingo). A weekly crown seen by everyone makes cheating more tempting. Subway Surfers' country boards show impossible top scores, which shows what happens without server-side checks.

### Cited Findings
- Duolingo monitors for irregular activity and removes learners with illegitimate XP. — [Duolingo blog](https://blog.duolingo.com/duolingo-leagues-leaderboards/)
- Clash of Clans: 8 attacks per League Day, unused ones lost. — [Supercell FAQ](https://supercell.com/en/games/clashofclans/blog/news/faq-legend-league-redesign/)
- Subway Surfers Top Run: users report implausibly huge top scores in every country (anecdotal). — [App Store reviews](https://apps.apple.com/ro/app/subway-surfers/id512939461)
- Sandbagging: "parking" mid-group in Duolingo reportedly eases next week's matching. — [myspanishtravels](https://myspanishtravels.com/duolingo-leagues/) (SEO guide)
- Candy Crush groups may be managed by the game rather than random (user claim, unverified). — [King community](https://community.king.com/en/candy-crush-saga/discussion/588446/about-episode-race-or-weekly-contest)

### Inferences (Hitman Cricket specifics)
- The store already rejects impossible innings and enforces a minimum time between Blasts (`MIN_INNINGS_MS`), counts only finished innings, keeps practice switches off the boards, and rate-limits posts (`RATE_LIMIT` 240). A weekly board should take only innings that pass all of these, from named players only (as Super Knockout's ladders require a name held in the registry).
- **Alt accounts:** a crown attached to a name gives a reason to make fresh names. The 30-day rename rule and the one-day sibling hold already slow this down. Requiring a minimum account age, or a few career innings, before a player can be Player of the Week would close most of the rest.
- **Grinding:** "best N innings" or "best innings plus a minimum of K innings" caps what volume buys while still rewarding coming back.
- **Sandbagging:** if groups are matched on last week's activity, sorting on career tier (which only rises) instead removes the incentive to throw a week.
- **Newcomer help:** the easier first three innings (`EASE`) should not count toward the weekly crown, or should be excluded from it.
- **Ties:** at the Blast's 180 ceiling, ties need a rule — fewer balls, fewer wickets, then first to post — or the crown is decided by a tiebreak nobody understands.

### Gaps
- No published anti-cheat detail was found for Duolingo, King or SYBO beyond the statements above.
