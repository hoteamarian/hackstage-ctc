# The current crowd simulator of NIBIRU Fan Pass: code audit and measured experiments

Method. Code read on branch `marian` (HEAD `10b2272`). Every number below was measured by me unless marked **[estimate]**. Runs: Node 22.20.0, vitest 5.1.2 started from a scratch config whose root is the repository (`resolve.alias "@" → src`), plus standalone single-file bundles built with the repository's own rolldown 1.4.0 and run with plain `node` (closer to a production bundle). Scripts and raw outputs: `C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/` (written `simexp/` below; raw JSON in `simexp/out/`; the scratch folder can be cleared by the OS). An instrumented copy of the engine (`simexp/instr/engine.ts`, the same code plus counters for full-zone rejections, balks, real waits of payers, idle tills, queue joins, pont moves) was checked to give a `truth()` at 23:10 identical to the real engine. "Visitors" = simulated persons × WEIGHT. Default seed 2026 unless stated. The repository was not modified: `git status --short` was identical before and after all runs.

## 1. How each mechanism works today, with every hard-coded figure and where the docs say it came from

### Takeaway
The simulator is a deterministic zone-and-queue agent model: 2,000 agents × 10 visitors, 5-second steps, constant 1.2 m/s walking on an alley graph, choice by attraction ÷ (1 + distance/scale), hard capacity rejection at zone edges, one pooled FIFO per zone with fixed 40-second payments and balking only. Almost every behavioural figure is a hand-set assumption tuned to make the scenario test pass ("Reglăm parametrii până trece testul"); the docs give reasoning for some (till sizing, why 23:10) but no external data source for any of them, and say capacities and the map scale are estimates.

### Cited Findings
**Population, time, determinism**
- 2,000 simulated people × WEIGHT 10 ≈ 20,000 visitors; seed 2026; 5 s step (12 steps per festival minute); gates 20:00–21:45; demo starts 22:40 — [params.ts:7–20](../../src/sim/params.ts#L7)
- Each person has two mulberry32 states (own choices, reactions to messages) in typed arrays, seeded from the night's seed; a `side` and a `sys` generator draw app ownership, declaration errors and payment amounts — [engine.ts:186–219](../../src/sim/engine.ts#L186). The design rule is "only + − × ÷ and √", no `Math.exp/pow`/trig, so Node and every browser compute the same night and the page hydrates — [FAZA-1.md "Decizii"](../../docs/FAZA-1.md); [geometry.ts:1–4](../../src/sim/geometry.ts#L1); [walkways.ts:5–7](../../src/sim/walkways.ts#L5)
- The page computes the night at module load: the store is created with `organizerView()` → `getSim()` → `createSim(SEED).runUntil(22:40)`, on the server and again in the browser — [festival.ts:79](../../src/store/festival.ts#L79); [instance.ts:15–52](../../src/sim/instance.ts#L15). A second night "without" is created on the first intervention and stepped alongside, a row of `estimate(signals())` + `truth()` + `stats()` is recorded every minute — [instance.ts:144–148](../../src/sim/instance.ts#L144); [runner.ts:289–306](../../src/sim/runner.ts#L289). Speeds offered: 1×, 2×, 5× — [sim-controls.ts:7](../../src/store/sim-controls.ts#L7)

**Arrival and departure**
- Each person gets one of the 2 entrances at random and an entry step uniform over 20:00–21:45 — [engine.ts:276–286](../../src/sim/engine.ts#L276). On entry: gate scan counted, then 0–2 min at the entrance (AFTER_ENTRY_MIN) — [engine.ts:737–742](../../src/sim/engine.ts#L737); [params.ts:64](../../src/sim/params.ts#L64). No gate throughput limit, no capacity check at the entrance (`settle` → `place`, no `room` test).
- Nobody leaves: there is no exit state; "leaving through the gates comes in phase 7" — [estimate.ts:113](../../src/sim/estimate.ts#L113); the test "lets everyone in by 21:45 and keeps them on the map" — [engine.test.ts:27–39](../../test/engine.test.ts#L27). Measured: 20,000 inside from 21:45 to 23:40 — [simexp/base.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/base.exp.ts)

**Choice model**
- Leisure choice: weight = attraction ÷ (1 + distance ÷ 250 m) for each zone, plus a "stroll" option with fixed weight 2.5 that does not depend on distance; the zone that just turned the person away gets weight 0 — [engine.ts:375–377](../../src/sim/engine.ts#L375); [params.ts:52–61](../../src/sim/params.ts#L52). A stroll goes to a random point within 80 m of a uniformly random non-entrance zone, then a 2–6 min pause — [engine.ts:420–429](../../src/sim/engine.ts#L420)
- Attraction by kind: stage 0.2, experience 1, sponsor 0.4, food 0.3, bar 0, entrance 0; overrides: Promenada 2.2, Berăria 1.5, Parc 1.2, Muzeu 0.6, The Fool 0.6; by set: Kelvin Halo 10, Duo Periheliu 5, Velar Moss 4, Clubul Satelit 3, Lumen Aster 6, Trupa Apogeu 0.6 — [params.ts:91–117](../../src/sim/params.ts#L91). A set's attraction applies from 20 min before it starts (SET_LEAD_MIN) — [engine.ts:342–348](../../src/sim/engine.ts#L342)
- Dwell 3–8 min before deciding again; 25% of sponsor visitors buy — [params.ts:57, 89](../../src/sim/params.ts#L57). People do not know crowding elsewhere; they find out at the zone edge or the queue — [engine.ts:4–6](../../src/sim/engine.ts#L4)
- Provenance: params.ts comments give intent, not data; "Capacitățile sunt estimate de noi" — [DASHBOARD.md:39](../../docs/DASHBOARD.md); "Reglăm parametrii până trece testul" — [PLAN.md:188](../../docs/PLAN.md); the quest acceptance 12% is "o alegere prudentă, nu o măsurătoare" — [FAZA-3.md §10](../../docs/FAZA-3.md)

**Set holding and after-set behaviour**
- A set "holds" its crowd if its attraction ≥ 3 (SET_HOLDS_FROM), from 20 min before start until its end — [engine.ts:333–339](../../src/sim/engine.ts#L333); [params.ts:80–84](../../src/sim/params.ts#L80). Anyone who settles at a holding stage gets their next decision at set end + uniform 0–4 min (AFTER_SET_SPREAD_MIN) and is flagged `afterSet` — [engine.ts:391–398](../../src/sim/engine.ts#L391). A held person takes no decision for up to 80 min (21:40–23:00 for the headliner), so hunger keeps growing without any action.
- At the decision after a set: with probability 0.5 (AFTER_SET_HUNGRY) need jumps to 1; if a strong set on the same stage already holds and the person is not hungry they stay; hungry → food/drink; otherwise a new leisure choice in which the stage now weighs only its base 0.2 — [engine.ts:444–471](../../src/sim/engine.ts#L444) (line 449: the 50% rule). No front-row "stayers", no sub-areas inside a stage.
- Measured on the default seed: of the 12,000 at the Arena at 23:00, 44.5% already had need ≥ 1 before the set ended (42.3% of the crowd at 22:59), 71.1% walked off to eat/drink, 15.2% to another zone, 11.7% to stroll, 1.3% to buy at a sponsor, 0.7% stayed — [simexp/instr.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/instr.exp.ts). Targets of the 23:00 crowd: Food Corner 4,120 visitors, Berăria 2,760, bars 1,400, Orbit Cola 250, Promenada 540, strolls 1,410 (same source).
- The same 50% rule fires at 21:45 when the opening set (Duo Periheliu) ends although the headliner already holds the Arena: 51.6% of its 10,730 leave for food/drink, 48.4% stay — producing an earlier, undocumented peak: Food Corner 20 min and Berăria 26 min at 22:00, 1,470 lost sales by 22:00 and 2,800 by 22:40 (same source; [simexp/base.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/base.exp.ts)).

**Need (hunger/thirst)**
- need += 1/(120–240 min) every step, starting at 0–0.5 at the gate; ≥ 1 means "go eat or drink" — [engine.ts:285–286, 745](../../src/sim/engine.ts#L285); [params.ts:66–73](../../src/sim/params.ts#L66). Food vs drink: 50%, 65% food right after a set — [params.ts:126–128](../../src/sim/params.ts#L126); [engine.ts:380–388](../../src/sim/engine.ts#L380). Place preference: Food Corner 1.3, Berăria 1.2, Orbit Cola 0.4, others 1, ÷ (1 + distance/150 m) — [params.ts:119–125](../../src/sim/params.ts#L119). After paying need = U(0, 0.2); after balking need is capped at 0.85 — [engine.ts:548–551, 479](../../src/sim/engine.ts#L548)
- Till sizing provenance: "20.000 de vizitatori cumpără în medie o dată la 180 de minute: ~110 cumpărări pe minut" vs "96 de case × 1,5 = 144" — [FAZA-1.md:55–56](../../docs/FAZA-1.md); [params.ts:66–71](../../src/sim/params.ts#L66). Measured: because need starts low, the evening is not in steady state: 0.4–10.8 payments/min from 20:00 to 21:50, then 131–152/min at 22:00–22:20 (i.e. all tills saturated), 57–68/min at 22:50–23:00, 95–155/min after 23:10 — [simexp/base.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/base.exp.ts)

**Queues and service**
- One pooled FIFO per zone (`queue[z]`) and one service slot per till — [engine.ts:293–295](../../src/sim/engine.ts#L293). Tills: Food Corner 40, Berăria 16, each bar 10, sponsors 3/2/2 — [zones.ts:45–57](../../src/data/zones.ts#L45). A simulated person holds one till for SERVICE_STEPS = round(10/1.5 × 12) = 80 steps = 6.67 min and emits one payment every 8 steps (40 s) — [params.ts:25–28](../../src/sim/params.ts#L25); [engine.ts:530–563](../../src/sim/engine.ts#L530). Service is deterministic; at a saturated zone payments alternate exactly 57/63 per minute at Food Corner and 22/26 at Berăria — [simexp/pont.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/pont.exp.ts)
- Balking only: on arrival the wait is computed exactly (queue length × 6.67 min ÷ tills) and compared with a patience U(10, 35) min; more → leave, count WEIGHT lost sales and WEIGHT × price — [engine.ts:474–484](../../src/sim/engine.ts#L474); [params.ts:77–78](../../src/sim/params.ts#L77). No reneging (only a pont can pull someone out, [engine.ts:487–490](../../src/sim/engine.ts#L487)). Every attempt counts: measured 1.37 balk events per unique balker over the night (10,070 events, 7,340 distinct visitor-equivalents) and 1.23 in 23:00–23:40 — [simexp/followup.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/followup.exp.ts)
- Prices: bar 25, food 40, sponsor 15 lei, ×U(0.6, 1.4) — [params.ts:164](../../src/sim/params.ts#L164); [engine.ts:539](../../src/sim/engine.ts#L539). Berăria is `kind: "bar"`, so its lost food sales are valued at 25 lei.
- Queues can exceed a zone's capacity (people with a need go straight to `joinQueue`, no room test) — [engine.ts:499](../../src/sim/engine.ts#L499); [FAZA-1.md "Capacitatea"](../../docs/FAZA-1.md). A zone's head count includes its queue and payers — [engine.ts:40](../../src/sim/engine.ts#L40); measured Food Corner queue 1,840 visitors at 23:10 for a capacity of 1,200 (load shown capped at 100%) — [simexp/base.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/base.exp.ts)

**Walking and space**
- 6 m per step (1.2 m/s), no density effect, no alley capacity — [params.ts:22–23](../../src/sim/params.ts#L22); [engine.ts:509–528](../../src/sim/engine.ts#L509). Routes on Sebi's alley graph (194 nodes, 228 edges), straight below 80 m or when the detour exceeds 2× — [walkways.ts:15–16, 168–180](../../src/sim/walkways.ts#L15). The map scale (1,137 m wide) is "ESTIMAT" — [map.ts:50–54](../../src/data/map.ts#L50)
- Zone radius = min(60, max(8, 0.5 √capacity)) m — [geometry.ts:22–25](../../src/sim/geometry.ts#L22). Below the caps this gives the same density at capacity everywhere, ≈1.27 persons/m² (area 0.785 m² per person) **[my arithmetic]**; Arena 12,000 → r = 55 m.
- Measured distances (straight/along alleys): Arena → Food Corner 219/314 m (4.4 min), Arena → Berăria 357/412 m, Food Corner → Central Stage 123/150 m, Food Corner → Bar Central 41 m, Berăria → Bar Arena 38 m, Berăria → Bar Intrare 30 m — [simexp/dist.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/dist.exp.ts). (FAZA-1.md still says 230 m.)

**Capacity rejection**
- A leisure or quest arrival at a zone with present ≥ room (capacity ÷ WEIGHT) is turned away and chooses again, avoiding only that zone — [engine.ts:492–503, 579–583](../../src/sim/engine.ts#L492). Measured: 26,260 visitor-equivalent rejections over the night = 12.8% of all walk starts; 5,620 at the full Arena in 21:45–22:40 and 4,600 in 22:40–23:00; at 22:55, 32% of everyone walking is heading for the full Arena; after 23:00 Berăria rejects 4,480 leisure visitors because its queue fills the zone — [simexp/instr.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/instr.exp.ts); [simexp/followup.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/followup.exp.ts). Per visitor 20:00–23:40: 9.2 decisions, 10.2 walks, mean walk 286 m (same source).

**Signals and estimate**
- Signals: payments per full minute (15-minute ring), queue camera at Food Corner and bars read once a minute, app locations (each of a person's 10 visitors has the app with p = 0.4), team declarations (0/25/50/75/100%, 10% misjudged by one level, every 5–10 min), clue scans — [engine.ts:288–289, 704–731, 789–814](../../src/sim/engine.ts#L704); [params.ts:30–50](../../src/sim/params.ts#L30)
- Estimate: people inside = gate scans; zone crowd = app count ÷ measured app share; wait = camera queue ÷ payments/min over the last 2 min (Little), tills × 1.5 before the first payment — [estimate.ts:86–115](../../src/sim/estimate.ts#L86)

**Ponts, quests, acceptance**
- Once a minute each active launch reaches people who have the app, are inside, are not paying, not held by a set, not following another launch, and were not messaged in the last 30 min — [engine.ts:600–603, 669–697](../../src/sim/engine.ts#L600); [params.ts:136](../../src/sim/params.ts#L136). `messagedAt` is set for everyone reached before their reaction is evaluated, so an irrelevant message still spends the 30-min cooldown — [engine.ts:687](../../src/sim/engine.ts#L687)
- Pont area: in the zone, walking to it, or in open space within its radius + 60 m — [engine.ts:606–610](../../src/sim/engine.ts#L606). Quest area: 350 m around the target, leisure zones and open space, not queues — [engine.ts:613–617](../../src/sim/engine.ts#L613)
- Pace: per minute at most max(WEIGHT, ⌈0.2 × maxAccepted⌉) more acceptances — [engine.ts:677](../../src/sim/engine.ts#L677). Quotas from the planner: pont `min((gain/2) × tills × 1.5, (0.85 − load) × capacity)`; pont-timp ⌊queue/3⌋; quest (0.7 − load) × capacity — [planner.ts:131–132, 181, 226](../../src/quests/planner.ts#L131)
- Pont: taken only by someone who already wants a product the destination sells and whose gain (own place in queue, or the stated wait, − walk − stated wait there) ≥ 10 min, then with p = 0.7 × groupsReached, groupsReached = 1 − (1 − k/10)³ for k app users of the 10 — [engine.ts:592–598, 620–640](../../src/sim/engine.ts#L592); [params.ts:142–150](../../src/sim/params.ts#L142). Quest: 2% if hungry, else min(0.3, 0.12 × points/150 ÷ (1 + d/300 m)) × groupsReached; quest arrivals stay 15–30 min, 95% solve the clue — [engine.ts:653–665](../../src/sim/engine.ts#L653); [params.ts:151–161](../../src/sim/params.ts#L151)
- Planner/director: plans every 2 min, a pont needs a source wait ≥ 15 min and gain ≥ 10, destination load ≤ 85% and no fast-growing queue, max 3 active, 150,000 points/hour, quests only to a target < 30% load, stop at 70% — [rules.ts:3–47](../../src/quests/rules.ts#L3); [planner.ts:259–278, 291–305](../../src/quests/planner.ts#L259)

### Inferences
- The behavioural core (attractions, 50% after-set hunger, patience 10–35, 1.5 payments/min, quotas) is a tuned narrative, not a calibrated model; any realism change will move the numbers that tests and docs currently pin.
- The 80-minute "hold" with no decisions concentrates hunger: almost three quarters of a headliner crowd leave for food in 4 minutes. This, plus the uniform 0–4 min exit spread and no stayers, is what makes the 23:00 peak so sharp.
- Capacity rejection plus a dominant full attraction (Arena, pull 10) creates churn (a third of walkers heading to a full zone), which inflates "pe alei" counts and CPU cost.

### Gaps
- No document gives a data source for attractions, AFTER_SET_HUNGRY, patience, service rate, the 400-person bars or the 12,000 Arena; real-world values are outside this note.

## 2. Baseline numbers on the default seed (2,000 × 10 = 20,000 visitors)

### Takeaway
During the headliner the Arena sits at its 12,000 cap from 22:20 and Food Corner has no queue; after 23:00 the Arena empties to 10% in 5 minutes and 3% in 10, Food Corner reaches 31 min and Berăria 35 min at 23:10, half of all visitors are "on the alleys", and lost sales go from 2,980 (23:00) to 10,070 (23:40).

### Cited Findings
Seed 2026, 2,000 agents × 10, real engine, `truth()`/`stats()`/`positions()` at each minute — [simexp/base.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/base.exp.ts) (raw: `simexp/out/base_rows.json`):

| Time | Inside | Arena (load) | Central | Food Corner load / wait / queue | Berăria wait (load) | Bars 1–4 wait | On alleys (walking + strolling) | Queueing | Lost so far (lei) |
|---|---|---|---|---|---|---|---|---|---|
| 22:40 | 20,000 | 12,000 (100%) | 2% | 65% / 0 / 0 | 5 (59%) | 0/0/0/0 | 4,320 (3,510 + 810) | 330 | 2,800 (87,700) |
| 22:55 | 20,000 | 12,000 (100%) | 2% | 34% / 0 / 0 | 6 (65%) | 0/0/0/0 | 4,600 (3,680 + 920) | 350 | 2,930 (89,650) |
| 23:00 | 20,000 | 12,000 (100%) | 4% | 25% / 0 / 0 | 0 (49%) | 0/0/0/0 | 4,920 (4,080 + 840) | 190 | 2,980 (90,400) |
| 23:05 | 20,000 | 1,250 (10%) | 4% | 83% / 6 / 380 | 0 (47%) | 0/0/0/0 | 14,350 (13,110 + 1,240) | 560 | 3,020 (91,000) |
| 23:10 | 20,000 | 360 (3%) | 9% | 100% / 31 / 1,840 | 35 (100%) | 4/23/12/17 | 9,950 (7,640 + 2,310) | 3,820 | 7,110 (218,000) |
| 23:20 | 20,000 | 80 (1%) | 12% | 100% / 20 / 1,180 | 24 (100%) | 6/12/8/7 | 9,530 (6,660 + 2,870) | 2,550 | 7,980 (237,250) |
| 23:30 | 20,000 | 130 (1%) | 9% | 100% / 17 / 990 | 23 (100%) | 0/5/0/3 | 10,240 (7,200 + 3,040) | 1,930 | 8,640 (249,950) |
| 23:40 | 20,000 | 230 (2%) | 12% | 100% / 13 / 790 | 20 (97%) | 0/0/0/0 | 10,400 (7,820 + 2,580) | 1,580 | 10,070 (283,350) |

- Extra minutes: 23:02 Arena 6,790 (57%), 10,070 on alleys; 23:08 Food Corner 30 min (1,780 queued), Berăria 30 min; 23:15 Food Corner 25, Berăria 29; 23:25 Food Corner 15, Berăria 25 (same source).
- Arena share still there (vs 12,000 at 23:00), seeds 2026, 1–5: 23:02 51–57%, 23:05 8–10%, 23:10 3–4%, 23:20 1%, 23:30 1–2% — [simexp/out/base_arena.json](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/out/base_arena.json). Where the 23:00 crowd is at 23:10: walking 35–37%, Food Corner queue 15–16%, strolling 9–12%, Promenada 6–8%, Berăria queue 7%, paying at Food Corner 3% (same source).
- Waits actually experienced by payers (service start), seed 2026: Food Corner 23:05–23:20 mean 9.0, p90 12.4 min; 23:20–23:40 mean 22.9, p90 29.8, max 29.9; Berăria 23:20–23:40 mean 25.0, max 31.3; bars 23:20–23:40 mean 4.6–11.5 — [simexp/instr.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/instr.exp.ts). No payer waits more than ~31 min, because balking against an exact wait caps it at the 35-min maximum patience.
- Lost sales by zone over the night to 23:40: Berăria 4,140, Food Corner 3,600, sponsors 760/640/840, Bar Central 80, Bar Intrare 10 — [simexp/naive.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/naive.exp.ts) (DEFAULT row). Lost 23:00–23:40 = 7,090, matching FAZA-3's 6,630–7,120 — [FAZA-3.md §9](../../docs/FAZA-3.md)
- At 23:40, 22.1% of visitors inside still have need ≥ 1, of whom 29.6% are in a queue — [simexp/followup.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/followup.exp.ts)

### Inferences
- "Pe alei" mixes walkers and strollers; right after 23:00 it is 65% walkers (13,110 of 20,000 at 23:05), with everybody moving at free-flow speed.
- The emptying of a 12,000 arena in ~5 minutes (90% gone by 23:05) is the direct product of the 0–4 min uniform spread and 0.2 base attraction.

### Gaps
- Nothing in the repo states what share of a real headliner crowd stays, or how fast a real arena empties; that belongs to the external-evidence notes.

## 3. Performance at 2,000 / 5,000 / 10,000 / 20,000 agents, and what 100k costs

### Takeaway
Cost per agent is roughly constant when the world is scaled with the population, but grows sharply in the unscaled world because of rejection churn. On this laptop, 100k visitors as 10,000 × 10 in a ×5 world costs ~0.5 s (bundled Node) to reach 22:40 and ~0.4 s more to 23:40; the naive 10,000 agents in today's world costs ~1.3 s. `signals()` and `truth()` cost under 0.4 ms at every size. 10,000 × 10 is feasible; 20,000 × 5 doubles the cost.

### Cited Findings
Wall-clock ms for `createSim(2026, n).runUntil(22:40)` then `.runUntil(23:40)`; ranges over 3 repeats; first number = standalone rolldown bundle in plain Node 22 ([simexp/bundle/bench.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/bundle/bench.ts), `simexp/out/bundle.jsonl`), second = inside vitest ([simexp/perf.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/perf.exp.ts), [simexp/perfsrc.src.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/perfsrc.src.ts); vitest's module transform makes it ~1.5–2× slower):

| World | Agents × WEIGHT | Visitors | to 22:40 (bundle / vitest) | 22:40→23:40 (bundle / vitest) |
|---|---|---|---|---|
| today's zones | 2,000 × 10 | 20k | 104–128 / 163–244 | 84–94 / 135–208 |
| today's zones | 5,000 × 10 | 50k | 471–600 / 735–795 | 305–314 / 492–508 |
| today's zones (naive) | 10,000 × 10 | 100k | 1,286–1,292 / 2,026–2,097 | 719–738 / 1,165–1,191 |
| today's zones (naive) | 20,000 × 10 | 200k | 3,032–3,097 / 4,790–4,855 | 1,579–1,620 / 2,553–2,616 |
| capacities and tills ×5 | 10,000 × 10 | 100k | 510–553 / 1,087–1,243 | 410–427 / 894–1,013 |
| capacities and tills ×5 | 20,000 × 5 | 100k | 1,012–1,087 / 1,652–2,336 | 796–870 / 1,400–1,427 |
| capacities and tills ×5 | 5,000 × 20 | 100k | 256–292 / 398–426 | 205–211 / 328–341 |

- `signals()` 0.014–0.36 ms, `truth()` 0.002–0.14 ms, `estimate(signals())` ≤ 0.09 ms, `stats()` < 0.01 ms at every size from 2,000 to 20,000 agents (same sources).
- The director (template decisions every 2 min) adds little: 22:40→23:40 with the director 145–162 ms at 2,000 vs 135–146 without; 1,179–1,209 vs 1,165–1,191 at 10,000 naive (vitest) — [simexp/perf.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/perf.exp.ts)
- Why the naive world is superlinear: 2.43 million walk starts at 10,000 agents vs 0.205 million at 2,000 (11.9× for 5× agents), because full zones keep turning people away; in the ×5 world, 1.015 million (4.96×) — [simexp/naive.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/naive.exp.ts); [simexp/scaled.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/scaled.exp.ts)
- FAZA-1 still states the headless run to 22:40 takes "30–70 ms" — [FAZA-1.md "Decizii"](../../docs/FAZA-1.md); measured today: 104–128 ms bundled, 163–244 ms in vitest.

### Inferences
- **[estimate]** Per step at 10,000 × 10 in a ×5 world: ~0.6 ms bundled (≈420 ms / 720 steps). At 5× speed with the "without" night: ~120 steps/s ≈ 70 ms CPU per real second; a chapter jump 23:00→23:40 with two nights ≈ 0.6–0.8 s blocking. Page-load cost ~0.5 s on this laptop, on the server and again in the browser; a phone is probably several times slower (not measured).
- 10,000 agents × 10 is affordable; WEIGHT 5 (20,000 agents) doubles CPU; WEIGHT 20 halves it but biases results (section 5).

### Gaps
- Not measured in a real browser or on a phone; not measured with the heatmap drawing (it loops over all agents every 66 ms, [heat-layer.tsx:11, 47–53](../../src/components/map2d/heat-layer.tsx#L47)).

## 4. Naive scale-up: 10,000 agents × 10 = 100k with today's capacities and tills

### Takeaway
It breaks completely: every zone is full from 21:45, 74–82% of visitors are permanently on the alleys (60k walking), every queue sits at the patience ceiling (~30 min) all evening, lost sales rise 12× (to ~120k), Central Stage fills to 100% by spill-over without any quest, and the 23:00 peak disappears into a saturated plateau. 33 of the repo's sim tests fail.

### Cited Findings
Seeds 2026, 1, 2; instrumented engine — [simexp/naive.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/naive.exp.ts) (raw `simexp/out/naive.json`):
- 21:45: Arena 12,000 (100%), Central 100%, Food Corner 90–98% load; 73,890–73,970 on alleys (62,060–62,560 walking); 7,480–8,600 lost sales already.
- 22:55: Arena 100%; Food Corner 29–30 min; Berăria 30–32; bars 22–27 min each; Central 54–56% (spill-over); 73,040–73,190 on alleys.
- 23:10: Arena 3,810–4,180 (32–35% of 23:00; people who chose the Arena earlier keep arriving); Central 69–79%; Food Corner 30; Berăria 33–35; bars 30–35. 23:20: Central 97–100%.
- 23:40: lost 119,890–122,540 (3.03–3.12 M lei) vs 10,070 at 20k; paid 18,589–18,743 payments vs 13,520 at 20k (+37% only, tills saturated); 81,760–82,110 on alleys.
- Full-zone rejections 21:45–22:40: Arena 209,530–210,500 visitor-equivalents; 23:00–23:40: Promenada ~87,000, Berăria ~66,000, Parc ~52,000.
- Payers' real waits 23:05–23:20: Food Corner mean 25.3–26.5 min, bars 21.4–25.6 (vs 2.6–6.4 at 20k).
- Interventions: Central Stage 100% with and without (no quest is ever eligible, the target is > 30%); only "pont-timp" messages are launched (9 per night); lost sales cut 1.0–1.2% — [simexp/effect20.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/effect20.exp.ts)
- Repo tests (scenario, engine, accuracy, interventions, results, crowd, zones) with AGENTS mocked to 10,000: 33 failures in 4 files, e.g. Food Corner 28–30 min during the headliner (target ≤ 5), Central ≥ 0.2 before 23:30, Arena load 0.32 at 23:10 (target < 0.15), first intervention at 22:42–22:50 instead of 23:00, interventions not cutting give-ups — [simexp/vitest.repo100k.config.mjs](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/vitest.repo100k.config.mjs) with [simexp/setup100k.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/setup100k.ts)

### Inferences
- Capacities (26,700 places in non-entrance zones) and 96 food/drink tills are sized for ~20k; 100k requires scaling the world, not just AGENTS.

### Gaps
- None for this question.

## 5. Scaled world (capacities and tills × 5): is the model scale-free, and what does WEIGHT granularity do?

### Takeaway
With capacities and tills ×5 and 10,000 × 10 agents, the night is almost exactly the 20k night ×5: same arena emptying, same Food Corner curve (31 min at 23:10), same share on the alleys, per-capita lost sales 4–7% lower, same intervention effect. The model is essentially scale-free, so "100k" changes nothing in the dynamics unless the realism changes add density effects. Three things do not scale on their own: the points budget (tests fail), the 60 m zone-radius cap (Arena would be 5.3 persons/m²) and the heatmap normalisation. WEIGHT ≤ 10 is close to individual-level results; WEIGHT 20 under-counts lost sales by ~10%, WEIGHT 50 by ~40% and flattens the queues.

### Cited Findings
×5 world, 10,000 × 10, seeds 2026/1/2 (`vi.mock("@/data/zones")` multiplying every capacity and till by 5) — [simexp/scaled.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/scaled.exp.ts) (raw `simexp/out/scaled.json`), compared with section 2:
- Arena: 87% at 21:45, 66–67% at 22:00, 100% 22:20–23:00, 9% at 23:05, 3% at 23:10, 1% at 23:20 (20k: 89/67/100/10/3/1%).
- Food Corner wait 22:00 19 (20k: 20), 23:10 31 (31), 23:20 19–20 (20), 23:30 15 (17), 23:40 13–14 (13); Berăria 23:10 34 (35), 23:20 23–24 (24).
- On alleys: 23.2–23.8% of visitors at 22:55 (20k: 23%), 71–72% at 23:05 (72%), 49.7–50.0% at 23:10 (50%).
- Lost per 20k visitors: by 23:00 2,622–2,762 (20k: 2,980); 23:00–23:40 6,588–6,794 (20k seeds 2026/1/2: 7,090/7,010/6,980).
- After-23:00 decisions identical in shape: 71–73% food/drink, 15–16% leisure, 10–12% stroll.
- Interventions: Central Stage peak 13% → 27–28% (20k: 13–14% → 28–33%); lost sales 23:00–23:40 cut 2.2–3.4% (20k: 1.4–2.6%); quest acceptances 3,470–3,880 visitors (5 × the 680–810 at 20k) — [simexp/out/scaled_effect.json](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/out/scaled_effect.json)
- Points given 271,938–303,244 per night vs POINTS_PER_HOUR = 150,000 ([rules.ts:45](../../src/quests/rules.ts#L45)). Running the repo's 7 sim test files in this world: 86 pass, 12 fail — "stays within the hourly budget of points" on all 6 seeds and results.test "starts at the first intervention" (first launch 23:02 instead of 23:00) on all 6 seeds — [simexp/vitest.repo100k.config.mjs](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/vitest.repo100k.config.mjs). The planner filters variants whose expected points exceed the remaining budget — [planner.ts:274–276](../../src/quests/planner.ts#L274)
- Zone radius ×5: Arena stays at the 60 m cap → 60,000 in 11,310 m² ≈ 5.3 persons/m²; Central 20,000 → 1.77/m²; Food Corner radius 17 → 39 m, bars 10 → 22 m — [simexp/dist.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/dist.exp.ts); [geometry.ts:22–25](../../src/sim/geometry.ts#L22)
- Heatmap weight per agent = app ÷ (0.4 × WEIGHT) against a fixed MAX_DENSITY 16 — [heat-layer.tsx:14, 52–53](../../src/components/map2d/heat-layer.tsx#L52); 5× more agents means 5× the density for the same image.

WEIGHT granularity (`vi.doMock("@/sim/params")` with SERVICE_STEPS and PAY_EVERY_STEPS recomputed), seed 2026 — [simexp/weight.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/weight.exp.ts) (raw `simexp/out/weight20k.json`, `weight100k.json`):

| World | Agents × W | Food Corner wait 22:00/23:10/23:20/23:30 | Berăria same | Bars at 23:10 | Lost per 20k: to 23:00 / 23:00–23:40 |
|---|---|---|---|---|---|
| 20k | 20,000 × 1 | 19/29/20/13 | 27/33/26/20 | 13/20/18/18 | 3,043 / 7,138 |
| 20k | 10,000 × 2 | 19/29/19/13 | 27/33/25/20 | 11/20/18/19 | 3,040 / 7,116 |
| 20k | 4,000 × 5 | 18/29/21/14 | 28/34/26/20 | 10/21/16/17 | 2,975 / 6,960 |
| 20k | 2,000 × 10 (today) | 20/31/20/17 | 26/35/24/23 | 4/23/12/17 | 2,980 / 7,090 |
| 20k | 1,000 × 20 | 26/29/19/20 | 33/35/23/19 | 0/23/12/17 | 2,580 / 6,360 |
| 20k | 400 × 50 | 12/28/28/28 | 31/33/33/33 | 0/10/3/0 | 1,700 / 4,200 |
| 100k ×5 | 10,000 × 10 | 19/31/19/15 | 27/34/24/22 | 9/21/17/18 | 2,710 / 6,588 |
| 100k ×5 | 5,000 × 20 | 23/30/18/19 | 32/34/25/21 | 1/19/13/14 | 2,316 / 5,928 |
| 100k ×5 | 4,000 × 25 | 21/29/28/16 | 32/34/25/25 | 0/17/8/12 | 2,535 / 5,940 |
| 100k ×5 | 2,000 × 50 | 11/25/26/26 | 28/33/33/34 | 0/5/0/0 | 1,470 / 4,150 |

- Mechanism: one agent holds one till for W ÷ 1.5 minutes (6.7 min at W = 10, 33 min at W = 50) and makes one patience draw and one choice for all W visitors — [params.ts:25–28](../../src/sim/params.ts#L25); [engine.ts:474–484, 555–560](../../src/sim/engine.ts#L474). With W = 50 the intervention numbers also shift (lost-sales cut 1.4–4.3%, a single quest launched) — [simexp/out/weight100k.json](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/out/weight100k.json)

### Inferences
- Because the model has no density-dependent element, a uniformly scaled world reproduces the 20k results; making 100k "credible" requires the realism changes themselves (density, stayers, arrivals/departures, capacity plan), not the head count.
- In this model W = 10 is within ~1% of individual-level lost sales and within 2–4 min on queue waits (bars are lumpier at W = 10: Bar Arena 4 min vs 13 at W = 1). This holds for this model only: once density-dependent behaviour is added, the 1:10 super-individual question must be re-tested.
- The ×5 scaling is a uniform assumption for testing, not a capacity plan for a real 100k site.

### Gaps
- WEIGHT granularity measured on one seed per configuration; the ×5 world on 3 seeds.

## 6. De ce pontul abia scurtează coada

### Takeaway
The pont the owner quotes ("La Berăria NIBIRU nu e coadă, aici se așteaptă 24 min … 48 de puncte") is the default seed's first pont, Food Corner → Berăria at 23:06. In the model it moved nobody: almost everyone near Food Corner had already been messaged by the 23:00 quest and was blocked by the 30-minute cooldown, and Berăria went from 0 to 20 to 35 minutes within 4 minutes because the same Arena crowd was already walking there. Over 23:00–23:40, the ponts moved 50–120 visitors per night against a Food Corner queue of ~1,800. The tiny effect is mostly a model/policy artifact (shared cooldown spent by the quest, small quotas, messages to people who want something else). But there is also a real limit underneath: at the modelled capacities both food places are saturated at once, Food Corner's queue is 82–87% food-wanters, and the bars (drinks only) have about 480 payments of spare capacity in 40 minutes. When a pont does move people (an impulse of 500 out of the back of the queue at 23:12), the Food Corner wait drops by about 8 minutes and stays 3–7 minutes lower until 23:40, so the queue does not refill instantly.

### Cited Findings
All with the director running in template mode, the same path as `runDirected` / `scripts/effect.report.ts`, against the same night without interventions, seeds 2026, 1, 2 — [simexp/pontlib.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/pontlib.ts), [simexp/pont.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/pont.exp.ts) (full minute tables: `simexp/out/pont_diag.txt`, `pont_diag.json`).

**1. Minute by minute, default seed (true wait without/with, minutes)**

| Time | Food Corner | Berăria | Bar Arena | Bar Central | Bar Promenadă | Bar Intrare | FC queue without/with | FC payments/min |
|---|---|---|---|---|---|---|---|---|
| 23:05 | 6/6 | 0/0 | 0/0 | 0/0 | 0/0 | 0/0 | 380/350 | 35/35 |
| 23:06 | 20/20 | 0/0 | 0/0 | 3/3 | 0/0 | 0/0 | 1,190/1,170 | 63/63 |
| 23:07 | 27/27 | 20/20 | 0/0 | 11/10 | 0/0 | 1/1 | 1,610/1,590 | 57/57 |
| 23:08 | 30/29 | 30/29 | 0/0 | 16/15 | 5/4 | 9/9 | 1,780/1,760 | 63/63 |
| 23:10 | 31/30 | 35/35 | 4/4 | 23/23 | 12/11 | 17/17 | 1,840/1,820 | 63/63 |
| 23:15 | 25/24 | 29/29 | 9/9 | 17/17 | 9/9 | 11/11 | 1,480/1,460 | 57/57 |
| 23:20 | 20/19 | 24/24 | 6/5 | 12/12 | 8/7 | 7/7 | 1,180/1,160 | 63/63 |
| 23:25 | 15/14 | 25/25 | 2/1 | 8/8 | 6/5 | 7/6 | 880/860 | 57/57 |
| 23:30 | 17/17 | 23/22 | 0/0 | 5/5 | 0/0 | 3/1 | 990/1,000 | 63/63 |
| 23:35 | 14/14 | 23/22 | 0/0 | 1/2 | 0/0 | 0/0 | 840/860 | 57/57 |
| 23:40 | 13/14 | 20/20 | 0/0 | 0/0 | 0/2 | 0/0 | 790/830 | 63/63 |

- Food Corner and Berăria take exactly the same number of payments in every minute with and without interventions (FC 2,177 vs 2,177 over 23:00–23:40; Berăria 959 vs 959): their tills are saturated in both nights.
- Summary 23:00–23:40 (mean of the minute-by-minute true wait), seeds 2026/1/2: Food Corner 16.7→16.4, 15.9→16.2, 15.2→15.3; Berăria 21.3→21.0, 20.2→20.2, 20.2→19.9; Food Corner peak 31→30, 31→31, 30→30.
- When the FC → Berăria pont was sent (23:06), Berăria's true wait was 0 (seed 2026) and 1 (seed 1); over the next minutes: 0, 20, 29, 33, 35, 35, 35, 29, 29 … 24 (seed 2026) and 1, 22, 30, 33, 34, 32, 31, 28 … 23 (seed 1). The "no queue" was true for about one minute.

**2. Every launch (seed 2026; "sent" counts app users reached)**
- Quest Central Stage, 23:00–23:30: maxAccepted 2,617; sent 7,839; accepted 810; arrived 800.
- Pont Food Corner → Berăria, 23:06: stated 24 → 0 min; maxAccepted 216; sent 31, accepted 0; stopped at 23:08, "destinația a trecut de 85%". Source queue at launch 1,170.
- Pont-timp Bar Central, 23:14–23:24: maxAccepted 83; sent 0.
- Pont Berăria → Bar Arena, 23:18–23:33: stated 29 → 5; maxAccepted 85; sent 88–140 until 23:30, then 205/773/940 at 23:31–23:33; accepted 40, arrived 40. Source queue 690.
- Pont Food Corner → Bar Promenadă, 23:24–23:39: stated 18 → 4; maxAccepted 69; sent 0 until 23:30, then 165 → 1,638; accepted 70, arrived 40. Source queue 1,080.
- Seed 1: FC → Berăria 23:06 (maxAccepted 204, sent 33, accepted 0); Berăria → Bar Arena 23:24 (maxAccepted 114, accepted 120, arrived 120). Seed 2: FC → Bar Central 23:06 (maxAccepted 175, accepted 10), Berăria → Bar Arena 23:08 (213, accepted 10, stopped at 23:10 "coada la destinație crește"), Berăria → Bar Promenadă 23:20 (27, accepted 30).
- People moved by ponts per night: 110 (seed 2026, of whom 20 came out of a queue), 120 (seed 1, 0 from a queue), 50 (seed 2, 10 from a queue), against a Food Corner queue of 1,780–1,850 at 23:08–23:10 — [simexp/pont.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/pont.exp.ts)
- Reactions (message trace): of the simulated persons reached, the share who did not want a product the destination sells (or were not hungry) was 8 of 8 (FC → Berăria), 219 of 229 (Berăria → Bar Arena), 373 of 405 (FC → Bar Promenadă); gain < 10 min: 0, 4 (median 4.5 min), 23 (median 7.0); gain ≥ 10 but declined: 0, 2, 2; took: 0, 4, 7 (same source).
- Cooldown: at 23:10 and 23:20, 100% of Food Corner queuers with the app (1,820 visitors at 23:10, seed 2026) and 95–100% of Berăria's had been messaged by the 23:00 quest less than 30 min earlier, so no pont could reach them before ~23:30 — [simexp/cooldown.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/cooldown.exp.ts). Food Corner is 123 m from Central Stage, inside the quest's 350 m radius; the cooldown is shared by quests and ponts and set before the reaction — [engine.ts:601–603, 687](../../src/sim/engine.ts#L601)

**3. Relaxing one mechanism at a time** (means of seeds 2026/1/2, 23:00–23:40; "payers' wait" = mean wait of everyone who started paying at Food Corner, Berăria and the 4 bars; lost and paid at those 6 zones) — [simexp/relax.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/relax.exp.ts) (raw `simexp/out/relax.json`):

| Variant | FC mean wait without → with | Berăria | Bars | Payers' wait | Lost | Paid | Moved by ponts / pont-timp / quests |
|---|---|---|---|---|---|---|---|
| default | 15.9 → 16.0 | 20.6 → 20.4 | 5.7 → 5.5 | 11.6 → 11.4 | 5,340 → 5,203 | 5,056 → 5,064 | 93 / 0 / 757 |
| quota maxAccepted × 100 | 15.9 → 16.0 | 20.6 → 20.4 | 5.7 → 5.6 | 11.6 → 11.4 | 5,340 → 5,193 | 5,056 → 5,065 | 160 / 0 / 757 |
| SEND_PACE 1 | 15.9 → 16.0 | 20.6 → 20.4 | 5.7 → 5.5 | 11.6 → 11.4 | 5,340 → 5,200 | 5,056 → 5,067 | 97 / 0 / 757 |
| PONT_RADIUS_M 300 | 15.9 → 16.0 | 20.6 → 20.4 | 5.7 → 5.3 | 11.6 → 11.4 | 5,340 → 5,223 | 5,056 → 5,063 | 120 / 0 / 723 |
| MESSAGE_COOLDOWN_MIN 0 | 15.9 → 15.5 | 20.6 → 20.4 | 5.7 → 5.1 | 11.6 → 11.2 | 5,340 → 5,063 | 5,056 → 5,032 | 133 / 0 / 2,657 |
| no quests (cooldown not spent by the quest) | 15.9 → 14.4 | 20.6 → 20.5 | 5.7 → 5.8 | 11.6 → 10.8 | 5,340 → 5,187 | 5,056 → 5,097 | 217 / 453 / 0 |
| person's PONT_MIN_GAIN_MIN 3 | 15.9 → 15.9 | 20.6 → 20.3 | 5.7 → 5.5 | 11.6 → 11.4 | 5,340 → 5,200 | 5,056 → 5,067 | 93 / 0 / 757 |
| PONT_ACCEPT 1, group reach ≈ 1 | 15.9 → 15.9 | 20.6 → 20.4 | 5.7 → 5.3 | 11.6 → 11.3 | 5,340 → 5,153 | 5,056 → 5,066 | 107 / 0 / 1,027 |
| APP_SHARE 1 | 15.9 → 15.8 | 20.6 → 20.2 | 5.7 → 5.5 | 11.6 → 11.5 | 5,340 → 5,187 | 5,056 → 5,050 | 47 / 10 / 970 |
| PLAN_EVERY_MIN 1 | 15.9 → 16.0 | 20.6 → 20.4 | 5.7 → 5.5 | 11.6 → 11.4 | 5,340 → 5,200 | 5,056 → 5,060 | 80 / 0 / 760 |
| stop rules off (expiry only, no 85%/growing-queue filters, relaunch 0) | 15.9 → 15.9 | 20.6 → 20.4 | 5.7 → 5.6 | 11.6 → 11.4 | 5,340 → 5,197 | 5,056 → 5,072 | 137 / 17 / 1,047 |
| MAX_ACTIVE 10 | 15.9 → 16.0 | 20.6 → 20.4 | 5.7 → 5.4 | 11.6 → 11.4 | 5,340 → 5,213 | 5,056 → 5,052 | 40 / 0 / 757 |
| planner thresholds (source ≥ 5 min, gain ≥ 3, stop-gain 1) | 15.9 → 15.9 | 20.6 → 20.4 | 5.7 → 5.5 | 11.6 → 11.3 | 5,340 → 5,187 | 5,056 → 5,080 | 97 / 20 / 690 |
| WEIGHT 2 (10,000 agents) | 16.3 → 16.2 | 20.9 → 20.9 | 7.0 → 6.9 | 12.5 → 12.4 | 5,536 → 5,441 | 5,235 → 5,229 | 94 / 0 / 605 |
| cooldown 0 + quota × 100 + pace 1 | 15.9 → 12.0 | 20.6 → 20.8 | 5.7 → 4.9 | 11.6 → 9.9 | 5,340 → 5,397 | 5,056 → 4,921 | 1,840 / 0 / 2,657 |
| all of the above relaxed, quests on | 15.9 → 14.7 | 20.6 → 19.3 | 5.7 → 6.3 | 11.6 → 12.3 | 5,340 → 6,060 | 5,056 → 4,234 | 3,260 / 0 / 2,677 |
| all relaxed, no quests | 15.9 → 14.4 | 20.6 → 19.3 | 5.7 → 9.8 | 11.6 → 11.6 | 5,340 → 6,970 | 5,056 → 4,564 | 7,433 / 333 / 0 |

- Food Corner peak wait (without/with, 3 seeds): default 31/30, 31/31, 30/30; "cooldown 0 + quota × 100 + pace 1" 31/22, 31/24, 30/29 (same source).
- Detail of "cooldown 0 + quota × 100 + pace 1", seed 2026: the FC → Berăria pont at 23:06 is accepted by 2,120 visitors in 2 minutes (only 230 of them from the queue, the rest on their way to Food Corner) before stopping at 23:08; Food Corner mean wait 16.7 → 10.6, peak 31 → 22, Food Corner lost 2,300 → 680; but Berăria lost 2,820 → 4,670 (2,520 balk events by the movers at Berăria's exploding queue), Berăria peak unchanged at 35; payers' wait 11.5 → 8.9 min (−23%) while visitors served fell 5,410 → 5,180 (−4%) — [simexp/relaxdetail.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/relaxdetail.exp.ts)
- The zone capacity check does not apply to pont followers: they arrive with goal NEED and go straight to the queue — [engine.ts:499, 636](../../src/sim/engine.ts#L499). The destination limit is the planner's 85%-load rule, where load includes the queue; for a 400-person bar this caps a pont at roughly (0.85 − load) × 400 visitors — [planner.ts:122, 132, 299](../../src/quests/planner.ts#L122)

**4. Balking equilibrium**
- Peak arrivals at Food Corner: 620, 820, 420 queue joins per minute at 23:04–23:06 plus 650–760 balks per minute at 23:06–23:07, for a service rate of 60 per minute; afterwards 0–100 joins and 0–60 balks per minute — [simexp/pont.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/pont.exp.ts) (capacity table). During the surge the queue length is set by the patience distribution (10–35 min).
- Impulse test: removing 500 visitors from the back of Food Corner's queue at 23:12 (instrumented `kick`) lowers the wait from 25 to 16–17 min at once and it stays 3–7 min lower to 23:40 (seed 2026: 23:20 20 vs 12, 23:30 17 vs 10, 23:40 13 vs 10; seed 1 similar); Food Corner payments unchanged (1,680, saturated); Food Corner lost 23:12–23:40 360 → 50 (seed 2026), 130 → 40 (seed 1). Removing 1,000: wait 25 → 8 and the tills start to idle, payments −2% / −12% — [simexp/impulse.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/impulse.exp.ts)
- Default interventions: lost at the 6 zones 5,340 → 5,203 (−2.6%), paid 5,056 → 5,064, payers' wait 11.6 → 11.4 min; seed 2026 per zone: Food Corner 14.5 → 14.4, Berăria 15.6 → 15.6, visitors served 5,410 → 5,450 — [simexp/pont.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/pont.exp.ts)

**5. Is food capacity simply exceeded?**
- 23:00–23:40, seed 2026, no interventions: Food Corner 3,190 joined + 2,300 balked vs a capacity of 2,400 payments (40 tills × 1.5 × 40 min), tills idle 9% (all of it before 23:04); Berăria 1,450 + 2,820 vs 960, idle 3%; bars joined 440/600/450/560 vs 600 each, idle 29%/9%/28%/14% ≈ 480 payments of spare bar capacity in 40 min, drinks only — [simexp/out/capacity_peak.json](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/out/capacity_peak.json)
- Food Corner's queue is 82–87% food-wanters: 1,550 food / 230 drink of 1,780 at 23:08 (seed 2026), 1,490 / 320 of 1,810 (seed 1); 130–150 of the drinkers are in the back half; Berăria 150–170 drinkers of 710–840 — [simexp/qcomp.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/qcomp.exp.ts). The only other food seller is Berăria; bars sell drinks — [zones.ts:45–57](../../src/data/zones.ts#L45)

**6. What the Rezultate page reports**
- Four figures from the first intervention to the last row: zone-minutes over 85% load (all non-entrance zones summed), "Timp total la coadă" = sum over minutes of everyone queued in all zones ÷ 60, "Renunțări la coadă" = balk events, Central Stage peak — [metrics.ts:69–109](../../src/night/metrics.ts#L69); [comparison.tsx:76–79](../../src/components/organizer/comparison.tsx#L76). There is no wait-time figure; load includes the queue and is capped at 100% — [history.ts:32–41](../../src/night/history.ts#L32); [engine.ts:779–783](../../src/sim/engine.ts#L779)
- Default seed, same loop as results.test: red zone-minutes 252 → 236, queue hours 1,422 → 1,403 (−1.3%), give-ups 7,090 → 6,950, Central peak 13.5% → 33%; Food Corner red minutes 35 → 35. In the "cooldown 0 + quota × 100 + pace 1" variant, Food Corner's mean wait drops from 16.7 to 10.6 min but its red minutes stay 35 → 35; queue hours 1,422 → 1,101 (−23%) — [simexp/uimetric.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/uimetric.exp.ts)

### Inferences
Diagnosis: what is a model artifact and what is a realistic limit.

**Model or policy artifacts (they make the effect smaller than the situation allows):**
1. The quest at 23:00 spends the shared 30-minute cooldown of nearly everyone who will be in the food queues, because its 350 m radius covers Food Corner and the crowd walking to it, and `messagedAt` is set even when the message is irrelevant (hungry people take a quest 2% of the time). Ponts are effectively mute until ~23:30. This is the largest single limiter: removing quests raises pont + pont-timp moves from 93 to 670 and lowers Food Corner's mean wait by 1.5 min.
2. Pont quotas of 27–216 visitors (bars' 400-person capacity, the 85% load rule that counts the queue, and (gain ÷ 2) × tills × 1.5) against queues of 1,100–1,850.
3. The pont area (zone + 60 m) is mostly filled with people who are not hungry or want food while the destination sells only drinks; each of them still spends the cooldown.
4. Granularity of the food offer: Food Corner (48 stalls on the real map) is one pooled FIFO with 40 tills, and there are only two food zones, so there is no "shorter stall nearby" to send anyone to.
5. Deterministic service and exact queue knowledge: throughput at a saturated zone is identical with and without, and balking is a hard cut at an exactly known wait.
- Not artifacts: the WEIGHT = 10 granularity (WEIGHT 2 gives the same 94 moved visitors and the same waits), the planning interval, and the person-level gain threshold.

**Realistic limits (they would hold in a real festival with these capacities):**
1. Aggregate food capacity is exceeded: FC + Berăria can serve 3,360 payments in 40 min against 4,640 joins plus 5,120 balk attempts, and both are hit by the same wave from the Arena. Moving food-wanters between two saturated places cannot lower the average food wait; it moves the queue (seen when the limits are lifted: Food Corner −6 min, Berăria losses +1,850).
2. The queue camera sees a queue only once it has formed: "no queue at Berăria" was true for about one minute while 2,760 visitors were already walking there. Sending people on a snapshot of the destination is risky.
3. Only drink-wanters can go to the bars (13–18% of Food Corner's queue), and the bars have ~480 spare payments in 40 minutes.
4. Leaving a FIFO queue costs your place, so only people at the back gain ≥ 10 minutes; those at the front correctly decline.

**But redistribution would help if it reached people:** after the surge, the queue does not refill instantly. Removing 500 visitors from the back at 23:12 cuts Food Corner's wait by ~8 minutes for 20+ minutes and saves ~300 lost sales. A credible pont effect therefore depends on (a) not spending the cooldown on irrelevant messages, (b) quotas tied to real spare capacity, and (c) somewhere with spare capacity to send people (more food points, or food at bars). Lifting the limits blindly (all relaxed) increases losses (lost 5,340 → 6,060–6,970, paid −10% to −16%): people bounce between queues.

**The metric dilutes a queue reduction:** the Rezultate page has no wait-time figure. Food Corner's red minutes cannot change while it holds any queue (load = everyone present ÷ 1,200, capped at 100%), queue hours are summed over all zones, and give-ups count attempts (1.23–1.37 per person).

### Gaps
- Measured on seeds 2026, 1, 2 at 20k visitors only (the ×5 world shows the same order of magnitude: ponts accepted 0–110 visitors, [simexp/out/scaled_effect.json](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/out/scaled_effect.json)).
- Whether a real app would apply one shared 30-min cooldown to quests and ponts is a product decision, not something the model can tell.

## 7. Where each realism change would touch the code, and which tests and targets it would disturb

### Takeaway
Every realism change on the list hits the same few places: `decide`/`settle`/`setHolding` (after-set behaviour), `walk` and `walkMin` (speed), `joinQueue`/`serveTills` plus the wait formulas in engine, estimate and planner (queues), the entry loop and the gate-scan estimate (arrivals/departures), and `zones.ts` (a contract with Sebi). The scenario targets in PLAN.md "Cifrele țintă", engine.test's Arena < 15% at 23:10 and the with/without effect tests are the ones most likely to move; scaling alone only breaks the points-budget test and the "first intervention at 23:00" test.

### Cited Findings
- **People staying after a set / front rows:** `decide` (AFTER_SET_HUNGRY at line 449, the same-stage hold at 452), `settle`/`setHolding` (391–398, 333–339), stage base attraction 0.2 ([params.ts:93](../../src/sim/params.ts#L93)), AFTER_SET_SPREAD_MIN 4. `afterSet` also blocks messages and is traced as `heldBySet` ([engine.ts:602, 685](../../src/sim/engine.ts#L602)). Disturbs: "keeps the headliner's crowd … arena.load < 0.15 at 23:10" ([engine.test.ts:95–106](../../test/engine.test.ts#L95)); scenario Food Corner ≥ 15 min and load > 0.85 at 23:10 on 6 seeds ([scenario.test.ts:41–45, 75–90](../../test/scenario.test.ts#L41)); FAZA-1/PLAN numbers (peak 30–32 min at 23:08–23:09) — [PLAN.md:182–185](../../docs/PLAN.md); the 21:45 behaviour (half the opening-set crowd leaves) also changes the 22:00 peak.
- **Sub-areas inside a stage (front/middle/back):** ZONES is a contract "Changed only through a pull request" ([zones.ts:1–5](../../src/data/zones.ts#L1)); `ZoneId` is used across store, planner, UI; engine keeps `zone` as Int8Array, `present`, `room`, `radius` per zone ([engine.ts:223–246, 256](../../src/sim/engine.ts#L223)); the capacity test "never lets more people stay in a stage … than it holds" ([engine.test.ts:59–67](../../test/engine.test.ts#L59)); declarations and the estimate are per zone. A sub-area model internal to the engine (per-person position inside the zone) would avoid changing the contract.
- **Density-dependent walking speed:** `walk` uses the constant WALK_M_PER_STEP ([engine.ts:509–528](../../src/sim/engine.ts#L509)); `walkMin` (fixed 72 m/min, [geometry.ts:17–20](../../src/sim/geometry.ts#L17)) is used for pont gain and deadline ([engine.ts:631–638](../../src/sim/engine.ts#L631)) and by the planner ([planner.ts:123](../../src/quests/planner.ts#L123)), so stated and actual walking times would diverge. map-paths.json has no alley widths. Disturbs: the 23:08–23:09 arrival timing and the 23:10 checks (scenario.test), walkways tests.
- **Arrival and departure curves:** uniform `entryStep` ([engine.ts:276–284](../../src/sim/engine.ts#L276)); `entered` counter; estimate "people = gate scans" and appShare = app inside ÷ entered ([estimate.ts:93–96, 113–114](../../src/sim/estimate.ts#L93)) would be biased by departures without an exit signal; tests: "lets everyone in by 21:45" ([engine.test.ts:27–39](../../test/engine.test.ts#L27)), accuracy "people exact" and app share within 3 points ([accuracy.test.ts:36, 44](../../test/accuracy.test.ts#L36)).
- **Groups:** an agent already is WEIGHT visitors moving together; GROUP_SIZE 3 is used only in message reach ([engine.ts:592–598](../../src/sim/engine.ts#L592)); `app` is a Uint8Array count (≤ 255 per agent).
- **Reneging:** `joinQueue` only balks ([engine.ts:474–484](../../src/sim/engine.ts#L474)); `leaveQueue` exists but is O(queue length) ([487–490](../../src/sim/engine.ts#L487)); `trueWaitMin` and the joiner's estimate assume nobody leaves ([754–756](../../src/sim/engine.ts#L754)); lost-sales counting is per attempt; Rezultate "Renunțări". Disturbs: accuracy "wait within 5 min in 90%" ([accuracy.test.ts:57–61](../../test/accuracy.test.ts#L57)), scenario 15–35 min.
- **Stochastic service times:** SERVICE_STEPS / PAY_EVERY_STEPS ([params.ts:25–28](../../src/sim/params.ts#L25)) and the `left % PAY_EVERY_STEPS` payment rule ([engine.ts:538](../../src/sim/engine.ts#L538)); the deterministic wait formula in `joinQueue`, `ownWaitMin`, `trueWaitMin`; estimate's fallback tills × 1.5 ([estimate.ts:89](../../src/sim/estimate.ts#L89)); planner's `queueGrowing` uses tills × 1.5 ([planner.ts:101–105](../../src/quests/planner.ts#L101)); test "never takes payments faster than the tills can" bounds 1.5/min ([engine.test.ts:70–80](../../test/engine.test.ts#L70)). Exponential draws need `Math.log`, which the exact-arithmetic rule forbids ([FAZA-1.md "Decizii"](../../docs/FAZA-1.md)); sums of uniforms or discrete tables would respect it.
- **Scale to 100k:** AGENTS/WEIGHT ([params.ts:10–11](../../src/sim/params.ts#L10)), capacities and tills ([zones.ts:42–60](../../src/data/zones.ts#L42)), zone-radius cap 60 m ([geometry.ts:22–25](../../src/sim/geometry.ts#L22)), POINTS_PER_HOUR 150,000 ([rules.ts:45](../../src/quests/rules.ts#L45)), heatmap MAX_DENSITY 16 ([heat-layer.tsx:14](../../src/components/map2d/heat-layer.tsx#L14)); docs quoting "2.000 × 10" (PLAN.md:169, FAZA-1.md, FAZA-2.md "Semnalele"). Measured: in the ×5 world only the budget test (6 seeds) and results.test "since = 23:00" (6 seeds) fail — section 5.
- **Targets that encode today's dynamics:** PLAN.md "Cifrele țintă" (Food Corner ≤ 5 min during the headliner; 15–35 at 23:10, peak 30–32 at 23:08–23:09; Central < 20% until 23:30; with interventions Central 28–33% vs 13–17% and 1–3% fewer lost sales; queue 31 → 15 min from 23:10 to 23:26) — [PLAN.md:182–185](../../docs/PLAN.md); results.test header (4–9% fewer red zone-minutes, 1–3% fewer give-ups, queue hours within 1%) — [results.test.ts:1–5](../../test/results.test.ts#L1); interventions.test (Central +10 pp and ≥ 25%, fewer lost sales, budget) — [interventions.test.ts:97–111](../../test/interventions.test.ts#L97); crowd.test (≤ 10 state changes per zone per night) — [crowd.test.ts:113–127](../../test/crowd.test.ts#L113)

### Inferences
- Stayers, an arrival/departure curve and density-dependent speed will all flatten and spread the 23:00 peak. The 23:10 Food Corner and Arena checks and the "1–3% fewer lost sales" claim are the first numbers to revisit. They should be re-measured, not re-tuned back to the old values.
- Making interventions credible needs changes outside the engine too: the shared cooldown policy, quotas tied to destination spare capacity, and a Rezultate figure for waits (e.g. mean wait of payers or per-zone wait) rather than red minutes.

### Gaps
- Effects of each realism change are not measured here; only the code touch points and the existing tests and targets are mapped.
