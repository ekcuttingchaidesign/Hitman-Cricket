# Habit psychology and the evidence behind weekly competitive leaderboards

Scope: the behavioural-science layer for a weekly leaderboard ending in "Player of the Week" in Hitman Cricket (free mobile-web cricket game, India, mostly no push). Evidence grades used throughout:
- **STRONG**: meta-analysis or multiple replications.
- **MODERATE**: a well-designed peer-reviewed study or a few, not yet broadly replicated.
- **WEAK**: a single small study, vendor or company blog, pop book, practitioner opinion, or a secondary write-up I could not check against the primary source.

Research method note: searches only (about 20 queries). Several primary PDFs were not opened, so figures marked "via secondary" should be checked before they are quoted externally. lennysnewsletter.com could not be reached from this session (blocked by the network allowlist), so the Duolingo growth case study there was not read directly.

---

## 1. Habit models: what is evidenced and what is pop-science

### Takeaway
Habit formation is real but slow and variable: about two months on average, with a very wide spread. It is driven by repeating a behaviour in a stable context, and missing a single day does not reset it. The Hook model and Fogg's B=MAP are useful design vocabularies, but neither has been independently validated experimentally. Treat them as frameworks, not evidence.

### Cited Findings
- **Lally et al. 2010 (MODERATE; one study, self-reported automaticity).**
  - Design: 96 participants each repeated one chosen health behaviour daily for 84 days; 82 finished.
  - Result: time to reach 95% of peak automaticity averaged about 66 days, ranging from 18 to a *predicted* 254 days.
  - The upper bound is a model extrapolation, because some participants had not plateaued by day 84.
  - Sources: [UCL news](https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit); [BPS Research Digest](https://bps.org.uk/research-digest/how-form-habit); [Scientific American](https://www.scientificamerican.com/article/how-long-does-it-really-take-to-form-a-habit/)
- **Lally: missing one opportunity did not significantly impair habit formation**, but very inconsistent performers did not form habits — [BPS Research Digest](https://bps.org.uk/research-digest/how-form-habit); [James Clear summary](https://jamesclear.com/new-habit)
- **The "21 days to form a habit" figure is a myth.** It traces to plastic-surgery adjustment anecdotes, not to habit research — [UCL Behavioural Science & Health blog](https://blogs.ucl.ac.uk/bsh/2012/06/29/busting-the-21-days-habit-formation-myth/.)
- **Fogg Behavior Model (WEAK as evidence; strong as vocabulary).**
  - The model: behaviour = Motivation × Ability × Prompt converging at the same moment. It is presented as a design framework with conceptual support. [Stanford Behavior Design Lab](https://behaviordesign.stanford.edu/resources/fogg-behavior-model); [behaviormodel.org](https://behaviormodel.org/)
  - Fogg cites 1,900+ publications referencing the model, but citations measure uptake, not tested predictions. No rigorous experimental validation turned up in this search. [behaviormodel.org references](https://www.behaviormodel.org/references)
  - The Decision Lab notes it can be used for commercial exploitation. [The Decision Lab](https://thedecisionlab.com/reference-guide/psychology/fogg-behavior-model)
- **Hook model (Eyal: trigger → action → variable reward → investment) (WEAK as evidence).**
  - It is based on the author's own synthesis; this search found no independent controlled tests.
  - Practitioner critiques say that many big successes contradict it:
    - Google's rewards are consistent, not variable.
    - Mint and Twitter ask for investment before giving any reward.
  - Sources: [Big Think](https://bigthink.com/?p=54491); [The Behavioral Scientist](https://www.thebehavioralscientist.com/?p=2407); [Yu-kai Chou](https://yukaichou.com/gamification-analysis/hook-model-octalysis-habit-addiction/)
  - Fortune's coverage headline frames it as a way to "turn customers into addicts" — [Fortune](https://fortune.com/2017/01/11/nir-eyal-hook-model/)

### Inferences
- **A weekly board will not by itself create a daily habit inside one week.** Habit needs dozens of repetitions in a stable context. What a weekly board *can* do is supply a recurring external prompt and a goal that gets people to repeat play long enough for context-cued habit to form.
- **Missing a day should not wipe out a player's weekly standing.** Lally's "one miss doesn't matter" finding argues against mechanics that punish a single missed day hard. Prefer best-score or best-N-innings-of-the-week over "must play every day".
- **Use Hook and Fogg as checklists, not as evidence for a design choice:**
  - Hook: is there a prompt, is the action easy, is there some variability, is something saved?
  - Fogg: for a mobile-web game with no push, "Prompt" is the weakest link; see section 6.

### Gaps
- Cue-routine-reward ("habit loop", popularised by Duhigg): I did not retrieve a primary source. Its roots are in Wood & Neal's habit research and earlier work, but this pass does not verify them.
- No independent experimental test of the Hook model's variable-reward step in consumer apps was found.

---

## 2. Mechanisms that drive return visits

### Takeaway
The best-supported levers for a weekly board are these:
- **Fresh starts.** Week boundaries reliably boost aspirational behaviour.
- **Goal-gradient and illusory progress.** Effort rises near a goal, and a head start speeds completion.
- **Streaks, with caveats.** An intact streak motivates; a broken one demotivates, unless it can be repaired.

Near-miss effects are real but have a gambling-harm history. Several popular "biases" (Zeigarnik, scarcity) were not verified in this pass and are weaker than their reputation.

### Cited Findings
- **Fresh-start effect (MODERATE–STRONG; multiple field datasets, widely replicated conceptually).**
  - Dai, Milkman & Riis (2014, *Management Science*): aspirational behaviour rises after temporal landmarks — the start of a week, month or year, birthdays and holidays.
  - Three datasets showed it: Google searches for "diet", university gym visits from card-reader data, and commitment-contract sign-ups.
  - Sources: [Wharton PDF](https://faculty.wharton.upenn.edu/wp-content/uploads/2014/06/Dai_Fresh_Start_2014_Mgmt_Sci.pdf); [UCLA Anderson PDF](https://anderson-review.ucla.edu/wp-content/uploads/2021/03/Dai-Milkman-Riis_FreshStartEffect_2014_Mgmt_Sci.pdf)
- **Monday is the strongest weekly landmark.** People searched "diet", visited the gym and signed goal contracts more on Mondays than on nearly any other weekday — [APS summary](https://www.psychologicalscience.org/news/minds-business/why-monday-is-the-best-day-for-setting-new-goals.html); [Wharton Knowledge](https://knowledge.wharton.upenn.edu/article/need-fresh-start-heres-begin/)
- **Proposed mechanism:** landmarks create a discontinuity that makes people feel disconnected from their past imperfections — [Wharton PDF](https://faculty.wharton.upenn.edu/wp-content/uploads/2014/06/Dai_Fresh_Start_2014_Mgmt_Sci.pdf)
- **Unverified fresh-start details (via secondary only).** A gym-visit rise of about 7.5% after birthdays, and the exception for 21st birthdays, are reported only in secondary coverage — [Yu-kai Chou write-up](https://yukaichou.com/behavioral-analysis/fresh-start-effect-dai-milkman-riis-temporal-landmarks/)
- **Goal-gradient effect and illusory progress (MODERATE–STRONG; classic behaviourist effect, replicated in field data).**
  - Kivetz, Urminsky & Zheng (2006, *JMR*): café customers bought coffee more often as they neared a free one.
  - A 12-stamp card that started with 2 bonus stamps was completed faster than a 10-stamp card with none, even though both required 10 purchases. This is illusory progress, also called endowed progress.
  - After claiming a reward, customers "reset" to a slower purchase rate.
  - Sources: [Columbia Business School](https://business.columbia.edu/faculty/research/goal-gradient-hypothesis-resurrected-purchase-acceleration-illusionary-goal); [PDF](https://business.columbia.edu/sites/default/files-efs/pubfiles/1200/goalgradient.pdf); [Chicago Booth Review](https://www.chicagobooth.edu/review/going-goal)
- **Streaks (MODERATE; 7 studies in one JCR paper).**
  - Silverman & Barasch (2023, *Journal of Consumer Research*): highlighted intact streaks boost later engagement compared with highlighted broken streaks.
  - The damage is larger when people blame themselves for the break, and smaller when the streak can be repaired.
  - People will pay costs (e.g. watch an ad) to restore a broken streak.
  - The negative effect fades over time.
  - Barasch: "people will just drop off once their streaks are broken."
  - Sources: [UDel UDaily](https://udel.edu/udaily/2024/march/power-of-streaks-motivation-jackie-silverman); [CU Boulder](https://www.colorado.edu/business/faculty-research/2023/04/19/or-track-how-broken-streaks-affect-consumer-decisions); [Psychology Today](https://www.psychologytoday.com/us/blog/ulterior-motives/202306/how-broken-streaks-sap-motivation)
- **Near-miss effect (MODERATE; lab fMRI, extended in problem-gambler samples).**
  - Clark et al. (2009, *Neuron*): near-misses were rated *less* pleasant than full misses, yet they increased the desire to play, and they recruited striatal and insula reward circuitry.
  - The effect appeared only when the player had personal control over the gamble.
  - In a follow-up, gambling severity predicted a larger midbrain response to near-misses.
  - Clark argues near-miss responses are useful in skill learning and misapplied in chance games.
  - Sources: [PMC2658737](https://pmc.ncbi.nlm.nih.gov/articles/PMC2658737); [SfN news](https://www.sfn.org/publications/latest-news/2010/05/04/problem-gamblers-provoked-by-near-misses-to-gamble-more); [Neuropsychopharmacology 2016](https://www.nature.com/articles/npp201643)
- **Overjustification (STRONG but contested).**
  - Deci, Koestner & Ryan (1999): a meta-analysis of 128 experiments found that expected tangible rewards undermined free-choice intrinsic motivation.
    - Engagement-contingent: d = −0.40.
    - Completion-contingent: d = −0.36.
    - Performance-contingent: d = −0.28.
    - Sources: [PubMed 10589297](https://pubmed.ncbi.nlm.nih.gov/10589297/); [PDF](https://leeds-faculty.colorado.edu/dahe7472/deci%201999.pdf)
  - Cameron & Pierce (1994) reached the opposite conclusion; Deci et al. say that analysis was flawed. The debate is long-running. [2001 follow-up PDF](https://www.selfdeterminationtheory.org/SDT/documents/2001_DeciKoestnerRyan.pdf)
  - In the same 1999 meta-analysis, verbal rewards (positive feedback) tended to *enhance* intrinsic motivation — [PubMed 10589297](https://pubmed.ncbi.nlm.nih.gov/10589297/)

### Inferences
- **Reset the week on Monday, India time.** The game's Super Knockout ledger already turns the week over on Monday in India (`weekOf`, per the repo's CLAUDE.md), so a weekly board for the other modes should share that boundary. That gives one fresh-start moment and avoids two competing weekly clocks.
- **Fresh-start framing matters as much as the reset.** Tell players "New week, everyone starts at 0". Prior failure is disconnected and there is no stale all-time wall to climb.
- **Goal-gradient suggests showing distance to the next rank in concrete units.** For example, "12 runs to pass Riya for #7". The rank hero already does "N runs to surpass" for all-time boards; the same applies weekly.
  - Illusory progress suggests giving players something already earned at the start. One option is to seed a week with the player's first innings already counting. Avoid fake progress, though; it reads as manipulative.
- **Expect a post-reward slowdown.** The Player of the Week, and players who just reached a target rank, will likely slow down after winning (the reset effect). Give them a next goal, e.g. defend the title or a top-3 streak.
- **Weekly streaks (consecutive weeks finishing top N, or consecutive weeks played) carry broken-streak risk.** Design for repair: a "freeze", or counting best X of Y weeks. Never shame a broken streak in the UI.
- **Near-miss framing ("You were 3 runs from #1") is legitimate in a skill game, where the near miss is real information about skill.** Do not manufacture near misses or inflate them. Clark's findings are the line between feedback and exploitation.
- **Keep Player of the Week as recognition (status, a badge, a name on the cover) rather than a tangible prize tied to performance.** Verbal and status rewards carry less overjustification risk than expected tangible rewards. That matters if cash or vouchers are ever considered.

### Gaps
- **Loss aversion:** no primary source retrieved in this pass (Kahneman & Tversky 1979/1991). Note also that recent large replications and reviews (e.g. Gal & Rucker 2018) argue loss aversion is weaker or more context-dependent than commonly claimed. Not verified here.
- **Zeigarnik effect:** not researched. It is commonly cited in product design, but its replication record is mixed; check before relying on it.
- **Scarcity, time windows, deadline effects:** no primary source retrieved. The claim that activity surges near a period's end is plausible (e.g. Duolingo league-end behaviour), but I found no peer-reviewed effect size for leaderboard periods. Check the company's own data once a board ships.
- **Variable-reward schedules in apps:** Skinner's variable-ratio schedules are the classic basis, but I found no modern controlled study of variable rewards in consumer apps.
- **Social proof, reciprocity:** not researched in this pass.

---

## 3. Leaderboards: what the research says

### Takeaway
Leaderboards work mainly by acting as implicit difficult goals. Gamification's average effects are positive but small to moderate and highly context-dependent. The effect on an individual depends on rank:
- Comparison with nearby, attainable ranks motivates.
- Large absolute boards demotivate the middle and bottom.
- Larger comparison pools reduce competitive effort (the N-effect).

The design implication is strong and consistent: **small, relative, bracketed boards beat one huge global board.**

### Cited Findings
- **Hamari, Koivisto & Sarsa 2014 (HICSS) (review of 24 empirical studies).**
  - Gamification provides positive effects, but they "are greatly dependent on the context… as well as on the users".
  - Negative outcomes were linked to competition and to design features.
  - Sources: [Aalto Research portal](https://research.aalto.fi/fi/publications/does-gamification-work-a-literature-review-of-empirical-studies-o/); [PDF](https://www.lescahiersdelinnovation.com/wp-content/uploads/2019/06/2014-hamari_et_al-does_gamification_work.pdf)
- **Koivisto & Hamari 2019 (review of 819 studies).** Results still lean positive, but "the amount of mixed results is remarkable" — [Tampere review](https://webpages.tuni.fi/gamification/2019/06/24/the-rise-of-motivational-information-systems-a-review-of-gamification-research/); [PDF](https://trepo.tuni.fi/bitstream/10024/115953/2/the_rise_of_motivational_2019.pdf)
- **Sailer & Homner 2020 (*Educational Psychology Review*) (meta-analysis, STRONG for its domain of learning).**
  - Random-effects estimates:

    | Outcome | g | 95% CI | k studies | N |
    |---|---|---|---|---|
    | Cognitive | 0.49 | — | 19 | 1,686 |
    | Motivational | 0.36 | — | 16 | 2,246 |
    | Behavioural | 0.25 | ~0.04–0.46 | 9 | 951 |

  - Only the cognitive effect held in high-rigor studies; the motivational and behavioural effects were less stable.
  - Social interaction moderated behavioural effects. **Competition *combined with* collaboration was especially effective for behavioural outcomes.**
  - Sources: [Springer](https://link.springer.com/article/10.1007/s10648-019-09498-w); [Augsburg OA PDF](https://opus.bibliothek.uni-augsburg.de/opus4/files/109056/109056.pdf)
- **Landers, Bauer & Callan 2017 (*Computers in Human Behavior*) (MODERATE; lab, about 240 participants via secondary).**
  - Participants were assigned do-your-best, easy, difficult or impossible goals, with or without a leaderboard.
  - The leaderboard alone drove performance similar to *difficult and impossible* goals. This suggests people implicitly set goals near the top of the board.
  - Goal commitment moderated the effect, as it does in goal-setting theory.
  - Sources: [UMN Experts](https://experts.umn.edu/en/publications/gamification-of-task-performance-with-leaderboards-a-goal-setting/); [summary](https://universityxp.com/research/2021/1/25/gamification-of-task-performance-with-leaderboards-a-goal-setting-experiment)
- **Rank-dependent effects (MIXED; small educational studies).**
  - Nebel et al. 2016: low-ranked learners in an educational game reported more competitive effort and better retention. This was attributed to the discrepancy between their current and desired position. [Emerald, Bai et al. review context](https://www.emerald.com/insight/content/doi/10.1108/intr-12-2021-0897/full/html)
  - Bai et al. 2021: on an *absolute* leaderboard, middle- and bottom-ranked students reported increasing peer pressure over time. Top-third students were more intrinsically motivated, but that did not translate into higher engagement or performance.
    - The authors recommend relative leaderboards and limiting the public display of bottom ranks.
    - Sources: [HKU PDF](https://hub.hku.hk/bitstream/10722/368255/1/content.pdf); [Emerald](https://www.emerald.com/insight/content/doi/10.1108/intr-12-2021-0897/full/html)
  - Jia et al.: people prefer high ranks, but extroverted and agreeable people were not significantly demotivated at the bottom — [IUPUI PDF](https://scholarworks.iupui.edu/bitstream/1805/17645/1/Jia_2018_designing.pdf)
  - Citizen-science game with over 4,500 players: the results "question the use of leaderboards as general performance enhancers" — [arXiv 1707.03704](https://arxiv.org/abs/1707.03704v1)
- **N-effect (MODERATE–STRONG; several studies plus field data).**
  - Garcia & Tor 2009 (*Psychological Science*): as the number of competitors rises, individual competitiveness *falls*, even at constant odds of winning.
    - In the lab, students were more motivated facing 10 rivals than 10,000.
    - In the field, the number of SAT takers per venue predicted lower scores.
  - The effect is mediated by social comparison. It is strong in people high in social-comparison orientation and weak in those low in it.
  - Sources: [Garcia & Tor PDF](https://public.websites.umich.edu/~smgarcia/pubs/n-effect.pdf); [Haifa record](https://cris.haifa.ac.il/en/publications/the-n-effect-more-competitors-less-competition/); [phys.org](https://phys.org/news/2009-03-competitors-competition.html)
- **Big-fish-little-pond effect (STRONG in education; cross-national).**
  - Fang et al. 2018 meta-analysis (33 studies, 56 effect sizes, N = 1,276,838): mean β = −0.28. Being in a higher-achieving comparison group lowers self-concept at equal ability.
  - The effect is stronger among high-schoolers and in Asian samples.
  - Earlier, Marsh & Hau found β ≈ −0.20 across 26 countries.
  - Source: [PMC6124391](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6124391/)
- **Duolingo Leagues (WEAK–MODERATE; company and press claims, no published experiment).**
  - Duolingo first tested leaderboards in 2018. It reports that "a little competition worked for a lot of learners" and that leagues came from an experiment, but it does not publish lift numbers. [Duolingo blog: leagues](https://blog.duolingo.com/duolingo-leagues-leaderboards/); [Duolingo blog: experiments](https://blog.duolingo.com/improving-duolingo-one-experiment-at-a-time)
  - Co-founder Luis von Ahn says leaderboards "single-handedly" raised time spent by 20% — [TechCrunch](https://techcrunch.com/?p=2145036)
  - A widely circulated secondhand figure is +17% learning time and 3× "highly engaged learners" (1 hr/day, 5 days/week). I could not trace it to a primary source in this session; the LinkedIn summary is the only source reached. [LinkedIn summary](https://nl.linkedin.com/in/ervin-dobri)
  - Duolingo's own metric post notes that changes to competitive features like leaderboards grew total learning time *mostly among very active learners* — [Duolingo blog: time spent learning well](https://blog.duolingo.com/time-spent-learning-well)
  - Format (WEAK, third-party): weekly ~30-person cohorts ranked by XP, with promotion and demotion between tiers — [Deconstructor of Fun](https://duolingo.deconstructoroffun.com/mechanics/leagues)

### Inferences
- **The core risk is the one Hitman Cricket already has.** All-time boards are "difficult or impossible goals" for almost everyone, and a single global weekly board would recreate this within a few weeks once the top players settle in.
  - Landers and the N-effect both point to **small comparison groups**: brackets or divisions of roughly 20–50 players matched by recent skill or activity. Each bracket gets its own "#1 this week", plus one global Player of the Week for status.
- **Promotion and demotion tiers (the Duolingo format) put players near peers.** This addresses the big-fish-little-pond and bottom-rank demotivation problems.
  - Caveat: Duolingo's own data says the gains were concentrated in already-active users. A weekly board will most likely raise intensity among engaged players more than it rescues casual ones.
- **Show relative position, not absolute rank, to bottom and middle players:**
  - "You vs the 3 above and below you", or "#14 of 30 in your division".
  - Do not show "#18,402 of 20,000". Limit public display of the bottom (Bai et al.).
- **Rank-change feedback ("up 4 places") and next-rank distance are the most evidence-aligned UI elements.** The game already has the plumbing (`standing`, `was`, the rank hero's "N runs to surpass").
- **Sailer & Homner's competition-plus-collaboration finding suggests a team or social layer.** Examples are friend groups or city/state teams contributing to a shared weekly total. This may move behaviour more than pure individual ranking.
- **Effect sizes are modest.** Expect single-digit-to-low-double-digit percentage lifts in engagement among the engaged, not a transformation of DAU. Duolingo's ~20% time-spent claim is the optimistic end, from a company with a huge experimentation culture.

### Gaps
- No peer-reviewed study was found isolating *weekly-reset* leaderboards from persistent ones in games, or measuring retention (not just in-session effort).
- **Original social comparison theory (Festinger 1954)** was not retrieved. The "upward comparison to slightly better others motivates" claim draws on it and later work (e.g. Collins 1996) but is not verified here.
- **The "being close to the next rank" effect** is supported indirectly (goal-gradient, Landers). I found no study specifically measuring effort as a function of distance to the next leaderboard rank.
- No source found on leaderboard effects in Indian users specifically. Fang et al. found BFLPE stronger in Asian samples, which hints comparison effects may be stronger, not weaker, in this audience; this is speculative.

---

## 4. Weekly cadence: fresh starts, deadlines, reset relief or demotivation

### Takeaway
A weekly reset is well-founded in fresh-start research: Monday is the strongest weekly landmark. Resets also periodically rescue players who fell behind. The countervailing risks are:
- the post-reward slowdown;
- the possibility that losing accumulated standing feels like a loss for those near the top.

Neither risk has been measured for game leaderboards in the literature found.

### Cited Findings
- **Week starts (Mondays) are temporal landmarks that raise goal-pursuit behaviour** — [Dai, Milkman & Riis 2014](https://faculty.wharton.upenn.edu/wp-content/uploads/2014/06/Dai_Fresh_Start_2014_Mgmt_Sci.pdf); [APS](https://www.psychologicalscience.org/news/minds-business/why-monday-is-the-best-day-for-setting-new-goals.html)
- **Landmarks help people psychologically distance themselves from past failures.** This applies directly to a player who finished 40th last week — [Wharton PDF](https://faculty.wharton.upenn.edu/wp-content/uploads/2014/06/Dai_Fresh_Start_2014_Mgmt_Sci.pdf)
- **After a reward is earned, effort resets to a slower pace** (goal-gradient "reset") — [Columbia Business School](https://business.columbia.edu/faculty/research/goal-gradient-hypothesis-resurrected-purchase-acceleration-illusionary-goal)
- **Leaderboard-induced pressure for middle and bottom ranks grows over time within a fixed absolute period** — [Bai et al., HKU PDF](https://hub.hku.hk/bitstream/10722/368255/1/content.pdf). This implies periodic resets may relieve it.

### Inferences
- **Weekly is a sensible cadence.**
  - It is long enough for casual players (a few sessions a week) to post a meaningful score.
  - It is short enough to give 52 fresh starts a year.
  - It aligns with the existing Knockout week.
- **Expect within-week activity to be bimodal:** a Monday fresh-start bump and a Sunday deadline push.
  - Make the end visible ("2 days left").
  - Announce Player of the Week at a consistent time (e.g. Monday morning IST). The reveal then doubles as the new week's prompt.
- **Mitigate reset demotivation for top players with persistent status.**
  - Use a permanent "Player of the Week" badge count, a hall of fame, and consecutive-week top-3 runs.
  - The weekly reset then never erases identity, only the current race.
- **Consider "best single innings this week" rather than "sum of runs this week" for single-player modes.**
  - Sum rewards volume (grinding: a dark pattern risk, section 7) and is dominated by whoever plays most.
  - Best-score rewards skill and lets a casual player compete in two sessions.
  - Best-of-N, e.g. the sum of best 3, is a middle ground.

### Gaps
- No peer-reviewed effect size was found for end-of-period surges in leaderboards. Deadline effects exist in other domains (e.g. eBay sniping, Strava segments), but they were not verified in this pass.
- No study was found on whether weekly resets *reduce* long-term retention for top players. This needs instrumentation in-game.

---

## 5. Retention metrics: benchmarks and what moves them

### Takeaway
Mobile game retention is low and falling:
- Median: D1 ~23%, D7 ~4%, D28 under 1%.
- Top quartile: D1 ~27–30%, D7 ~6–7%.

DAU/MAU of 20% is "good" and 50%+ is world-class (social/messaging). Chen's observation is that a low-stickiness product rarely becomes high-stickiness through effort alone.

### Cited Findings
- **GameAnalytics Q1 2024 (10,000+ projects): median D1 22.91%, D7 4.2%, D28 0.85%** — [GameDev Reports summary](https://gamedevreports.substack.com/p/gameanalytics-benchmarks-in-mobile); [InvestGame](https://investgame.net/news/pdf/mobile-gaming-benchmarks-for-q1-2024/)
- **End-2024 / 2025 report:**
  - Top-25% D1 is 26.48–27.69%, down from 28–29% in 2023.
  - Median D7 is 3.42–3.94%, down from ~4–5% in 2023.
  - Sources: [2025 GameAnalytics Mobile Gaming Benchmarks PDF](https://investgame.net/wp-content/uploads/2025/02/2025-GameAnalytics-Mobile-Gaming-Benchmarks.pdf); [GameDev Reports 2025](https://gamedevreports.substack.com/p/gameanalytics-mobile-gaming-benchmarks)
- **2026 report on 2025 data:** top-25% D1 is "just above 30%"; median D7 is just under 4%; top-25% D7 is 6–7%. The definitions or samples may differ from the previous report — [GameDev Reports 2026](https://gamedevreports.substack.com/p/gameanalytics-mobile-and-pc-game)
- **Hyper-casual (older, 2019):** top genres reached D1 40%+ and D7 15%+; "anything less than 35% D1 is probably not worth investing in" — [PocketGamer.biz](https://www.pocketgamer.biz/five-key-takeaways-gameanalytics-h1-2019-mobile-benchmark-report/); [Game World Observer](https://gameworldobserver.com/2019/07/01/gameanalytics-benchmark-stats)
- **DAU/MAU benchmarks:**
  - Andrew Chen: ">20% good, 50%+ world class". He has never seen a 10% DAU/MAU product become 40% through sheer effort, and most categories don't index as high as social/messaging. [andrewchen.com](https://andrewchen.com/dau-mau-is-an-important-metric-but-heres-where-it-fails/amp/)
  - Sequoia (via Geckoboard): the typical range is 10–20%. [Geckoboard](https://www.geckoboard.com/resources/kpi-examples/dau-mau-ratio/)
  - a16z social-app tiers start at 25% as "OK". [a16z](https://a16z.com/do-you-have-lightning-in-a-bottle-how-to-benchmark-your-social-app/)

### Inferences
- **Benchmark against the GameAnalytics medians, not the hyper-casual 2019 figures.**
  - These are native-app figures. A mobile web game with no install has weaker re-entry: no icon on the home screen and no push. Its D7/D30 would plausibly be lower, but no web-game benchmark was found.
- **A weekly leaderboard targets D7 and weekly-active retention (WAU, and week-over-week return) more than D1.**
  - Track WAU/MAU and "returned in the following week" alongside DAU/MAU.
  - A weekly mechanic may move weekly stickiness without moving the daily figure much.
- **Use Chen's caution to set expectations.** A cricket batting game is not a messaging app. A realistic win is moving DAU/MAU a few points and lifting the share of players returning within 7 days, not reaching social-app stickiness.

### Gaps
- **No benchmark found for browser/HTML5/mobile-web game retention** (Poki, CrazyGames or similar platform data was not retrieved).
- No India-specific retention benchmark was retrieved. The 2024 GameAnalytics genre and region tables were paywalled or image-based.
- Adjust, AppsFlyer and Liftoff retention reports were not retrieved in this pass.

---

## 6. Re-engagement on mobile web without native push

### Takeaway
On iOS, Web Push works only after the user adds the site to the Home Screen as a web app (iOS 16.4+), so reach there will be small. On Android Chrome, Web Push works from the browser. Games have among the lowest push opt-in rates, and push click-through rates are around 2–3%. The prompt is therefore the weak link in B=MAP for this game. In-game hooks plus shareable artefacts — WhatsApp, the dominant channel in India — are likely to carry more weight than push. No rigorous evidence on WhatsApp-share re-engagement was found.

### Cited Findings
- **iOS Web Push (iOS/iPadOS 16.4) works only for Home Screen web apps.**
  - Permission must be requested from a user gesture.
  - The site needs a manifest, and on iOS 16.4–18 `display: standalone` or `fullscreen`.
  - From iOS 26, Home Screen sites open as web apps by default.
  - Sources: [WebKit](https://webkit.org/?p=13878); [OneSignal docs](https://documentation.onesignal.com/docs/en/web-push-for-ios); [OneSignal blog](https://onesignal.com/blog/ios-web-push-is-finally-coming/); [MoEngage](https://www.moengage.com/docs/developer-guide/web-sdk/web-push)
- **Forrester: iOS web push needs Apple-specific install-guidance flows, and web apps remain "second class"** — [Forrester](https://www.forrester.com/blogs/web-push-comes-to-ios-but-web-apps-are-still-second-class/)
- **Push opt-in for Games (native apps, OneSignal 2024): 27.8% on Android, 20.6% on iOS.** These are among the lowest of any category (Finance is ~49%) — [OneSignal 2024 benchmarks](https://onesignal.com/mobile-app-benchmarks-2024)
- **Push CTR across industries (Pushwoosh, Q4 2024–Q2 2025): 1.71% on iOS, 2.75% on Android** — [Pushwoosh](https://www.pushwoosh.com/blog/push-notification-benchmarks/)
- **Web push (Batch, Jul 2024–Jul 2025): 72.8% of web push traffic comes from mobile devices** — [Batch](https://batch.com/blog/case-studies/benchmark-notifications-push-crm-mobile)

### Inferences
- **Web Push is worth offering on Android Chrome, but only as an opt-in tied to a moment of value** ("Tell me if someone passes me this week", or "Tell me when Player of the Week is announced"), never on first load.
  - Expect low-double-digit opt-in at best, and ~2–3% clicks per send.
  - On iPhone, Web Push requires a Home Screen install, so treat it as a bonus for the few who install.
- **The weekly board itself is a prompt generator.** Its events are natural, honest reasons to return:
  - "You were passed"
  - "2 days left"
  - "New week starts"
  - "You're Player of the Week"
- **Players are not reachable outside the game except by share links.** The most powerful channel is a shareable artefact that carries the prompt to a third party via WhatsApp, e.g. "Beat my 87 this week — hitmancricket.in". The game already has share cards and the chase mechanic.
  - This is an inference from India's messaging habits plus reciprocity and social-proof logic, not from a measured study.
- **In-game "come back" hooks that need no permission:**
  - the cover and Choose-a-mode showing the live weekly standing;
  - the Notifications bell (already exists) carrying "you were passed this week";
  - Rank down / WIN IT BACK (already exists).
  - These act on the next visit only. The weekly cadence's job is to make that next visit happen sooner.

### Gaps
- No evidence found on WhatsApp share-link re-engagement rates or viral coefficients for web games in India.
- No data found on the iOS Home Screen web-app install rate among mobile-web users, or on Web Push opt-in for *web games* specifically.
- Email re-engagement was not researched. It is likely irrelevant here, since the game collects no emails.

---

## 7. Ethical risks, backfire and guardrails

### Takeaway
Gamification's own reviews tie negative outcomes to competition. Documented risks include:
- anxiety and compulsive use from streaks and leagues, with evidence mostly qualitative or anecdotal;
- "gamification misuse", where the metric displaces the goal;
- dark game-design patterns: playing by appointment, grinding, social pyramid schemes;
- demotivation of the bottom ranks.

A weekly board for a skill game is low-risk if it rewards skill over grinding and keeps status recognition-based. It also needs an opt-out of public ranking, and it must not punish missed days harshly.

### Cited Findings
- **Zagal, Björk & Lewis (2013): "dark game design patterns".**
  - Seven types in three categories:
    - Temporal, e.g. Grinding and Playing by Appointment (requiring daily play).
    - Monetary, e.g. Pay-to-Skip.
    - Social-capital, e.g. Social Pyramid Schemes.
  - A 2024 study added a psychological category.
  - Sources: [Chalmers record](https://research.chalmers.se/en/publication/177148); [Deceptive.design summary](https://deceptive.design/articles/dark-patterns-in-the-design-of-games); [arXiv 2412.05039](https://arxiv.org/html/2412.05039v1)
- **Hamari et al. 2014: negative outcomes in the reviewed studies were linked to competition and design features** — [PDF](https://www.lescahiersdelinnovation.com/wp-content/uploads/2019/06/2014-hamari_et_al-does_gamification_work.pdf)
- **Negative effects of gamification in education software** have been systematically mapped (e.g. loss of performance, undesired behaviour, indifference, declining effects) — [arXiv 2305.08346](https://arxiv.org/pdf/2305.08346)
- **Duolingo "gamification misuse" (qualitative; forum data plus 15 interviews).** Users became fixated on XP, leagues and streaks and were distracted from learning, e.g. farming easy lessons for XP — [arXiv 2203.16175](https://ar5iv.labs.arxiv.org/html/2203.16175)
- **Streak and league anxiety (WEAK; journalism and parent guides).**
  - Reports of "a bit of anxiety when you haven't completed it for the day". [The Independent via AOL](https://www.aol.com/m-duolingo-addict-language-app-063000890.html)
  - Parent guides recommend making profiles private to opt out of Leagues. [Screenwise](https://screenwiseapp.com/guides/managing-duolingo-streaks-when-gamification-becomes-stressful)
  - A McGill thesis lists anxiety among the factors in app attrition (a survey of 79 learners). [McGill](https://escholarship.mcgill.ca/downloads/k643b581s)
- **Bai et al.: middle and bottom ranks feel increasing peer pressure on absolute boards; limit public bottom ranks** — [HKU PDF](https://hub.hku.hk/bitstream/10722/368255/1/content.pdf)
- **Near-miss responses are amplified in problem gamblers.** Near-miss mechanics are a recognised harm vector in chance-based play — [SfN](https://www.sfn.org/publications/latest-news/2010/05/04/problem-gamblers-provoked-by-near-misses-to-gamble-more)

### Inferences (guardrails for the design team)
- **Reward skill, not volume.** A "runs this week (sum)" board rewards grinding, a named dark pattern, and lets whoever plays most win Player of the Week. Prefer best innings, or best-N, per mode.
- **No "must play daily" requirement.** That is Playing by Appointment, and Lally shows single misses don't matter for habit. Weekly participation with any 1–3 sessions should be competitive.
- **Use relative and bracketed boards, and soften the bottom:**
  - show nearby rivals and next-rank distance;
  - hide or de-emphasise "last of 2,000";
  - let players opt out of public weekly ranking while still seeing their own standing.
- **Cheating incentive rises with stakes and with a fresh weekly #1 up for grabs.**
  - The store already re-judges plausibility (`MIN_INNINGS_MS`, career-count rules, practice switches off boards, server-side checks). A weekly title needs the same or stronger checks, plus a review before Player of the Week is announced. A fraudulent public winner would undermine trust in the whole board.
  - This is an inference from incentive logic; no source was retrieved.
- **Avoid tangible prizes (cash, vouchers) unless legal, anti-cheat and overjustification issues have been considered.** In India, skill-gaming with stakes carries a regulatory dimension; not researched here. Status and recognition prizes are lower risk.
- **Announce results without shaming.** Tell a player "You finished 14th — your best week yet" rather than "You lost 6 places". A broken streak should offer repair rather than a red X.
- **No artificial near misses, fake scarcity or invented "someone just passed you" events.** The game's existing rule that a player-facing claim must be true ("Nothing on a poster is made up") is the right standard here.
- **Watch for compulsive-play signals:** very long sessions near the weekly deadline, or late-night play spikes on Sunday. Consider quiet hours for any Web Push.

### Gaps
- No peer-reviewed prevalence data on leaderboard-induced anxiety or burnout in games was found; the evidence is qualitative or anecdotal.
- The Center for Humane Technology's guidance and Mathur et al.'s web dark-pattern taxonomy were not retrieved in this pass.
- The legal and regulatory status of prize-bearing skill-game leaderboards in India was not researched.
