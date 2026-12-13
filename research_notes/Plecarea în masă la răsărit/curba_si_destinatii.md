# Mass departure at sunrise: night attrition, the final wave, and where people go (NIBIRU / Beach, Please!)

Scope: input data for the simulator's departure demand when an all-night festival ends with a sunrise set (~05:00–06:00), as opposed to the 03:00 ending modelled in `research_notes/Parcare și coadă virtuală la plecare/curba_plecarilor_si_modelul.md` (12% leave before the end, 57% by +30 min, 78% by +60). Target: ~100,000 visitors on the NIBIRU site between Costinești and Tuzla, Constanța county.

Labels: [MEASURED] field data · [OFFICIAL] organiser, operator or authority statements (organiser figures are marketing-adjacent and unaudited) · [VENDOR] commercial blogs and booking platforms · [ANECDOTE] press reports and single testimonies · [ACADEMIC] peer-reviewed papers or preprints. "(snippet only)" means the fact comes from a search-result summary and the page was not opened. Research date: 2026-12-13. Older data carries its year.

Bottom line for the model: no public source gives hour-by-hour occupancy for any all-night festival. The best evidence is Romanian press and organiser material:
- **Beach, Please! 2026:** "tens of thousands" stayed until ~04:00–05:00 for a delayed megastar set.
- **UNTOLD 2024:** "hundreds" stayed for the 05:00–06:00 closing DJ on a night that drew 120,000+.

Who plays last therefore matters far more than the sunrise itself. Model the night as a steady outflow from the evening peak, followed by a sharp final wave. That wave is ~40–50% of peak if the headliner plays the sunrise slot, and ≤5–10% if a closing DJ follows a ~03:00 headliner. The official festival bus network (100 vehicles, "depart when full" 03:00–06:00, published night returns ending at 06:00) cannot absorb a 06:00 wave of that size. The queue moves to the bus stop.

---

## 1. Attrition through the night: how many are still on site at 02:00, 04:00, 05:00 and 06:00 versus the evening peak?

### Takeaway
I found no measured hourly occupancy curve (gate scans, RFID, Wi-Fi, cashless, telco) for any all-night festival: Beach, Please!, UNTOLD, Neversea, EXIT, Sziget, Tomorrowland, clubs or New Year's Eve.

The only anchors are anecdotal "crowd at dawn" reports and organiser peak figures:
- At Beach, Please! 2026, "tens of thousands" were present at ~04:00 for Playboi Carti, against a ~100–155k daily crowd. One unattributed, disputed headline claims 150,000 at 05:00.
- At UNTOLD 2024, "hundreds" were present at 05:00–06:00, against 120k+ the previous night.

Occupancy at 04:00–06:00 is therefore scenario-dependent: roughly 40–65% of peak with a sunrise headliner, under ~15% at 05:00 with a closing DJ.

### Cited Findings
**Beach, Please! attendance and set times**
- [OFFICIAL – organiser] **Beach, Please! 2025:** "over 100,000 attendees each day and a peak of 155,000 on Saturday", "over 500,000 participants" over five days (article dated 14 July 2025). — [Beach, Please! news, "Epic finale 2025"](https://beach-please.ro/news/epic-finale-2025)
- [OFFICIAL – organiser, via Wikipedia] **2026 edition (8–12 July, first year on the NIBIRU site):** 600,000+ total over five days, 155,000 peak simultaneous, 30,000 foreign visitors. Wikipedia gives the identical 155,000 peak for 2025 and 2026, so it may be a copy error. — [Wikipedia: Beach, Please! Festival](https://en.wikipedia.org/wiki/Beach,_Please!_Festival)
- [ANECDOTE] **TVR expected figure for 2026:** "Sunt așteptați 150 de mii de participanți" (headline; snippet only). — [TVR Info, 2026](https://tvrinfo.ro/incepe-festivalul-beach-please-2026-sunt-asteptati-150-de-mii-de-participanti-la-cea-mai-mare-editie-masuri-de-securitate-la-costinesti/)
- [ANECDOTE] **Playboi Carti, Beach, Please! 2026.** He did not arrive on his scheduled night and played the following night, on the main stage "în jurul orei 4 dimineața" (an embedded TikTok is captioned "5AM"). "Zeci de mii de tineri au așteptat" (published 11.07.2026). No headcount is given. — [HotNews, 11 Jul 2026](https://hotnews.ro/surpriza-la-beach-please-playboi-carti-a-cantat-in-zorii-zilei-ce-a-facut-la-finalul-concertului-2297726); [Euronews RO headline: "Zeci de mii de fani au așteptat până la ora 4 dimineața"](https://www.euronews.ro/articole/playboi-carti-a-urcat-in-sfarsit-pe-scena-beach-please-zeci-de-mii-de-fani-au-ast); [Wikipedia (rescheduling)](https://en.wikipedia.org/wiki/Beach,_Please!_Festival)
- [ANECDOTE, low reliability] **Ziare.com headline (11 Jul 2026):** "150.000 de tineri la ora 5 dimineața". The body of the same article says "zeci de mii" stayed "până aproape de răsărit". The 150,000 figure is unattributed (the photo credit is "Facebook/Selly"), and a reader comment disputes it. — [Ziare.com, 11 Jul 2026](https://ziare.com/beach-please/playboi-carti-concert-versuri-2023688)
- [OFFICIAL – published programme] **Beach, Please! 2025 late main-stage slots:** 02:00, 03:00 and 04:00 on day 1 (Mentol at 04:00) and 03:30 on day 2. Main-stage music therefore regularly ran past 04:00 even before the NIBIRU move (snippet only). — [Fanatik, 2025 programme](https://www.fanatik.ro/beach-please-2025-programul-complet-pe-zile-si-ore-21190545)
- [OFFICIAL – organiser] **Bus timetable shaped for all-night outflow.** Return buses run "every hour from 00:00 until 03:00, then as often as needed until 06:00". The 2026 description: 00:00–03:00 hourly, and 03:00–06:00 "buses leave as soon as they are full". The 2025 edition also had departures "când sunt pline" (when full; snippet only). — [Beach, Please! buses page](https://beach-please.ro/buses); [Zile și Nopți, 7 Jul 2026](https://zilesinopti.ro/2026/07/07/start-beach-please-2026/); [FocusPress](https://focuspress.ro/beach-please-pune-la-dispozitie-transport-pentru-a-ajunge-la-festival/)

**UNTOLD and Cluj**
- [ANECDOTE] **UNTOLD 2024, final night (Sun→Mon 11/12 Aug 2024).** DJ Bliss went on at Cluj Arena at 05:00 and mixed until after 06:00. Photo caption: "Sute de oameni au rămas pe stadion". The previous night (Saturday) had "Peste 120.000 de fani". People walked home at 07:00 along Calea Mănăștur. — [Monitorul de Cluj, 12 Aug 2024](https://www.monitorulcj.ro/actualitate/122226-ei-sunt-eroii-untold-a-dansat-pana-luni-dimineata-si-au-inchis-festivalul-la-ora-6-bonus-cel-mai-frumos-rasarit)
- [VENDOR] **Cluj taxi company guide.** "Ieșirea de la UNTOLD la 4–6 dimineața înseamnă zeci de mii de oameni care caută transport simultan". Bridges over the Someș are crowded "03:00–06:00". Unsourced, and the company promotes pre-booked rides. — [Rezervări Cluj / Taxi Cluj, UNTOLD transport guide](https://rezervaricluj.ro/blog/untold-cluj-transport-ghid)
- [OFFICIAL] **CTP Cluj, UNTOLD 2026 (6–9 Aug).** Night lines 5N, 25N and 54N run all night until day service starts, with vehicles added depending on load. Ridership was not published (snippet only). — [CTP Cluj-Napoca](https://ctpcj.ro/index.php/ro/despre-noi/stiri/prelungire-orare-suplimentare-curse-untold-2026/1853)

**Other analogues**
- [OFFICIAL] **CT BUS Constanța, Neversea (2023–2025 editions).** A dedicated "Neversea" line ran 21:00–06:00 every 16 min with 5 buses, connecting to night lines N2-43, N5-40, N100M and N102 (snippet only). That is a small fleet for a beach festival of tens of thousands, which implies most attendees walk, drive or take taxis. — [Info Sud-Est](https://www.info-sud-est.ro/mai-multe-autobuze-din-constanta-vor-circula-noaptea-in-perioada-festivalului-neversea/); [Telegraf Online](https://www.telegrafonline.ro/ce-program-va-avea-ct-bus-in-constanta-pe-perioada-festivalului-neversea)
- [ACADEMIC, 2017] **TT Festival Assen / Living Statues, Wi-Fi tracking.** ~4 h lag between arriving in and leaving the city during the festival; ~50 min in→out lag at stage areas. Stage dwell is short relative to a 10-hour night. — [Petre et al. 2017](https://ada.liacs.nl/papers/PetEtAl17.pdf) (from prior notes)
- [VENDOR] **Oktoberfest, Vodafone anonymised mobile data.** Peak presence on weekday afternoons 16:00–17:00, and most people left the grounds after 21:00 (snippet only). This is a daytime event, used only as evidence that phone data can produce such curves. — [teltarif.de](https://www.teltarif.de/en/mobilfunk-oktoberfest-besucherstroeme-vodafone/news/106496.html)
- [ACADEMIC] **Phone-data caveat.** Aggregated phone counts at a large event (Salone del Mobile, Milan) "decrease during the night" partly because phones go silent, not only because people leave. A night-time occupancy curve from telco data would therefore be biased low (snippet only). — [arXiv 1803.00814](https://arxiv.org/pdf/1803.00814)
- [VENDOR] **Cashless data example (Wantij festival, NL).** Peak hour Saturday 22:00 with 7,842 orders; the revenue chart runs to 01:00. No post-02:00 data (snippet only). — [Fastlane cashless](https://www.fastlane.events/en/cashless)

### Inferences
**Use a scenario parameter, not a single curve.** The evidence splits sharply by programme:
- A headliner in the sunrise slot holds "tens of thousands" (Beach, Please! 2026).
- A closing DJ after the headliner holds "hundreds" (UNTOLD 2024).

**Proposed occupancy relative to the evening peak** (labelled assumption, synthesised from the anchors above; peak ≈ 00:00–01:00):

| Clock | A: headliner plays the sunrise slot (05:00–06:00) | B: headliner ends ~03:00, closing DJ at sunrise | C: stress test, "everyone leaves at once" |
|---|---|---|---|
| 00:30 (peak) | 100% | 100% | 100% |
| 02:00 | 88% | 90% | 100% |
| 03:00 | 78% | 75% (headliner ends) | 100% |
| 04:00 | 65% | 35% | 98% |
| 05:00 (final set starts) | 54% | 15% | 95% |
| 06:00 (music ends) | 45% | 5% (range 1–10%) | 88% |

**Reasoning for A.**
- "Tens of thousands" at ~04:00–05:00 out of a 100–155k day gives ~20–60% of peak; 45–55% is the midpoint.
- An hourly leaving rate of ~11–17% of those still present from 02:00 reproduces this. That is a steady outflow of ~9–13k people/h for a 100k peak, which is what an hourly-then-when-full bus timetable from 00:00 to 06:00 is built to serve.

**Reasoning for B.**
- The headliner's end at ~03:00 produces a wave like the old 03:00 curve, so ~65% have left by 04:00 (prior notes: 57% by +30 and 78% by +60, minus those retained by other stages).
- The UNTOLD "hundreds" (<1%) is an in-city lower bound, where walking home is easy. At a bus-dependent coastal site some people wait inside, so 1–10% is the range.

**Reasoning for C.** C is not supported by any measured or credible source. The only support is the unattributed "150.000 la ora 5" headline. Keep it as a capacity stress test.

**Default.** Use scenario A to represent the brief's "sunrise performance, everyone leaves at once": the remaining crowd does leave at once, but it is about 45% of the peak, not 100%.

**Daylight.** Sunrise on the Constanța coast on 8–12 July is around 05:30–05:40 EEST, with civil twilight from ~05:00. This is my own astronomical computation for 44.1°N 28.6°E, not sourced. A "sunrise set" therefore naturally sits at 05:00–06:00 and the wave happens in daylight.

### Gaps
- No public hour-by-hour occupancy for Beach, Please!/NIBIRU, UNTOLD, Neversea, EXIT, Sziget, Tomorrowland, Awakenings, Ibiza clubs, or NYE events was found, whether from gate exit scans, RFID, Wi-Fi/Bluetooth, telco or cashless. Organisers publish only daily and peak totals. Vodafone RO / Orange RO publish festival data volumes but no hourly presence.
- No headcount exists for the Carti 2026 sunrise crowd beyond "zeci de mii". The 150,000 claim is unverified and contradicted in the same article.
- CT BUS, CTP Cluj and CFR do not publish post-festival night ridership.

---

## 2. How sharp is the wave after the last set at sunrise, and does a sunrise finale hold people?

### Takeaway
No source measures the 15/30/60-minute exit shares after a sunrise set. The best anchors are measured stadium data:
- ~65% of egress in the peak 30 min, bulk within 90 min (Tottenham 2022).
- 4–12% early leavers (MetLife 2026).

Evidence on holding power is anecdotal. A sunrise slot holds people only if it is the act they came for: tens of thousands for Carti at Beach, Please! 2026, hundreds for a closing DJ at UNTOLD 2024. Once the last set ends at dawn there is no other stage, no after-party and full daylight, so the post-end exit should be at least as sharp as a stadium's. The binding constraint then shifts to buses and roads: in 2025, Costinești→Constanța took 90 min instead of 45.

### Cited Findings
**Measured stadium and network anchors (from prior notes)**
- [MEASURED] **Tottenham Hotspur Stadium, Guns N' Roses late-night concert, 2022.** "There is clearly a 30-minute period that accommodates circa 65% of the demand"; egress "largely contained within a 90-minute period". The stadium kept areas open for an hour to meter departure. — [Movement Strategies proof of evidence](https://gat04-live-1517c8a4486c41609369c68f30c8-aa81074.divio-media.org/filer_public/3f/42/3f4274a4-9888-457c-826c-f354a6bc44dc/cd_925_proof_of_evidence_of_simon_ancliffe.pdf)
- [MEASURED] **MetLife, World Cup 2026, AI cameras.** Early departures were 12% when matches were decided early and 4% when they stayed competitive. A post-match ceremony split egress into two waves, the second peaking ~75 min after the end. This is the closest measured analogue to "does the final act hold people": a compelling ending cuts early leaving by a factor of ~3. — [NYU Tandon, 30 Jul 2026](https://engineering.nyu.edu/news/what-world-cup-taught-us-about-crowd-movement)
- [MEASURED] **Michelin/Mapbox telematics, World Cup 2026.** The largest road impacts came 30–75 min after match end. In Atlanta, pedestrian volumes stayed high "for hours rather than clearing in the typical 30-45 minutes". — [Michelin Moving Millions report, Sept 2026](https://mobilityintelligence.michelin.com/wp-content/uploads/2026/09/MMI_MovingMillions-MajorEventsReport0926.pdf)

**Single-final-act and dawn-end anecdotes**
- [ANECDOTE] **UNTOLD 2024 closing DJ at dawn:** "hundreds" stayed out of a 120k+ festival crowd (see Q1). — [Monitorul de Cluj, 2024](https://www.monitorulcj.ro/actualitate/122226-ei-sunt-eroii-untold-a-dansat-pana-luni-dimineata-si-au-inchis-festivalul-la-ora-6-bonus-cel-mai-frumos-rasarit)
- [ANECDOTE] **Beach, Please! 2026 delayed headliner at ~04:00:** "tens of thousands" waited (see Q1). Fans tracked the artist's plane online, so the hold came from the act, not the sunrise. — [HotNews 2026](https://hotnews.ro/surpriza-la-beach-please-playboi-carti-a-cantat-in-zorii-zilei-ce-a-facut-la-finalul-concertului-2297726)
- [ANECDOTE] **Electric Castle 2022.** The shuttle queue formed "from midnight, after the main stage closed", and people were still boarding at 05:30. Closing the main stage triggers the wave even when other stages run. — [Actual de Cluj, 16 Jul 2022](https://actualdecluj.ro/electric-castle-ziua-3-toate-drumurile-au-dus-la-coada-participant-am-stat-mai-mult-la-coada-decat-in-festival-val-de-ironii-pentru-proasta-organizare/) (from prior notes)

**Transport and road throughput**
- [OFFICIAL – organiser] **Road congestion, Beach, Please! 2025:** "while the average travel time between the festival and Constanța is 45 minutes outside the festival season", "this year it reached 90 minutes" (14 Jul 2025). — [Beach, Please! "Epic finale 2025"](https://beach-please.ro/news/epic-finale-2025)
- [OFFICIAL] **Published end of night service.** The Beach, Please! buses page (2027 edition, same structure as 2026) lists night returns only "until 06:00". If the music ends at 06:00, the published service window ends exactly when the wave starts. — [Beach, Please! buses](https://beach-please.ro/buses)
- [OFFICIAL] **Sydney NYE 2026 transport plan after a single midnight act:** metro every 4–5 min until 05:00, light rail until 04:00, extra buses until 03:00. Authorities plan for a multi-hour dispersal, not a 30-min clearance (snippet only; plan, not outcome). — [Transport for NSW, Sydney NYE 2026](https://transportnsw.info/events/2026/12/sydney-new-years-eve-2026)
- [VENDOR] **Ticket Fairy.** Recommends a "second wave 30–45 minutes later" of buses for those who linger after a 4 a.m. finish (no data cited). — [Ticket Fairy, egress at 4 a.m.](https://www.ticketfairy.com/blog/festival-transport-egress-getting-thousands-home-at-4-a-m) (from prior notes)

### Inferences
**Post-end exit shares through the site gates**, as a share of those present when the last set ends (labelled assumption):

| Minutes after last set ends | +15 | +30 | +45 | +60 | +90 | +120 |
|---|---|---|---|---|---|---|
| Sunrise finale (A, C) | 38% | 67% | 80% | 89% | 96% | 100% |
| Old 03:00 ending (prior notes, post-end portion only) | 26% | 51% | 66% | 75% | 85% | 91% |

The sunrise wave is sharper than the 03:00 version:
- No other stage remains, there is no after-party, it is daylight and people are exhausted. All the reasons to linger that metered the 03:00 curve are gone.
- +30 → 67% matches Tottenham's ~65% peak-30 window.
- The limit is gate width. 45,000 people in 15 min need ~3,000 p/min, i.e. ~40 m of effective exit width at 75 p/(m·min) (prior notes, Q4). With less width, the +15 share falls proportionally.

**Full departure CDF to feed the sim.** F = share of the peak cohort (100k) that has exited the gates by the given time. Campers who stay are a separate `p_stay` parameter; see Q3. Values are labelled assumptions consistent with the occupancy table in Q1. Sample them with the same piecewise-linear inverse-CDF used before.

| Clock | 00:30 | 01:00 | 02:00 | 03:00 | 04:00 | 05:00 | 06:00 | 06:15 | 06:30 | 06:45 | 07:00 | 07:30 | 08:00 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A: sunrise headliner (default) | 0.00 | 0.03 | 0.12 | 0.22 | 0.35 | 0.46 | 0.55 | 0.72 | 0.85 | 0.91 | 0.95 | 0.98 | 1.00 |

| Clock | 00:30 | 01:00 | 02:00 | 03:00 | 03:15 | 03:30 | 04:00 | 04:30 | 05:00 | 05:30 | 06:00 | 06:30 | 07:00 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| B: headliner ~03:00, closing DJ at sunrise | 0.00 | 0.03 | 0.10 | 0.25 | 0.37 | 0.47 | 0.65 | 0.76 | 0.85 | 0.91 | 0.95 | 0.99 | 1.00 |

For C (stress test), reuse the prior 03:00 table shifted by +3 h (end = 06:00): F(03:00) = 0.00, F(04:00) = 0.02, F(05:00) = 0.05, F(05:30) = 0.08, F(06:00) = 0.12, F(06:30) = 0.57, F(07:00) = 0.78, F(08:00) = 0.92, F(11:00) = 1.00.

**Does a sunrise finale hold people?** Only if it is the main draw. The MetLife analogue (4% vs 12% early leavers) suggests a must-see ending cuts early leaving by ~3×. Over a 5–6 h night, though, the cumulative early leaving is still large (55% in A).

**The wave at the bus stop will be long even if the wave at the gate is sharp.** Arithmetic for A:
- About 45k people are present at 06:00. With ~40% by bus (Q3), that is ~18k bus riders.
- 100 vehicles at an assumed average of ~40 seats (a mix of 50-seat coaches and ~20-seat minibuses; the seat mix is unpublished) give ~4,000 seats per rotation.
- Rotation times are ~30–45 min to Eforie/Tuzla and ≥90–180 min to Constanța or the south under 2025-level congestion.
- Clearing the bus queue would therefore take roughly 3–6 h.

Two levers follow, and the sim should expose both:
- extend night returns well past 06:00;
- stage buses in the lot before 05:00.

### Gaps
- No measured 15/30/60-min exit shares after a dawn finale, a closing set, or NYE fireworks were found. Searches covered Sydney, London and Edinburgh; no dispersal timings were published.
- No measured comparison exists of early-leaver shares for "headliner last" versus "headliner earlier, DJ last" at festivals.
- The Beach, Please!/NIBIRU gate widths, the number of exits and the fleet seat mix are not published.

---

## 3. Where do Beach, Please!/NIBIRU visitors sleep, and how do they get there?

### Takeaway
There is no visitor survey of accommodation or mode split for Beach, Please!, UNTOLD, Electric Castle or Neversea. The organiser states that "Costinești fills up fast" and that most fans stay in Eforie Nord, Eforie Sud, Olimp or Mangalia, served by ~100 festival buses on a 15-stop coastal network from Constanța to Olimp. There is also an on-site camping area 200 m from the gates (capacity unpublished) and two extra CFR Regio trains (~700 seats in 2025).

UK greenfield mode-split benchmarks are 58–72% car. For a coastal festival whose audience is 70% aged 18–25, with up to 20% minors, an organiser bus network and summer-resort accommodation, the car share is likely much lower and the bus share much higher. Exact shares have to be labelled assumptions.

### Cited Findings
**Where visitors sleep**
- [OFFICIAL – organiser] **Accommodation.** "Costinești fills up fast"; most fans stay in Eforie Nord, Eforie Sud, Olimp or Mangalia, all on the festival bus network. On-site camping is 200 m from the gates: tents, glamping, campervans and cabins, showers, a bar, secure parking and a 5-day pass, priced "from €49" in one place and "€75 from, 5 days" in another. Capacity is not stated. — [Beach, Please! accommodations](https://beach-please.ro/accommodations?lang=ro)
- [VENDOR via AGERPRES] **Beach, Please! 2025 accommodation, hotel booking platform (unnamed).**
  - Demand exceeded Costinești capacity, and tourists were redistributed to Eforie, Neptun, Olimp and Mangalia.
  - Average price per night: €25.22 the week before, **€65.19 during** the festival, €30.31 the week after.
  - No shares per resort were given.
  - Source: [Radio Constanța, 17 Jul 2025](https://www.radioconstanta.ro/2025/07/17/impactul-festivalului-beach-please-tarife-duble-la-cazare-in-tot-sudul-litoralului-platforma-de-rezervari-hoteliere/)

**Festival bus network**
- [OFFICIAL – organiser] **Routes and stops.** More than 100 shuttle buses and minibuses run non-stop. There are 15 stops: Constanța (Platforma Metropolitană), Agigea, Eforie Nord, Eforie Sud, Tuzla, 23 August, Mangalia station, Saturn, Venus, Cap Aurora, Jupiter, Neptun 1 and 2, and Olimp 1 and 2. All routes end at the festival's own bus station. Daytime service runs hourly from Constanța 12:00–21:00 and from Mangalia 14:00–20:00; return times are given under Q1. The page warns "delays are possible at peak times". — [Beach, Please! buses](https://beach-please.ro/buses)
- [OFFICIAL/press] **Fleet and fare, 2026:** 100 buses and minibuses, with a fare of 25 lei/person (10 lei for volunteers). The summary places the price under ticketing, so its exact scope is ambiguous. — [Zile și Nopți, 7 Jul 2026](https://zilesinopti.ro/2026/07/07/start-beach-please-2026/); [CTNews, 2026](https://www.ctnews.ro/foto-video-incepe-beach-please-2026-cinci-zile-de-muzica-zeci-de-mii-de-turisti-si-masuri-speciale-de-securitate-la-costinesti/)
- [OFFICIAL] **Bucharest airport shuttle:** a fixed 150 RON per person, with 11 daily departures from Henri Coandă (OTP) to the site, including 00:30, 02:00, 04:00 and 07:30. The page lists no return timetable. — [Beach, Please! buses](https://beach-please.ro/buses); [Zile și Nopți 2026](https://zilesinopti.ro/2026/07/07/start-beach-please-2026/)

**Drive times and site access**
- [OFFICIAL – NIBIRU] **Drive times from NIBIRU:** Costinești ~5 min, Tuzla ~5 min, Eforie ~15 min, Constanța ~25 min, Mamaia ~35 min. Access is via A2 and then DN39, with "Parcări și zone de drop-off dedicate" (no capacity given). On big event evenings the page advises avoiding driving late, as trains and buses are "usually the smoothest". — [NIBIRU, how to get there](https://nibiru.net/about/how-to-get-there)
- [OFFICIAL – organiser] **Congestion, 2025:** festival→Constanța 90 min against a normal 45 min (see Q2). — [Beach, Please! 2025](https://beach-please.ro/news/epic-finale-2025)
- [OFFICIAL – police via press, 2026] **Policing.** Police focused on DN39 as "the main artery". Jandarmeria Mobilă secured the site and access roads, alongside 1,000 private security guards. No traffic or parking figures were given. — [CTNews, 2026](https://www.ctnews.ro/foto-video-incepe-beach-please-2026-cinci-zile-de-muzica-zeci-de-mii-de-turisti-si-masuri-speciale-de-securitate-la-costinesti/)

**Rail**
- [OFFICIAL – CFR via press] **Night trains, 2026.** Two extra Regio trains ran 8–13 July 2026:
  - 13881 Constanța 23:20 → Mangalia 00:47;
  - **13882 Mangalia 03:28 → Constanța 04:55**.
  - Both stop at Agigea Ecluză, Eforie Nord, Eforie Sud, Tuzla, Costinești, Costinești Tabără, Pescăruș and Neptun. Extra carriages were added on other trains "depending on demand". No seat counts were given.
  - Source: [Jurnalul, 2 Jul 2026](https://jurnalul.ro/stiri/observator/cfr-calatori-trenuri-beach-please-1037866.html); [CFR Călători press release](https://www.cfrcalatori.ro/comunicate/cfr-calatori-introduce-doua-trenuri-suplimentare-pentru-festivalul-beach-please/)
- [OFFICIAL – CFR via press, 2025] **2025 rail capacity:** one extra pair of Regio trains with "over 700 seats" (snippet only). — [Club Feroviar](https://clubferoviar.ro/trenuri-suplimentare-pentru-beach-please/)

**Comparable mode splits**
- [OFFICIAL – organiser via press] **Electric Castle 2025 (Bonțida, Cluj; has camping).**
  - 46,000 participants used the organiser's trains and buses (+10% year on year).
  - 289,000 total participants over 5 days, and "over 6,000 cars" filled the parking lots.
  - It is unclear whether 46k counts trips or people; if it is against total footfall, it implies ~16% public transport.
  - Source (snippet only): [Cluju.ro](https://cluju.ro/electric-castle-2025-40-000-e-donati-castelului-banffy/); [Transilvania Business, 19 Sep 2025](https://www.transilvaniabusiness.ro/2025/09/19/electric-castle-si-a-prezentat-rezultatele-de-sustenabilitate/)
- [ACADEMIC/industry, UK, c. 2015–16] **Julie's Bicycle defaults for greenfield festival audiences:** car ~70%, coach ~15%, train ~13%, domestic flights ~1% (snippet only). — [The Show Must Go On report](https://www.kambe-events.co.uk/wp-content/uploads/2017/10/TheShowMustGoOnReport_Final.pdf)
- [VENDOR/industry, UK, 2024] **A Greener Future.** Car travel to rural festivals fell from 67% to 58%, and public transport rose from 16% to 19% (snippet only). — [AIF / A Greener Future](https://www.aiforg.com/blog-database/greening-the-greenfields-how-festival-goers-can-be-part-of-the-solution-a-greener-future)
- [ACADEMIC, UK, c. 2008] **"Jam packed" study:** 72% of greenfield and 68% of peri-urban festival-goers travelled by car. 55% were unaware of coach services and 47% of train services (snippet only). — [TRID record](https://trid.trb.org/View/897565)
- [ANECDOTE/survey, UK, c. 2010] **Car occupancy.** 44.5% travel by car with 3 or more people, 21.1% by car with ≤2, 5.3% walk and 4.1% coach (snippet only; attributed to an Association of Independent Festivals survey by the search summary, page not opened). — [Name PR, 2010](https://www.namemusic.net/press-releases/2010/11/01/festivals-remain-number-one-entertainment-choice-for-britons-this-summer)

**Constraints on taxis and walking**
- [OFFICIAL – press] **Neversea 2024:** taxis and private vehicles were banned inside the safety perimeter, except CT BUS buses (snippet only). A similar exclusion zone at NIBIRU would add walking distance to taxi and car pick-ups. — [Adevărul, 2024](https://adevarul.ro/showbiz/muzica/neversea-2024-cel-mai-sigur-loc-public-de-la-2372793.html)
- [VENDOR] **UNTOLD taxi experience:** "tarifele dinamice ale aplicațiilor explodează" and long queues at taxi ranks 04:00–06:00 (unsourced). — [Rezervări Cluj](https://rezervaricluj.ro/blog/untold-cluj-transport-ghid)

### Inferences
**Destination split** for the 100k peak cohort (labelled assumption):

| Destination | Share (range) | Time from NIBIRU | Reasoning |
|---|---|---|---|
| On-site camping (200 m) | 5% (3–10) | walk ~3–5 min | exists, capacity unpublished; small relative to 100k |
| Costinești (village + Tabără) | 15% (10–20) | ~5 min drive | "fills up fast": full but nearest |
| Tuzla | 5% (3–8) | ~5 min drive | small resort, on bus network |
| Eforie Nord + Eforie Sud | 20% (15–25) | ~15 min drive | named first by the organiser |
| Constanța + Agigea + Mamaia | 22% (15–30) | 25–35 min (up to 90 min congested) | county seat residents plus hotels; bus terminus |
| South: 23 August, Olimp, Neptun, Jupiter, Cap Aurora, Venus, Saturn, Mangalia | 23% (15–30) | not published (inferred 20–40 min) | half of the 15 bus stops; organiser names Olimp and Mangalia |
| Leave the region directly (Bucharest etc.) | 10% (5–15; higher on the last night) | ~3 h | day-trippers, airport shuttle, car |

**Destination × mode matrix** (% of all leavers, labelled assumption; rows and columns sum to the totals):

| Destination \ Mode | Walk | Festival bus | Car (driver + passengers) | Taxi/Bolt | Train | Airport/long-distance shuttle | Total |
|---|---|---|---|---|---|---|---|
| Camping | 5 | – | – | – | – | – | 5 |
| Costinești | 12 | – | 1.5 | 1.5 | – | – | 15 |
| Tuzla | 3 | 1 | 0.5 | 0.5 | – | – | 5 |
| Eforie N+S | – | 12 | 4 | 3 | 1 | – | 20 |
| Constanța/Agigea/Mamaia | – | 12 | 6 | 3 | 1 | – | 22 |
| South resorts | – | 15 | 5 | 2 | 1 | – | 23 |
| Leave region | – | – | 8 | – | – | 2 | 10 |
| **Total** | **20** | **40** | **25** | **10** | **3** | **2** | **100** |

**Reasons for each mode share:**
- **Bus 40%:** 100 vehicles, a cheap flat fare, 15 stops covering every resort the organiser names, and a young audience. This is far above UK coach shares (4–15%) because the festival-run network is the default way to reach coastal accommodation.
- **Car 25%:** UK greenfield festivals run at 58–72% car, but those figures cover arrival trips from home. Our wave is a hotel-to-site return leg for most people, the audience includes up to 20% minors (no category B licence under 18) and only ~61% of under-30s hold a licence (Q4). Drinking and lack of sleep also argue against driving at 06:00. Use 3–3.5 people per car (the UK survey shows 44.5% travel in cars of 3+), which turns 25% of 45k into ~3,200–3,800 cars in the wave for scenario A.
- **Taxi/Bolt 10%:** surge pricing and limited coastal fleets cap supply. Model taxis as a supply-limited server (vehicles/h), not a demand share.
- **Train 3%:** the only festival night train northbound leaves Mangalia at 03:28 and should pass Costinești around ~04:00. That is an interpolation, since no stop time is published, and it is before a 06:00 end. Regular morning trains cover the rest; no timetable was checked.
- **Walk 20%:** camping, Costinești and Tuzla, helped by daylight at the end. The NIBIRU–Costinești walking distance is unpublished; ~2–4 km is a guess.

**Delayed car departure.** Add a parameter for the share of car groups that rest in the car park before driving: 20–40%, with a 1–4 h delay (assumption, no source). This thins the car-park exit wave at 06:00–07:00.

**Bus window.** The published bus window (returns until 06:00) needs an explicit scenario parameter `bus_service_end`, e.g. 06:00 vs 09:00. With a 06:00 finale and service ending at 06:00, ~18k bus riders in scenario A have no published service.

### Gaps
- No Beach, Please!, NIBIRU, UNTOLD, Electric Castle or Neversea survey of overnight location or mode split was found. Electric Castle publishes only total public-transport users and the car-park count.
- Capacities not found: on-site camping, NIBIRU parking places, drop-off zones and taxi ranks.
- No INS bed counts for Costinești, Tuzla or Eforie were retrieved (INS TEMPO tables were not searched). No resort-level shares of festival bookings were found; the booking platform gave only prices.
- No ridership data from CFR, CT BUS or festival buses was found, and no Bolt or Uber data for the Romanian coast.
- No seat mix (coaches vs minibuses) for the "100 vehicles" was found, nor any post-06:00 service plan.

---

## 4. Visitor profile: age, licences and cars, group size

### Takeaway
The audience is very young:
- 70% are aged 18–25 (organiser, 2025).
- Selly says ~20% are minors; the minimum age is 14, with parental paperwork up to 18.
- ~15,000 foreigners came in 2025 and ~30,000 in 2026 (organiser).

Licence holding among young Romanians is rising (61% of under-30s in 2023, DRPCIV via press). However, no data covers car availability for festival-goers, group sizes at Beach, Please!, or who drives at 06:00. Driver shares must be assumptions.

### Cited Findings
**Age, minors and foreigners**
- [OFFICIAL – organiser] **Age profile, 2025 edition:** "70% of attendees are aged between 18–25", plus "over 15,000 international tourists" (Germany, UK, Spain, Netherlands, Dominican Republic) and 500,000 total footfall. — [Beach, Please! news, "Europe's largest festival"](https://beach-please.ro/news/europes-largest-festival)
- [OFFICIAL – organiser statement] **Minors.** Co-founder Selly said minors were ~20% of attendance and the other 80% were adults, mostly 18–25 (video reply to criticism; snippet only). — [G4Media](https://www.g4media.ro/video-selly-despre-publicul-de-la-beach-please-si-acuzatiile-privind-consumul-de-droguri-suntem-o-generatie-mult-mai-cuminte-mult-mai-educata-si-mult-mai-constienta-despre-pericolul-de-su.html); [Playtech, 2025](https://playtech.ro/2025/asta-ca-sa-inchidem-toate-speculatiile-cu-cine-este-in-spatele-meu-selly-rupe-tacerea-in-fata-valului-de-critici-dupa-festivalul-beach-please/)
- [OFFICIAL – organiser rules via press] **Age rules, 2026.** Minimum age 14, accompanied by a parent or with a notarised power of attorney; ages 15–18 need a signed parental declaration. — [Știrile ProTV, 2026](https://stirileprotv.ro/divers/beach-please-2026-programul-pe-zile-reguli-de-access-si-tot-ce-trebuie-sa-stii-despre-festival.html)
- [OFFICIAL – organiser via Wikipedia] **Foreign visitors:** 30,000 in 2026. — [Wikipedia](https://en.wikipedia.org/wiki/Beach,_Please!_Festival)

**Licences and group size**
- [OFFICIAL – DRPCIV via press] **Licences:** 61% of Romanians under 30 held a driving licence in 2023, up from 49% in 2013. Total licence holders were 8,856,128 at the end of 2024 (snippet only). — [Newsweek România](https://newsweek.ro/auto/avalansa-de-copii-sub-18-ani-cu-permis-de-sofer-numarul-acestora-a-crescut-cu-464-in-10-ani); [DailyDriven](https://dailydriven.ro/drpciv-numarul-total-de-vehicule-din-romania-a-depasit-10-milioane-mai-mult-de-867-milioane-de-cetateni-romani-detin-permis-de-conducere-930553)
- [ACADEMIC, 2017] **Groups:** groups larger than three were more common during festivals (Wi-Fi tracking). — [Petre et al. 2017](https://ada.liacs.nl/papers/PetEtAl17.pdf)
- [ANECDOTE/survey, UK c. 2010] **Car occupancy:** 44.5% of festival-goers travel in cars with 3+ people (snippet only). — [Name PR, 2010](https://www.namemusic.net/press-releases/2010/11/01/festivals-remain-number-one-entertainment-choice-for-britons-this-summer)

### Inferences
**Potential drivers.** Take 80% adults × ~50–55% licence holders among 18–25s. The 61% figure covers all under-30s, so 18–25 is lower; this is an assumption. That gives ~40–45% of attendees who could legally drive a car. Car availability on the coast and sobriety after an all-night set cut the actual 06:00 drivers to a small fraction. With 25% of leavers travelling by car at ~3.3 per car (Q3), only ~7–8% of leavers are drivers.

**Group size for the sim.** The agent unit of 10 people is larger than typical friend groups. Use a group-size table for mode choice, not for movement: 1–2 people 25%, 3–4 people 45%, 5+ people 30% (assumption, anchored on the "3+ per car" share and Petre et al.).

**Minors.** The ~20% minors are bus, walk or parent pick-up users. Parent pick-up adds car trips that enter the site area at 05:00–06:00, against the flow; this is an assumption.

**Foreigners.** 15–30k foreigners (organiser) are more likely to use hotels in Constanța, Mamaia and the south, plus the airport shuttle. The destination split in Q3 already includes them.

### Gaps
- No Beach, Please! survey exists of origin county, licence holding, car availability or group size.
- No DRPCIV table for licences held by the 18–25 age band was retrieved.
- No data was found on alcohol or drug impairment of would-be drivers at dawn, or on police checkpoints on DN39 after the festival.

---

## 5. Day-of-week and weather effects on departure timing

### Takeaway
The only quantified day effect is attendance. In 2025, Saturday peaked at 155,000 against "over 100,000" on other days (organiser).

There is no measured data on how rain or the last night shifts departure timing. Anecdotes show two things:
- Headliner delays push the wave later: Travis Scott was ~3 h late on the 2024 final night, and Carti was moved to ~04:00 in 2026.
- Severe weather produces true "everyone at once" evacuations (Boston Calling 2022).

Treat day and weather as scenario multipliers on the hourly leaving rate.

### Cited Findings
- [OFFICIAL – organiser] **Day effect, 2025:** "over 100,000 attendees each day and a peak of 155,000 on Saturday". — [Beach, Please! 2025](https://beach-please.ro/news/epic-finale-2025)
- [ANECDOTE via Wikipedia] **Headliner delays.**
  - 2024: Travis Scott took the stage three hours late on the final night.
  - 2026: Playboi Carti missed his scheduled night and played the next one.
  - 2024: heat and overcrowding caused minor medical incidents.
  - Source: [Wikipedia](https://en.wikipedia.org/wiki/Beach,_Please!_Festival)
- [ANECDOTE] **Weather and travel.** Carti's 2026 delay was caused by weather disrupting his flight; the crowd waited until ~04:00. — [HotNews 2026](https://hotnews.ro/surpriza-la-beach-please-playboi-carti-a-cantat-in-zorii-zilei-ce-a-facut-la-finalul-concertului-2297726)
- [ANECDOTE] **Boston Calling, May 2022:** attendees were evacuated for heavy rain and lightning. Electric Forest was cut short by storms (snippet only). — [WBUR, 28 May 2022](https://www.wbur.org/news/2022/05/28/boston-calling-resumes-after-festival-goers-evacuated-due-to-severe-weather)
- [ANECDOTE] **Riverfest Elora:** after a very rainy weekend attendance was down, but "nowhere near as badly as expected" (snippet only). — [CBC](https://amp.cbc.ca/lite/story/1.7298498)
- [ANECDOTE, unverified] **Electric Castle 2025:** "~1 h in the rain after 02:00" (flagged unverified in the prior notes; not re-checked).

### Inferences
**Multipliers on the hourly leaving rate between the evening peak and the last set** (labelled assumptions; apply to the gaps between table points in Q2):
- **Saturday:** ×0.9 (more people, more committed, highest peak), with peak occupancy ×1.3–1.5 against weekdays (155k vs ~100–120k).
- **First night:** ×0.9, because people are less tired.
- **Last night (Sun→Mon):** ×1.2–1.3. People go home or to work on Monday, and 5–10 extra points move to the "leave region directly" destination, mostly by car.
- **Light or steady rain during the night:** ×1.5–2.0 for the rainy hours, plus more taxi demand and a lower walking share.
- **Thunderstorm or lightning stop:** an evacuation pulse that empties the site in 30–60 min, independent of programme timing. This is the only realistic case of "everyone leaves at once" from full occupancy. Use scenario C, starting at the stop time.

**Headliner delay:** shift the A-curve's final wave by the delay. The 2024–2026 anecdotes show 1–3 h delays and the crowd waiting. Delays hold more people on site because people wait.

### Gaps
- No measured effect of rain, temperature or day-of-week on hourly occupancy or departure timing at any festival was found; only attendance effects and evacuations are reported.
- No per-day attendance breakdown for 2026 was found, nor which night had the sunrise headliner beyond the Carti case.
