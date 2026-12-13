# End-of-night festival departure: demand curve, shuttle queue model, parameters, heatmap, validation

Scope: NIBIRU departure phase (target ~100,000 visitors, last set ends ~03:00). The site empties towards a parking lot with a shuttle bus stop and cars. A virtual queue with boarding groups releases people from inside the festival ~15 min before their bus. Simulator constraints: 1 agent = 10 people, 5 s steps, only + − × ÷ √, seeded PRNG, empirical distributions as quantile tables.

Labels: [MEASURED] field data · [GUIDANCE] design or industry guidance · [ACADEMIC] peer-reviewed or preprint model · [OFFICIAL] public authority or planning document · [VENDOR] commercial blog or marketing · [ANECDOTE] press reports, forums, single testimonies. Dates are given where the data is older than 2025.

Research date: 2026-12-13. Several primary PDFs were read in full (text extracted with pdftotext): Tottenham proof of evidence, the Glastonbury 2022 transport statement, FHWA PSE handbook ch. 6, the Atlanta MARTA paper, the Michelin 2026 report, Petre et al. 2017, Larsen et al. 2013, Kretz et al. 2015 and QUT 2013. Some items come only from search-result summaries. They are flagged "(snippet only)".

---

## 1. Departure demand curve: when do people leave festivals, concerts and stadiums?

### Takeaway
No published study gives a full minute-by-minute "share leaving" curve for a multi-stage night festival. The best measured anchors come from stadium concerts and matches:
- A ~30-minute window holds ~65% of egress demand, and egress is "largely contained within 90 minutes" (Tottenham, Guns N' Roses late-night concert, 2022).
- 4–12% of attendees leave before the end.
- At the transport-network level, the largest impacts appear 30–75 min after the end.

Festivals with camping, after-parties and shuttle bottlenecks have much longer tails. Wi-Fi data shows a ~4 h lag between city arrivals and departures. Romanian festival shuttle queues have lasted 2–3+ h. The NIBIRU curve should therefore be a synthesized quantile table: early leavers, a sharp 0–45 min post-set peak, and a long tail to ~05:00–06:00.

### Cited Findings
- **[MEASURED] Tottenham Hotspur Stadium, Guns N' Roses concert, Fri 1 July 2022 (late-night event, capacity ~47k in concert mode).** The departure profile of spectators moving from the High Road to White Hart Lane was recorded relative to concert finish. "The egress flows are largely contained within a 90-minute period... there is clearly a 30-minute period that accommodates circa 65% of the demand." Peak egress flows in the local area were "up to three times higher than those during ingress". The profile combines stadium departure rate and circulation time and was "not constrained by any queuing". Parts of the stadium stay open for an hour after the event, which "regulates the rate of departure". Source: GHD pedestrian survey cited in the Movement Strategies proof of evidence (c. 2023–24) — [Proof of Evidence, Crowd Planning and Safety, LB Haringey High Road West](https://gat04-live-1517c8a4486c41609369c68f30c8-aa81074.divio-media.org/filer_public/3f/42/3f4274a4-9888-457c-826c-f354a6bc44dc/cd_925_proof_of_evidence_of_simon_ancliffe.pdf)
- **[MEASURED] MetLife Stadium, FIFA World Cup 2026 (AI camera counts, NYU C2SMART).** Early departures before the final whistle averaged **12%** in matches decided early (France–Sweden, Panama–England). They averaged **4%** when matches stayed competitive. At the final (19 July 2026, >80,000 fans), the trophy ceremony split egress into two waves: the main wave was delayed by more than an hour, and the second peaked ~75 min after the game ended. Shares for the first 15/30/60 min were not reported — [NYU Tandon, 30 July 2026](https://engineering.nyu.edu/news/what-world-cup-taught-us-about-crowd-movement)
- **[MEASURED] Michelin Mobility Intelligence / Mapbox telematics, World Cup 2026, seven US host cities.**
  - "The largest measured traffic impacts often emerged 30-75 minutes after match end rather than immediately after the final whistle."
  - Peak speed reductions in the venue core reached 6–54%. Recovery to <10% degradation took 2–3 h after the peak in most cities; NY/NJ had not recovered within the 6 h window.
  - In Atlanta, "pedestrian volumes remained high for hours rather than clearing in the typical 30-45 minutes after a stadium event".
  - Source: [Moving Millions report, Sept 2026](https://mobilityintelligence.michelin.com/wp-content/uploads/2026/09/MMI_MovingMillions-MajorEventsReport0926.pdf)
- **[OFFICIAL] Tottenham planning context (2015).** A Haringey document says 85% of spectators currently depart within 45 min of the final whistle, and that retention measures would bring this to 45% departing within the first 30 min. The transport assessment assumed 30% of home fans and 5% of away fans hold back ≥20 min. A search snippet also reported a "departure peak of 40% 15–30 minutes after the final whistle" from Haringey documents (snippet only, internally inconsistent figures) — [Haringey App 6 LBH Transportation comments](https://www.minutes.haringey.gov.uk/documents/s82759/App%206%20LBH%20Transportation%20comments.pdf); [Haringey App 10 TfL comments, 28 Oct 2015](https://www.minutes.haringey.gov.uk/documents/s82764/App%2010%20Transport%20For%20London%20Comments%2028%2010%202015.pdf)
- **[MEASURED/ACADEMIC] Atlanta MARTA, AFC tap data, 2018–19 (Santanam et al., Georgia Tech, 2021).**
  - Post-game throughput was analysed from 40 min before to 80 min after game end.
  - For schedule design they assumed **68% of event riders leave within that 120-min window** and 92% travel east.
  - Event ridership was ~6,400–8,800 riders per Atlanta United game.
  - Source: [Public Transit for Special Events, arXiv 2106.05359](https://arxiv.org/pdf/2106.05359v1.pdf)
- **[MEASURED/ACADEMIC] TT Festival Assen and Living Statues festival Arnhem (NL), Wi-Fi probe tracking (Petre et al., 2017).**
  - Each festival drew ~100,000 visitors; ~25 scanners at TT.
  - Cross-correlating in/out time series showed a **four-hour delay** between people arriving in and leaving the city during the festival, against ~1 h on normal days.
  - At stage areas the in→out lag was **~50 min** during stage time.
  - Groups larger than three were more common during the festival.
  - Source: [Petre et al., WiFi tracking of pedestrian behavior](https://ada.liacs.nl/papers/PetEtAl17.pdf)
- **[MEASURED] Roskilde Festival 2012 Bluetooth study (Larsen et al., 2013).** 130,000+ participants, 33 scanners, 8,534 unique devices (≥6.5% of the population). The paper studies group formation and music preferences and gives **no egress or departure curve** — [arXiv 1306.3133](https://arxiv.org/pdf/1306.3133)
- **[ACADEMIC] TT Festival 2018 Wi-Fi + automated counters.** Translating Wi-Fi counts into flow rates "is not as direct as one would expect". This caveat applies to any Wi-Fi-derived departure curve — [PMC7660346](https://pmc.ncbi.nlm.nih.gov/articles/PMC7660346/)
- **[ACADEMIC] Hajj Arafat→Muzdalifah rail egress (Smart Cities, Aug 2026).** GPS tracked 233,263 pilgrims in 1,311 batches. 10% were dispatched before 18:00, 10% between 18:00 and 18:30, and 80% at or after 18:30. The dispatch plateau was ~60,000/h tracked (~78,000/h scaled to the whole crowd). The model forms arrivals at the platform as the "egress pulse convolved with the travel-time distribution" (Eq. 2) — [Geography as a Clock, Smart Cities 9(9):139](https://www.mdpi.com/2624-6511/9/9/139)
- **[ANECDOTE] Electric Castle, Bonțida (RO), night 3, 16 July 2022.** The shuttle queue formed "from midnight, after the main stage closed". One Priority-ticket holder reached the counter at 03:40 and boarded at 05:30. Another queued from 02:30 and boarded by 05:30. Only three buses served the queues — [Actual de Cluj, 16 July 2022](https://actualdecluj.ro/electric-castle-ziua-3-toate-drumurile-au-dus-la-coada-participant-am-stat-mai-mult-la-coada-decat-in-festival-val-de-ironii-pentru-proasta-organizare/)
- **[ANECDOTE] Variety, 2022.** At very large festivals, some attendees leave before or during the headliner "just so they can get off the festival grounds in a reasonable amount of time". A promoter described fans leaving after the first few songs — [Variety](https://variety.com/2022/music/news/coachella-festival-time-slot-set-time-1235233195/)
- **[VENDOR] Ticket Fairy (no data cited).** Advises having most buses ready at the end with a "second wave 30–45 minutes later" for those who linger. Also suggests keeping post-show attractions open 30–60 min to meter egress — [Ticket Fairy, egress at 4 a.m.](https://www.ticketfairy.com/blog/festival-transport-egress-getting-thousands-home-at-4-a-m); [Ticket Fairy, 11:05 p.m. crunch](https://www.ticketfairy.com/blog/festival-egress-at-scale-modeling-the-1105-p-m-crunch)
- **[GUIDANCE] Stadium clearance norms.** FIFA recommends all spectators be cleared within 90 min of the final whistle; a Qatar 2022 study assumed 100% depart within 90 min — [Traffic Impact Assessment, Qatar 2022, PMC8370835](https://pmc.ncbi.nlm.nih.gov/articles/PMC8370835/). French guidance (Cerema) says spectators must reach their transport within 30 min, up to 1 h for large stadiums — [Cerema, multimodal transport for large sports facilities](https://doc.cerema.fr/digitalCollection/DigitalCollectionAttachmentDownloadHandler.ashx?parentDocumentId=17053&documentId=19193&skipWatermark=true&skipCopyright=true)
- **[ANECDOTE] Wembley.** Fan and travel sources report 15–60 min to enter Wembley Park station after events, and some Oasis/Coldplay fans only got in after 23:50. TfL publishes no per-minute figures (no official source found) — [inkl / Oasis at Wembley](https://www.inkl.com/news/oasis-at-wembley-how-to-beat-the-rush-when-90-000-people-leave-the-gig); [LADbible / Coldplay](https://www.ladbible.com/entertainment/music/coldplay-wembley-stadium-tickets-best-time-leave-tube-687193-20250828)
- **[ACADEMIC/ANECDOTE] Ride-hail.** Uber's case study of a sold-out Madison Square Garden concert (Hall, Kendrick & Nosko, 2015) reports a 2.6-minute average wait with surge pricing. No per-minute pickup curve appears in the accessible excerpt (snippet only) — [Uber research, surge pricing case study](https://www.uber.com/blog/research/the-effects-of-ubers-surge-pricing-a-case-study)

### Inferences
- **Proposed NIBIRU departure-time CDF.** This is a synthesis, not measured. t is in minutes relative to the end of the last set (03:00), and F is the share of all people leaving the site that night (campers who stay are excluded via a separate parameter `p_stay`). Use it as a piecewise-linear quantile table:

  | t (min) | −180 | −120 | −60 | −30 | 0 | +15 | +30 | +45 | +60 | +90 | +120 | +180 | +240 | +300 |
  |---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
  | F(t) | 0.00 | 0.02 | 0.05 | 0.08 | 0.12 | 0.35 | 0.57 | 0.70 | 0.78 | 0.87 | 0.92 | 0.96 | 0.99 | 1.00 |

  Rationale:
  - 12% leave before the end, matching the MetLife upper bound for a "decided" event. A 03:00 end and a wish to catch early buses push the early share up.
  - The 0→+30 window holds 45% of all leavers, or ~51% of post-end leavers. That is below Tottenham's 65% in its peak 30-min window because a festival site has multiple stages, bars and after-parties that meter departure.
  - ~90% have left by +105 min, consistent with the 90-min stadium norm.
  - The tail to +300 (08:00) covers after-party and camping stragglers, consistent with the ~4 h in/out lag at TT Assen.
- **Two-wave variant.** If an after-show (DJ set, fireworks) runs after 03:00, use a mixture `F = w1·F1 + w2·F2`. The second component should be shifted +45 to +75 min. MetLife saw a second wave at +75 min, and Ticket Fairy advises a second wave at +30–45 min.
- **Sampling without exp/log.** Draw u ~ U(0,1) from the seeded PRNG. Find segment j with `F_j ≤ u < F_{j+1}` and set `t = t_j + (u − F_j)·(t_{j+1} − t_j)/(F_{j+1} − F_j)`. This needs only + − × ÷.
- **Arrival curve at the stop.** Follow the Hajj paper's structure: the departure pulse convolved with walk time.
  - Per agent: `t_arrive_stop = t_leave + d_route / v_eff + t_gate_delay`.
  - In aggregate, `A_stop(t) = Σ_agents 1[t_arrive_stop ≤ t]`. This arises naturally in an agent simulation; no closed-form convolution is needed.
- **Mode split** must be a separate parameter: shuttle, own car, taxi/ride-hail, walk or camp. No festival-specific Romanian split was found. Glastonbury's coach shares give one reference point (see Q3).

### Gaps
- No measured minute-level departure curve exists for any multi-stage night festival. Searches covered Roskilde, Lowlands, Sziget, Glastonbury and Notting Hill; the Roskilde Bluetooth paper has no egress analysis, and I found nothing for Lowlands, Sziget or Notting Hill.
- No TfL Wembley / Underground or RATP Stade de France per-minute entry data was found publicly.
- No ride-hail post-concert pickup curve with timestamps was found. Vendor claims conflict: "0–5 min surge" vs "peak within 2 h".
- A search summary attributed "about four hours" waits (Electric Castle, Friday 2022) and "~1 h in the rain after 02:00" (Electric Castle 2025) to Cluj local press. I did not open those articles, so treat them as unverified.

---

## 2. Shuttle queue models: bulk service, dispatch policy, cumulative curves, overbooking

### Takeaway
For a deterministic simulator, the right core is Newell's cumulative-curve method plus a per-bus FIFO boarding update. Queue = vertical gap A(t) − D(t). Each person's wait = horizontal gap. The update is `boarded = min(queue, seats)`, exactly the "left-behind" recursion used by Georgia Tech for MARTA.

Bulk-queue theory supplies the dispatch rule family. Under Neuts' general bulk service rule (a, b), a bus leaves with between a and b people. Deb & Serfozo (1973) show a threshold ("dispatch when queue ≥ Q*") policy is optimal under linear waiting costs. Use that theory to choose the dispatch rule, not to compute anything at runtime.

Size the virtual queue with boarding groups as overbooked slots plus a standby lane. No measured no-show rates were found; the only number is an illustrative 9% in a Disney patent.

### Cited Findings
- **[ACADEMIC] Newell cumulative curves (MIT 1.041, TU Delft, spring 2026).**
  - With FIFO, the horizontal distance between the cumulative arrival curve A(t) and departure curve D(t) is the nth customer's time in queue.
  - The vertical distance is the queue length.
  - Total delay is the area between the curves, `W_total = ∫ (A(t) − D(t)) dt`.
  - Sources: [MIT 1.041 L3 cumulative diagram 2026](https://web.mit.edu/1.041/www/lectures/L3-cumulative-diagram-2026sp.pdf); [TU Delft Ch. 7 Queuing analysis](https://ocw.tudelft.nl/wp-content/uploads/Chapter-7.-Queuing-analysis.pdf)
- **[ACADEMIC] Transit-station application.** Cumulative passenger arrival and departure curves per mode at a station; total waiting time over an interval equals the area between them — [arXiv 2512.11607](https://arxiv.org/pdf/2512.11607)
- **[MEASURED/ACADEMIC] Left-behind recursion, MARTA post-game (Santanam et al. 2021).**
  - Algorithm 1: `r_i = l_{i−1} + d_i`, `l_i = max(r_i − C_i, 0)`, `proportion_left_behind_i = l_i / r_i`, where d_i = new riders arriving for train i, C_i = capacity and l_i = left behind.
  - Estimated train capacity was **707** passengers. Some riders had to "wait up to three trains to board".
  - For 8 Atlanta United games (6,431–8,773 riders, 9–11 trains), the average simulated wait was **3.8–7.2 min** (std 2.8–4.7) and average left-behind 4.8–39.2% per train.
  - Proposed schedules dispatch each train "as soon as the last passenger required to fill the train arrives".
  - Source: [arXiv 2106.05359](https://arxiv.org/pdf/2106.05359v1.pdf)
- **[ACADEMIC] Hajj boarding queue (2026).** Each train boards `min(queue, capacity)` (Eq. 4). First-train fill = `min(E_p, C_p)/C_p` (Eq. 5). Platform density = standing queue / platform area (Eq. 6). Release pace `λ = C_p/H` (200 pilgrims/min per platform, with 6,000 per train every 30 min). This is the "release people at the rate the transport can absorb" logic of a virtual queue — [Smart Cities 9(9):139](https://www.mdpi.com/2624-6511/9/9/139)
- **[ACADEMIC] Neuts (1967) general bulk service rule.** The server starts only when at least *a* customers wait and takes at most *b*:
  - if a ≤ queue ≤ b, all board;
  - if queue > b, b board;
  - if queue < a, the server idles until the queue reaches a;
  - late arrivals cannot join a service in progress.
  - Special cases: a = 1 is the usual bulk service rule; a = b = K is fixed-size ("dispatch when full").
  - Original: M. F. Neuts, *Ann. Math. Stat.* 38(3):759–770 (1967) — [Wikipedia: Bulk queue](https://en.wikipedia.org/wiki/Bulk_queue); [general bulk service results, Bull. Aust. Math. Soc.](https://www.cambridge.org/core/journals/bulletin-of-the-australian-mathematical-society/article/some-results-for-the-general-bulk-service-queueing-system/3167652B591F6B8B4D9E8DDF88D7C476)
- **[ACADEMIC] Medhi (1975)**, waiting-time distribution in a Poisson queue with a general bulk service rule, *Management Science* 21(7):777 — [INFORMS](https://pubsonline.informs.org/doi/10.1287/mnsc.21.7.777)
- **[ACADEMIC] Deb & Serfozo (1973).** In "Optimal control of batch service queues", *Adv. Appl. Prob.* 5(2):340–361, the optimal policy is a **control-limit policy**: serve only when the number waiting reaches a threshold. For linear holding costs and Poisson arrivals, the optimal threshold never exceeds the service capacity Q — [Cambridge](https://resolve.cambridge.org/core/journals/advances-in-applied-probability/article/optimal-control-of-batch-service-queues/C39EA0A1CE02F55560964A14C64F51FF); [Aalto lecture notes](https://www.netlab.tkk.fi/~samuli/Presentations/Workshops/cwic.pdf)
- **[GUIDANCE] FHWA "Managing Travel for Planned Special Events" ch. 6 (FHWA-OP-04-010, 2003/2004).**
  - `Route service time = round-trip travel time + (number of stations) × (avg loading time + avg unloading time + avg dwell time)`.
  - `Minimum service headway = route service time / number of buses on the route`.
  - Fleet sizing: set the headway equal to the maximum desired user wait, solve for the number of buses, then round up.
  - Compare patron arrival rate to seats per unit time using a sub-hourly peak (15 or 30 min).
  - User needs: **<5-min wait**, a short or moving queue, and **<¼-mile walk** to the shuttle station.
  - Source: [FHWA PSE ch. 6](https://ops.fhwa.dot.gov/publications/fhwaop04010/chapter6.pdf)
- **[OFFICIAL] Dispatch practice: "depart as filled".**
  - Marlay Park concerts 2026: post-event buses are "stacked on Taylor's Lane from 21:00... and depart as they are filled". The Luas shuttle "return on demand starting from 22:00" — [Marlay Park 2026 draft TMP](https://dlrcoco.citizenspace.com/planning/oel-marlay-park-concerts-2026/supporting_documents/appendix-3-draft-traffic-management-plan-v1pdf)
  - Glastonbury uses the Bath & West Showground as a coach holding point so arrivals and departures at the 60-bay coach station "can be coordinated and spaced" — [Worthy Farm Transport Statement, Nov 2022](https://docs.planning.org.uk/20221221/134/RN5B5SKPKE700/ga1i1pkk86fxvyux.pdf)
- **[VENDOR/patent] Virtual queue no-shows.**
  - A Disney-related patent gives an *illustrative* 9% of guests missing return times: 600 guests queued for a 600/h attraction. Predicted no-shows depend on time of day, weather and past queue data.
  - Another patent notes attractions keep a standby line to fill empty seats.
  - Return windows are typically ~1 h (Disney) or a "time band" (Alton Towers).
  - Disney groups guests by Boarding Group.
  - Sources: [US12026643B2](https://patents.google.com/patent/US12026643); [Xola guide to virtual queuing](https://www.xola.com/articles/a-detailed-guide-to-virtual-queuing-and-why-it-is-it-the-future-for-attractions/)
- **[ACADEMIC] Staggered-release trade-off.** In a LiDAR-based egress scheduling experiment (small scale, 2020), increasing total egress time by only 5% reduced maximum density by 35% — [Royal Society Open Science, PMC7813256](https://pmc.ncbi.nlm.nih.gov/articles/PMC7813256/)

### Inferences
**Recommended model (all deterministic, only + − × ÷).**

1. **Stop queue state.** Keep a FIFO list of agents at the stop, or per-boarding-group FIFOs, plus counters `A(t)` (cumulative arrivals at the stop) and `D(t)` (cumulative boardings). `Q(t) = A(t) − D(t)`.

2. **Bus cycle.** For bus k:
   - `T_cycle = t_load + t_travel_out + t_unload + t_layover + t_travel_back` (FHWA route service time with one station each end).
   - Loading time: `t_load = t_door + n_board · t_b / n_channels + t_luggage`, with `t_b` from the table in Q3. The bus stays at the bay for `t_load + t_clear`.

3. **Boarding update when bus k is at a bay** (MARTA/Hajj recursion): `b_k = min(Q, C_k)`, `D += b_k`, and the first b_k agents in FIFO record `wait_i = t_board − t_arrive_stop`.

4. **Dispatch rule options** (Neuts a,b family):
   - (i) *Fixed headway* `h` — leave at the scheduled time with whatever is aboard (a = 1, b = C).
   - (ii) *Dispatch when full* (a = b = C) — the Marlay Park "depart as filled" practice.
   - (iii) *Threshold + max hold*: leave when `load ≥ a` **or** when the bus has waited `h_max` at the bay. This is the Deb–Serfozo control limit with a safety timeout; a ≈ 0.8–1.0·C during the surge, small a in the tail.
   - Use (ii) or (iii) for the "without VQ" baseline (operators fill buses) and (i) for the "with VQ" case (groups need a timetable).

5. **Throughput ceilings.** Effective stop service rate per hour `μ = min(μ_bays, μ_fleet)`:
   - `μ_bays = N_bays · C · 3600 / (t_load + t_clear + t_margin)` [pax/h]
   - `μ_fleet = N_fleet · C · 60 / T_cycle` [pax/h], with T_cycle in min

6. **Baseline (≈1 h wait) calibration.** Model the surge at the stop as rate λ for T_a minutes, with λ > μ (both per minute):
   - The queue grows at (λ − μ), so `Q_max = (λ − μ) · T_a`.
   - The last person in the surge waits `W_max = Q_max / μ = T_a · (λ/μ − 1)`.
   - For W_max = 60 min with T_a = 45 min you need λ/μ ≈ 2.33. Example: 9,000 shuttle riders in 45 min (λ = 200/min) need μ ≈ 86/min ≈ 5,150 pax/h. With 50-seat coaches that is ~103 departures/h. With T_cycle = 100 min, N_fleet = μ·T_cycle/C = 86·100/50 ≈ 172 coaches.
   - So the "≈1 h baseline" is consistent with a large but under-dimensioned fleet. Smaller fleets give the 2–3 h waits seen at Electric Castle 2022.
   - Mean wait over the night = `W_total / N`, with `W_total = Σ_steps Q(t)·Δt` (Δt = 5 s). This is the discrete Newell area.

7. **Virtual queue with boarding groups.**
   - Each scheduled bus departure k (time `d_k`, seats `C_k`) gets a boarding group g_k of size `G_k = round(C_k / (1 − p_ns))`, where `p_ns` is the expected no-show share.
   - Release (notify) time: `r_k = d_k − t_load_k − T_walk_q90 − t_buffer`, where `T_walk_q90` is the 90th percentile walk time from the release zone to the stop. The ~15 min in the brief equals `T_walk_q90 + t_buffer`.
   - Arrival at the stop: `t_arrive = r_k + t_react + d_route / v`, with `t_react` from a lateness quantile table.
   - At boarding, the group boards first; remaining seats go to a **standby FIFO** (walk-ups and late group members). Agents arriving after `d_k` move to the standby lane with priority for the next bus.
   - KPIs: physical queue at the stop (should stay ≲ N_bays·C), physical wait, "virtual wait" (time between joining the VQ and release, spent inside the festival), seats empty at departure, and the overflow (G_k beyond seats).
   - The groups also act as a **release metering rule**, as in the Hajj paper's `λ_release = C/H`: release no faster than `μ` (Q2 point 5). Otherwise the queue just moves to the stop.

8. **Overbooking choice.** With `p_ns` uncertain, `G_k = C_k / (1 − p_ns)` risks overflow when actual no-shows are below p_ns. A standby lane absorbs it in both directions. Overflow should roll to the next bus with priority, never be denied.

### Gaps
- No measured festival shuttle no-show or lateness distribution for virtual queues was found. The 9% figure is a hypothetical patent example.
- The closed-form M^X/G^(a,b)/c results (Chaudhry & Templeton; Medhi) were not retrieved in full text. They aren't needed for an agent simulation but would let you cross-check average waits analytically.
- No published study compares fixed-headway vs dispatch-when-full specifically for event shuttles. The policy choice rests on general batch-service theory plus operator practice.

---

## 3. Shuttle parameters: seats, boarding rates, bays, turnaround, coaches per hour

### Takeaway
Use **50 seats per coach** as the planning occupancy (Glastonbury's transport consultant uses "typical occupancy of say 50"). 70-seat buses run as high-frequency drop-and-collect shuttles.

Boarding is **~2.75–3.5 s per passenger per door channel** with no or pre-paid fares: Levinson 2.75 s no-fare (1983); TCQSM 2003 3.5 s smart card; TCRP 2.7 s smart card. Cash or ticket checks reach ~4.2–4.6 s.

A full 50-seat coach through one door therefore takes ~2.5–3 min plus door, luggage and ticket-scan overheads. For 15–30 km routes at night, cycles are ~60–110 min. Real festival operations ranged from **~800 pax/h** (Glastonbury drop-and-collect, 70-seat buses every 5 min) to **3,500 pax/night** (Marlay Park city shuttle). Glastonbury coach departures were concentrated on a **single day**: 180 National Express coaches plus an estimated ~475 package coaches from a **60-bay coach station**.

### Cited Findings
- **[MEASURED] Glastonbury Festival 2022 (Worthy Farm Transport Statement, Nov 2022).**
  - National Express ran 213 coaches in and **180 coaches out**, with departures "undertaken on a single day". About 12,500 passengers came in, with "slightly less" leaving.
  - See "coach & ticket" packages brought ~23,850 arrivals. The consultant estimated "a typical occupancy of say 50 passengers", i.e. ~475 coach movements at the start and a similar number at the end.
  - GWR carried ~14,200 from Castle Cary on Sun/Mon after the festival (strike-reduced; 30,000 had been predicted for rail+shuttle).
  - The Drop and Collect service used **70-seat vehicles departing at five-minute intervals** at peaks (Mon 06:00–14:00), ~10–20 min otherwise: "a peak capacity of approximately 800 passengers an hour", generally 300–500/h, "Queuing was modest".
  - There is a **60-bay coach station**. Local shuttles run 06:00–02:30. About 60 private-hire coaches used Bronze Gate.
  - Source: [Transport Statement](https://docs.planning.org.uk/20221221/134/RN5B5SKPKE700/ga1i1pkk86fxvyux.pdf)
- **[OFFICIAL] Marlay Park concerts, Dublin, 2026.** The city-centre shuttle has a capacity of **3,500 passengers per night**. Inbound buses run every 30 min. Post-event buses are stacked from 21:00 and depart as filled. A tow vehicle able to move a bus or coach is positioned 13:00–02:00 — [Marlay Park 2026 draft TMP](https://dlrcoco.citizenspace.com/planning/oel-marlay-park-concerts-2026/supporting_documents/appendix-3-draft-traffic-management-plan-v1pdf)
- **[ACADEMIC] Dwell-time constants (QUT, 2013 literature review).**
  - Levinson (1983): dwell = **5 s + 2.75 s per boarding or alighting passenger** in a no-fare system, rising once passengers exceed seating capacity.
  - Guenthner & Sinha (1983): a 10–20 s penalty per stop plus 3–5 s per passenger.
  - **TCQSM 2003: 3.5 s with smart cards, 4.2 s with magnetic stripe tickets, ±0.5 s for crowding and bus type.**
  - TransLink: smart cards cut boarding "from upwards of 11s to 3s".
  - Source: [Widana Pathiranage, Bunker & Bhaskar, ATRF 2013](https://eprints.qut.edu.au/63224/18/Modelling_Busway_Station_Dwell_Time_Using_Smart_Cards.pdf)
- **[ACADEMIC] TCRP field data (snippet only).**
  - Smart-card boardings averaged **2.7 s**; cash or other media **4.6 s**. Boarding without fare payment falls a little below the low end of the TCQSM 3rd-edition range.
  - Front-door boarding averaged **3.8 s/p**. Alighting averaged 2.6 s/p (front), 1.6 (door 2) and 1.3 (door 3).
  - Under TCQSM, loading-area bus capacity uses dwell time plus an operating margin for dwell variability (the time a bus can occupy a loading area without causing a "bus stop failure").
  - Source: [NAP 29448 PDF](https://nap.nationalacademies.org/resource/29448/9780309606608_508.pdf); [TCQSM 3rd ed., NAP 24766 ch. 7](https://nap.nationalacademies.org/read/24766/chapter/7) (403 when fetched; exact Exhibit 6-4 values not verified)
- **[MEASURED/ACADEMIC] Rail analogues.** MARTA trains held ~707 passengers per train post-game (estimated) — [arXiv 2106.05359](https://arxiv.org/pdf/2106.05359v1.pdf). Hajj trains hold 6,000 every 30 min per platform (12,000/h per station). The system design is 72,000 pax/h per direction — [Smart Cities 2026](https://www.mdpi.com/2624-6511/9/9/139)
- **[GUIDANCE] FHWA PSE 2003/2004.** Parking-area access point capacity is **900 vehicles/h/lane (4 s headway)**, the planning assumption for the 2002 Winter Olympics free lots. Manual cash lanes handle **300–400 veh/h (9–12 s per vehicle)**. Pick-up lane service rate = 60 / processing minutes per vehicle, e.g. 2 min → 30 veh/h per lane — [FHWA PSE ch. 6](https://ops.fhwa.dot.gov/publications/fhwaop04010/chapter6.pdf)
- **[ANECDOTE] Under-dimensioned shuttle, Electric Castle 2022.** Three buses served the queues while other buses waited empty in the road column. People spent ~2 h+ in the queue plus "several tens of minutes" to reach the national road. Bolt drivers were stuck 2 h in traffic; a fixed Bolt fare to Cluj was 150 lei — [Actual de Cluj 2022](https://actualdecluj.ro/electric-castle-ziua-3-toate-drumurile-au-dus-la-coada-participant-am-stat-mai-mult-la-coada-decat-in-festival-val-de-ironii-pentru-proasta-organizare/). In 2026, Electric Castle advertised shuttles running non-stop from Iulius Mall Cluj to Bonțida (snippet only) — [Actual de Cluj 2026](https://actualdecluj.ro/de-la-iulius-mall-cluj-direct-la-electric-castle-autobuzele-circula-nonstop-spre-bontida/)
- **[ANECDOTE] Other festivals.**
  - Splendour in the Grass (AU), July 2016: festival-goers "forced to wait three hours for buses". Organisers apologised and moved the drop-off zone — [Illawarra Mercury](https://www.illawarramercury.com.au/story/4049406/splendour-in-the-grass-festival-goers-forced-to-wait-three-hours-for-buses/); [Time Out, 24 July 2016](https://timeout.com/melbourne/blog/splendour-in-the-grass-still-plagued-with-exit-delays-on-day-two-072416)
  - Bluesfest (Byron Bay), 2016: ~1.5 h waits (snippet only) — [Echo](https://www.echo.net.au/2016/03/festival-punters-forced-to-walk-a-long-way-home/)
- **[VENDOR] Capacity arithmetic.** A 50-seat bus on a 30-min cycle moves ~100 pax/h; fleet = pax/h ÷ (seats × round trips/h) (illustrative) — [Somos DER, event shuttle planning](https://somosder.com/en/blog/event-transportation-shuttle-planning)

### Inferences
- **Suggested parameter set for NIBIRU.** These are starting values to calibrate, not measured Romanian data:

  | Parameter | Value (range) | Basis |
  |---|---|---|
  | Coach seats C (tourist coach) | 50 (49–57) | Glastonbury planning occupancy 50 |
  | Shuttle bus seats + standees (city articulated) | 70 seated-equivalent (use 70–120 if standing allowed on a short route) | Glastonbury 70-seat vehicles; standing capacity not sourced |
  | Boarding time per pax per door channel, ticket pre-checked / VQ QR scanned at queue entry | 2.75 s (2.5–3.5) | Levinson 2.75 s no-fare; TCRP 2.7 s smart card |
  | Boarding time, ticket checked by driver at door | 4.2 s (3.8–4.6) | TCQSM 2003 4.2 s mag stripe; TCRP 3.8 s front door, 4.6 s cash |
  | Fixed door/positioning overhead per bus | 5 s door + 60–120 s pull-in/clear | Levinson 5 s; clear time not sourced |
  | Coach doors usable for boarding | 1 (coach) – 2 (city bus) | judgement |
  | Full coach load (50 pax, 1 door, 3.0 s) | 150 s + overhead ≈ 3.5–4.5 min per bay | arithmetic |
  | Loading bays | 4–12 for 100k-scale site (Glastonbury 60 bays, multi-day) | judgement |
  | Bay throughput | 60 / 4 min ≈ 15 coaches/h/bay ≈ 750 pax/h/bay | arithmetic |
  | Travel speed at night, rural road, no congestion | 40–60 km/h average | not sourced (gap) |
  | Cycle for 25 km one-way at 50 km/h | 2×30 + 4 load + 3 unload + 5 layover ≈ 72 min | FHWA route service time formula |
  | Cycle with post-event road congestion | +30–75 min in the first 90 min after the end | Michelin 30–75 min peak impact; Electric Castle 2022 column |

- **Throughput per coach** = `C · 60 / T_cycle`, e.g. 50 · 60 / 72 ≈ 42 pax/h. Moving 10,000 shuttle riders in 3 h requires ≈ 10,000 / (3 · 42) ≈ 80 coaches running continuously, before congestion. This explains why festival shuttles end up queue-bound.
- **Second-wave staging.** Keep a reserve of buses staged at the lot (Marlay "stacked from 21:00") so the first wave is not limited by T_cycle. The first-wave capacity is `N_staged · C`; after that, throughput falls to `μ_fleet`.

### Gaps
- No primary-source per-door boarding rate for tourist coaches with luggage (as opposed to city buses) was found. Airline data (~9–20 pax/min) is not transferable.
- TCQSM 3rd/4th-edition Exhibit 6-4 values, the loading-area capacity formula constants (clearance time, Z for failure rate, coefficient of variation of dwell) and multi-bay effectiveness factors could not be verified (NAP returned 403).
- No sourced figure for standing capacity of Romanian city buses or legal limits on standees on interurban routes.
- No sourced night-time travel speeds on Romanian county roads after events.

---

## 4. Pedestrian side of departure: walking speeds, flow rates, gate capacity, site clearance

### Takeaway
- Use Weidmann's (Kladek-form) fundamental diagram: free speed 1.34 m/s, ρ_max 5.4 p/m², γ = 1.913 m⁻². Specific flow peaks at ≈1.22 p/(m·s) ≈ 73 p/(m·min) at ρ ≈ 1.75 p/m².
- For capacity checks, the UK Green Guide's **82 p/(m·min)** (level) and **66** (stepped) are the design rates.
- A 2026 mass-egress model used a lognormal walking speed with median 1.0 m/s (σ = 0.30) and 75 p/(m·min) through gates.
- Intoxication slows groups 9–38%.
- Stadiums clear in ~30–90 min. Multi-stage festivals are metered by stage times, bars and transport.

### Cited Findings
- **[ACADEMIC] Weidmann (1993) parametrisation of the Kladek formula.**
  - `v(ρ) = v_f · [1 − exp(−γ · (1/ρ − 1/ρ_max))]`, with **v_f = 1.34 m/s, γ = 1.913 m⁻², ρ_max = 5.4 m⁻²**.
  - Dimensionless form: `f(x) = 1 − exp(−a(1/x − 1))` with `γ = a · ρ_max`.
  - Source: [Kretz, Lohmiller & Schlaich, arXiv 1512.01426 (2015)](https://arxiv.org/pdf/1512.01426); also used in [Seyfried et al., arXiv physics/0506170 (2005)](https://arxiv.org/pdf/physics/0506170)
- **[GUIDANCE] UK Green Guide (SGSA).** Rate of passage **82 persons per metre width per minute on level surfaces, 66 on stepped surfaces**. Designing level routes below 82 gives more comfortable circulation — [SGSA, Egress](https://sgsa.org.uk/physical-factors/circulation/egress/)
- **[ACADEMIC] Hajj model (2026).**
  - Walking speed is **lognormal, median 1.0 m/s, σ = 0.30**, with 1.34 m/s (Weidmann) as the free-flow reference.
  - Gate discharge is **300 ped/min over an effective 4 m gate** (= 75 p/(m·min)).
  - Camp-to-platform distances are 31–1,223 m.
  - Source: [Smart Cities 9(9):139](https://www.mdpi.com/2624-6511/9/9/139)
- **[ACADEMIC, popular-press report] Intoxicated crowds.** When half the crowd is highly intoxicated, group progress slows ~9%; when everyone is, ~38% slower (no m/s values given) — [Discover Magazine](https://www.discovermagazine.com/science-shows-how-you-walk-when-youve-had-one-too-many-28164)
- **[GUIDANCE] HCM platoon-adjusted walkway LOS (reported by NYC DCP, April 2006).**

  | LOS | Space (ft²/p) | Flow (p/min/ft) |
  |---|---|---|
  | A | >530 | ≤0.5 |
  | B | 90–530 | 0.5–3 |
  | C | 40–90 | 3–6 |
  | D | 23–40 | 6–11 |
  | E | 11–23 | 11–18 |
  | F | ≤11 | >18 |

  LOS in platoons "is generally one level poorer" than average-flow criteria. Flow is based on the 15-min peak divided by effective width — [NYC DCP Pedestrian LOS Study, ch. 2](https://www.nyc.gov/assets/planning/download/pdf/plans/transportation/td_pedloschaptertwo.pdf)
- **[MEASURED] Tottenham GnR 2022.** Local-area egress flows peak at up to **3× ingress**. ~65% of demand falls in the peak 30 min, and the bulk is within 90 min — [Movement Strategies proof](https://gat04-live-1517c8a4486c41609369c68f30c8-aa81074.divio-media.org/filer_public/3f/42/3f4274a4-9888-457c-826c-f354a6bc44dc/cd_925_proof_of_evidence_of_simon_ancliffe.pdf)
- **[MEASURED] Michelin 2026 (Atlanta).** Pedestrian volumes stayed high "for hours rather than clearing in the typical 30-45 minutes after a stadium event" — [Michelin report](https://mobilityintelligence.michelin.com/wp-content/uploads/2026/09/MMI_MovingMillions-MajorEventsReport0926.pdf)
- **[GUIDANCE, secondary] Stadium design guide.** For a 60,000-seat venue, most of the crowd leaves within 20–30 min; target reaching transport or parking within 15–20 min; cites 109 and 73 p/(m·min) (unsourced secondary site) — [archgyan](https://archgyan.com/how-to-design-a-stadium/)
- **[ACADEMIC] Door/exit linearity caveat.** Research questions whether doorway flow scales linearly with width, so fixed per-metre rates may be optimistic — [NIST](https://www.nist.gov/node/633016)

### Inferences
- **Weidmann lookup table** (computed offline from the formula above, to embed as literal constants and interpolate linearly so no exp is needed at runtime):

  | ρ (p/m²) | 0.25 | 0.5 | 0.75 | 1.0 | 1.25 | 1.5 | 1.75 | 2.0 | 2.5 | 3.0 | 3.5 | 4.0 | 4.5 | 5.0 | 5.4 |
  |---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
  | v (m/s) | 1.339 | 1.298 | 1.191 | 1.058 | 0.927 | 0.807 | 0.700 | 0.606 | 0.452 | 0.331 | 0.234 | 0.156 | 0.092 | 0.037 | 0 |
  | J (p/m/min) | 20.1 | 39.0 | 53.6 | 63.5 | 69.5 | 72.6 | 73.5 | 72.7 | 67.7 | 59.5 | 49.2 | 37.5 | 24.7 | 11.2 | 0 |

  Agent speed: `v_i = v_free_i · v_W(ρ_local) / 1.34`, where `v_free_i` comes from the speed quantile table (Q7) and `ρ_local = (agents_in_cell × 10) / cell_area_m²`.
- **Gate and exit capacity.** `Exit flow [p/min] = f · W_eff`, with f = 66–82 p/(m·min) (Green Guide) or ≈ 73 (Weidmann peak). Clearance time for N people through total width W: `T_clear = N / (f · W)`.
  - 80,000 people leaving within the post-end peak through 40 m of effective exit width at 75 p/(m·min): 80,000 / 3,000 ≈ 27 min of saturated flow. 20 m gives ≈ 53 min.
  - In the agent sim, cap flow through each gate cell per 5-s step at `f · W / 12` people (= `f · W / 120` agents).
- **Night/fatigue/alcohol adjustment.** Multiply free speeds by 0.62–0.91, i.e. the 9–38% group slowdown from the intoxication study. A default factor of 0.85 for the post-03:00 crowd is a judgement value.
- **Site emptying.** With the Q1 CDF, gates are not the binding constraint unless total exit width is < ~25–30 m. The binding constraints will be the shuttle stop and the car-park exits (900 veh/h/lane). This matches festival experience: the queue is at the bus, not the gate.

### Gaps
- I could not retrieve a clean version of Fruin's original walkway and queueing LOS tables (A–F thresholds in p/min/m and m²/p for queues), only the HCM platoon-adjusted table. Queue-area LOS (space per person standing in a queue) remains unsourced here.
- The current Purple Guide's own egress flow figures were not retrieved; only the Green Guide's 82/66 were confirmed.
- No measured walking-speed distribution (m/s) for night-time festival crowds or intoxicated individuals was found.
- No published clearance time for a 40–100k festival site (as opposed to stadiums) was found.

---

## 5. Departure heatmap: how operators visualise egress and which metrics matter

### Takeaway
Operators monitor egress through:
- density and flow from CCTV/AI cameras;
- queue footprints in m² against holding capacity;
- per-vehicle "left-behind" shares and wait distributions;
- 15-minute speed and impact buckets on the road network;
- station × time heatmaps of post-event entries.

For NIBIRU, the departure view should combine a spatial density heatmap (people/m², coloured by Weidmann/HCM LOS bands) with a time-series of A(t), D(t) and Q(t) at the stop. Add per-boarding-group predicted wait, bus states (at bay, en route, returning) and cars still parked versus lot-exit capacity.

### Cited Findings
- **[MEASURED] AI camera density monitoring, MetLife 2026.** Real-time anonymised crowd-movement data from AI cameras measured pedestrian peak congestion against a pre-tournament benchmark: 16–28% below it in three matches, and 5% below it at the final — [NYU Tandon](https://engineering.nyu.edu/news/what-world-cup-taught-us-about-crowd-movement)
- **[GUIDANCE] FHWA PSE.** Daytona International Speedway used portable CCTV to monitor the pedestrian egress flow rate from the venue. Station volunteers monitor passenger queuing and loading/unloading times; bus operators report passenger volume, travel time and location. A "lot full" rule is used: `capacity − vehicle count − pipeline capacity = 0` — [FHWA PSE ch. 6](https://ops.fhwa.dot.gov/publications/fhwaop04010/chapter6.pdf)
- **[OFFICIAL] Queue footprints at Tottenham.**
  - Usable queue space at White Hart Lane station post-event: southbound 780 m², northbound 1,268 m², contingency 240 m².
  - Entry to the station is regulated so platforms don't overload, which pushes the queue outside into barriered lanes.
  - Contingency queue space is reserved for concerts and boxing, which have higher post-event queueing than football.
  - Source: [Movement Strategies proof](https://gat04-live-1517c8a4486c41609369c68f30c8-aa81074.divio-media.org/filer_public/3f/42/3f4274a4-9888-457c-826c-f354a6bc44dc/cd_925_proof_of_evidence_of_simon_ancliffe.pdf)
- **[ACADEMIC] Hajj model metrics.** Peak standing queue against the official 3,000 holding capacity (7,072–9,253 modelled). Platform density = queue / area (0.71–0.93 p/m² peak). Also first-train fill %, mean wait (16–20 min) and maximum wait (34–48 min) — [Smart Cities 2026](https://www.mdpi.com/2624-6511/9/9/139)
- **[ACADEMIC] MARTA metrics.**
  - Percentage left behind per train, average and standard deviation of waits, number of trains.
  - A **heat map of median post-game exit percentages by station** (Fig. 7).
  - Throughput curves from −40 to +80 min around the event end.
  - Source: [arXiv 2106.05359](https://arxiv.org/pdf/2106.05359v1.pdf)
- **[MEASURED] Michelin 2026.** Impact is measured per 15-minute bucket (largest % speed reduction vs baseline) by concentric zones (venue core, 1–3 mi, 3–9 mi), along with harsh-braking multiples (up to 10.3× normal) and time-to-recovery (<10% degradation) — [Michelin report](https://mobilityintelligence.michelin.com/wp-content/uploads/2026/09/MMI_MovingMillions-MajorEventsReport0926.pdf)
- **[ACADEMIC] Wi-Fi festival analytics.** Period/rhythm heatmaps of visitor counts per sensor; in/out cross-correlation to find dwell lags — [Petre et al. 2017](https://ada.liacs.nl/papers/PetEtAl17.pdf)
- **[GUIDANCE] FHWA shuttle user needs.** <5 min wait, a moving queue, weather protection, <¼ mile walk. These define natural service thresholds for colouring a queue indicator — [FHWA PSE ch. 6](https://ops.fhwa.dot.gov/publications/fhwaop04010/chapter6.pdf)
- **[VENDOR] Ticket Fairy.** Suggests time-stamped CCTV/drone footage to read the pacing of crowd departure — [Ticket Fairy](https://www.ticketfairy.com/blog/after-the-finale-managing-festival-egress-after-fireworks-and-night-headliners)

### Inferences
- **Spatial layer.** Grid density `ρ_cell = 10 · n_agents_cell / A_cell` [p/m²]. Bands: <0.5 free; 0.5–1.0 comfortable; 1.0–2.0 dense (Weidmann flow near maximum at 1.5–2.0); 2.0–3.5 congested; >3.5 critical, with speeds <0.25 m/s per the Weidmann table. Optional flow arrows: mean velocity vector per cell, or counts across gate lines per minute vs `f·W`.
- **Stop panel.** Stacked A(t) and D(t) curves; the shaded gap is the queue and its area is total waiting. Also show the current queue in people and in m² against the queue pen area, the predicted wait for the person joining now (`≈ Q / μ_current`, or the horizontal gap to the D(t) projection) and the left-behind share of the last bus.
- **Virtual queue panel.** For each boarding group: release time, status (waiting inside / walking / at stop / boarded), size vs seats, no-shows, standby fill, predicted physical wait.
- **Fleet panel.** Buses by state (staged, at bay, loading, en route, unloading, returning), bay occupancy, and ETA of the next empty bus.
- **Car panel.** Cars still parked, lot-exit queue (`cars wanting to leave − 900 veh/h/lane × lanes × t`), and estimated lot clearance time.
- **Time scrubber.** "Departure heatmap" as a time × zone matrix (rows = zones/gates/stop, columns = 5-min bins). This is analogous to MARTA's station × time heat map and Michelin's 15-min buckets.

### Gaps
- No public example was found of a festival operator's real-time egress dashboard layout or KPI list. The recommendations above are assembled from stadium, rail and Hajj practice.

---

## 6. Validation benchmarks for the model

### Takeaway
There is no single benchmark for a 100k night festival. Validate against a set of anchors:
1. **Curve shape:** ~65% of a stadium concert's egress in a 30-min window, bulk within 90 min (Tottenham 2022); 4–12% early leavers (MetLife 2026).
2. **Network peak timing:** 30–75 min after the end (Michelin 2026).
3. **Shuttle and rail throughput:** Glastonbury 70-seat buses every 5 min ≈ 800 pax/h; 180 coaches out in one day; MARTA ~7k riders over 9–11 trains with 4–7 min mean waits.
4. **Failure-case waits:** 1–3 h (Electric Castle 2022, Splendour 2016, Bluesfest 2016); Hajj rail max 42–102 min.

### Cited Findings
- **[MEASURED] Curve shape.** Tottenham GnR 2022: ~65% within the peak 30 min, contained within ~90 min, peak egress ≈ 3× ingress — [proof of evidence](https://gat04-live-1517c8a4486c41609369c68f30c8-aa81074.divio-media.org/filer_public/3f/42/3f4274a4-9888-457c-826c-f354a6bc44dc/cd_925_proof_of_evidence_of_simon_ancliffe.pdf)
- **[MEASURED] Early leavers.** 4% when competitive, 12% when decided early (MetLife 2026); second wave at +75 min when a ceremony follows — [NYU](https://engineering.nyu.edu/news/what-world-cup-taught-us-about-crowd-movement)
- **[MEASURED] Network peak.** 30–75 min after the end. Recovery 2–3 h after the peak in most cities; >6 h in NY/NJ — [Michelin 2026](https://mobilityintelligence.michelin.com/wp-content/uploads/2026/09/MMI_MovingMillions-MajorEventsReport0926.pdf)
- **[GUIDANCE] Clearance targets.** FIFA: everyone cleared within 90 min — [PMC8370835](https://pmc.ncbi.nlm.nih.gov/articles/PMC8370835/). Cerema: reach transport within 30–60 min — [Cerema](https://doc.cerema.fr/digitalCollection/DigitalCollectionAttachmentDownloadHandler.ashx?parentDocumentId=17053&documentId=19193&skipWatermark=true&skipCopyright=true)
- **[MEASURED] Shuttle/coach throughput.** Glastonbury 2022: Drop & Collect 70-seat buses every 5 min ≈ 800 pax/h peak with modest queues; 180 National Express coaches out on a single day (~12k pax); 60-bay coach station — [Transport Statement](https://docs.planning.org.uk/20221221/134/RN5B5SKPKE700/ga1i1pkk86fxvyux.pdf). Marlay Park 2026 city shuttle: 3,500 pax/night — [TMP](https://dlrcoco.citizenspace.com/planning/oel-marlay-park-concerts-2026/supporting_documents/appendix-3-draft-traffic-management-plan-v1pdf)
- **[MEASURED/ACADEMIC] Rail post-event waits.**
  - MARTA (2018–19): mean 3.8–7.2 min, std 2.8–4.7, some riders waiting up to three trains — [arXiv 2106.05359](https://arxiv.org/pdf/2106.05359v1.pdf)
  - Hajj 2026: observed max waits 42 / 45 / ~102 min at three stations; earlier season 127 / 74 / 62 min; model mean 16–20 min, max 34–48 min; all clear by 00:30 after a ~18:30 release — [Smart Cities 2026](https://www.mdpi.com/2624-6511/9/9/139)
- **[ANECDOTE] Festival shuttle failure cases.** Electric Castle 2022: queue from midnight, boarding at 05:30 after 2–3 h with 3 buses — [Actual de Cluj](https://actualdecluj.ro/electric-castle-ziua-3-toate-drumurile-au-dus-la-coada-participant-am-stat-mai-mult-la-coada-decat-in-festival-val-de-ironii-pentru-proasta-organizare/). Splendour in the Grass 2016: ~3 h — [Illawarra Mercury](https://www.illawarramercury.com.au/story/4049406/splendour-in-the-grass-festival-goers-forced-to-wait-three-hours-for-buses/)
- **[MEASURED] Festival dwell lag.** TT Assen: ~4 h city in→out lag; ~50 min at stages — [Petre et al. 2017](https://ada.liacs.nl/papers/PetEtAl17.pdf)
- **[ACADEMIC] Staggering trade-off.** +5% egress time gave −35% peak density (lab scale) — [PMC7813256](https://pmc.ncbi.nlm.nih.gov/articles/PMC7813256/)

### Inferences
**Suggested validation checks for the sim** (pass bands are judgement values derived from the anchors above):
1. Share of on-site people who have left the festival gates by +30 / +60 / +90 min ≈ 55–65% / 75–85% / 85–92% of the night's leavers. The CDF should be reproduced within sampling noise of ±1–2 pp at 10k agents.
2. Peak gate flow ≤ 82 p/(m·min) × gate width.
3. Without VQ: maximum stop wait 45–75 min, mean 20–35 min, and a peak physical queue of several thousand people (calibrate fleet and bays with the λ/μ formula in Q2).
4. With VQ: mean physical wait at the stop ≈ `t_buffer` (≤10–15 min), maximum ≲ one headway + buffer. The physical queue stays ≲ 1–2 bus loads per bay. Total "time until on a bus" should **not** be shorter than without VQ if fleet throughput μ is unchanged: a virtual queue redistributes waiting into the festival, it does not create capacity. This is a key sanity check, and it is implied by Newell (D(t) is unchanged when μ binds).
5. Car-park clearance consistent with 900 veh/h/lane × exit lanes.
6. Determinism: identical A(t) and D(t) across machines for the same seed (only + − × ÷ √ and table interpolation).

### Gaps
- No public measured clearance time or shuttle wait distribution exists for a 40–100k European night festival with a timed shuttle/virtual queue system, so there is no direct "with VQ" benchmark.
- Glastonbury's coach departures span a whole Monday, not a 03:00 surge, so they only bound throughput, not the curve.

---

## 7. Representing stochastic parameters as quantile tables

### Takeaway
Published distributions that can be turned into quantile tables offline:
- walking speed: lognormal, median 1.0 m/s, σ = 0.30 (Hajj 2026); Weidmann free speed 1.34 m/s;
- the departure CDF anchors (Q1);
- dwell constants (Levinson, TCQSM).

No published distributions were found for virtual-queue no-shows or lateness. Represent them as tunable scenario tables bracketed by the 9% illustrative patent figure. Compute every table offline (exp/log allowed there), embed the values as literal constants, and sample by seeded uniform → linear interpolation (+ − × ÷ only).

### Cited Findings
- **[ACADEMIC] Walking speed.** Lognormal, median 1.0 m/s, σ = 0.30. Travel-time CDF is lognormal with median `d / (60 · v_med)` minutes and shape σ (Eq. 1) — [Smart Cities 2026](https://www.mdpi.com/2624-6511/9/9/139)
- **[ACADEMIC] Free speed and density dependence.** Weidmann v_f = 1.34 m/s, γ = 1.913, ρ_max = 5.4 — [arXiv 1512.01426](https://arxiv.org/pdf/1512.01426)
- **[ACADEMIC] Dwell constants.** Levinson 5 s + 2.75 s/p; TCQSM 2003 3.5 s (smart card), 4.2 s (mag stripe), ±0.5 s for crowding; Guenthner & Sinha 3–5 s/p — [QUT 2013](https://eprints.qut.edu.au/63224/18/Modelling_Busway_Station_Dwell_Time_Using_Smart_Cards.pdf)
- **[MEASURED] Early-leaver share.** 4–12% — [NYU 2026](https://engineering.nyu.edu/news/what-world-cup-taught-us-about-crowd-movement)
- **[VENDOR/patent] No-show.** 9% illustrative; predicted from time of day, weather and history — [US12026643B2](https://patents.google.com/patent/US12026643)
- **[ACADEMIC] Group effects.** Intoxication slows groups 9–38% — [Discover](https://discovermagazine.com/science-shows-how-you-walk-when-youve-had-one-too-many-28164). Larger groups are more common during festivals — [Petre et al. 2017](https://ada.liacs.nl/papers/PetEtAl17.pdf)

### Inferences
- **Walking-speed quantile table** (lognormal, median 1.0, σ = 0.30; computed offline as `exp(0.30·z_p)`):

  | p | 0.05 | 0.10 | 0.25 | 0.50 | 0.75 | 0.90 | 0.95 |
  |---|---|---|---|---|---|---|---|
  | v_free (m/s) | 0.611 | 0.681 | 0.817 | 1.000 | 1.224 | 1.469 | 1.638 |

  Add end points such as p = 0 → 0.45 and p = 1 → 1.9 as truncation (judgement), so the inverse-CDF is bounded. Optionally multiply by a night factor of 0.85 (Q4). Because 1 agent = 10 people walking as a group, the group speed is roughly the slowest member's. A defensible simplification is to use the 25th–50th percentile band for agents, or to shift the median to ~0.9 m/s. This is an inference; no source for group-of-10 speeds was found.
- **No-show table for VQ boarding groups** (scenario, unsourced; bracket 0–20% around the 9% patent example):

  | p | 0.1 | 0.5 | 0.9 |
  |---|---|---|---|
  | p_ns | 0.04 | 0.09 | 0.18 |

  Sample per group per night, or per agent as a Bernoulli via the seeded uniform `u < p_ns`.
- **Lateness relative to release** (`t_react`; scenario, unsourced): 10% at 0 min, 50% at 3 min, 80% at 7 min, 95% at 15 min, 100% at 30 min. With release ~15 min before the bus and a 3–8 min walk, ~5–10% of group members miss their bus and go to standby. This is the knob that makes "with VQ" realistic rather than perfect.
- **Departure-time table** is given in Q1.
- **Boarding time per passenger** (per door channel): 10% at 2.2 s, 50% at 2.9 s, 90% at 4.2 s, 100% at 6.0 s (judgement spread around Levinson 2.75 s, TCRP 2.7 s and TCQSM 3.5–4.2 s).
- **Sampling recipe** (deterministic): `u = rng.next() / 2^32`, find bracketing quantiles `(p_j, x_j)` and `(p_{j+1}, x_{j+1})`, return `x_j + (u − p_j) · (x_{j+1} − x_j) / (p_{j+1} − p_j)`. Store tables as integer milli-units if cross-machine float rounding is a concern. All operations stay within + − × ÷.
- **Agent scaling.** With 1 agent = 10 people, boarding must handle partial agents: a 50-seat coach = 5 agents. Use seat counts that are multiples of 10, or track a fractional remainder carried to the next bus. Boarding time per agent = 10 × t_b / n_channels.

### Gaps
- No published empirical distribution was found for:
  - festival-goer lateness to a notified shuttle slot;
  - virtual-queue no-shows at events (only theme-park patents);
  - after-midnight walking speeds.
- The lateness and no-show tables above are explicitly scenario assumptions and should be presented as such in the app or report.
