# How festival audiences behave over an evening (measured data for an agent-based festival simulation)

Evidence labels used throughout:
- **[MEASURED]**: sensor, GPS, Bluetooth, accelerometer or survey data from a named event.
- **[OFFICIAL]**: organiser or authority figures (attendance, capacities, app downloads).
- **[GUIDANCE]**: regulatory or safety guidance (Purple Guide, Green Guide, council summaries).
- **[VENDOR]**: ticketing, cashless or toilet-hire vendor claims and rules of thumb. These have no published dataset behind them.
- **[ANECDOTE]**: journalism or fan forums.

Overall finding: peer-reviewed festival tracking studies with *numbers on evening dynamics* are rare. They are mostly 2008–2013 Bluetooth/GPS pilots, and most of them report method and adoption rather than arrival curves, dispersal times or "who stays at the barrier". Many key simulation parameters (main-stage emptying time, share staying after the headliner, changeover movement) have **no measured public source**. They are listed under Gaps, and the Inferences give modelling assumptions clearly labelled as such.

## 1. Arrival curves and gate throughput

### Takeaway
No public dataset of hourly arrival curves for a music festival turned up. The only "share arriving per hour" figure is a vendor rule of thumb: 60–70% within the first hour of gates opening for day festivals and first days. Cashless/POS data put the busiest trading hour between 18:00 and 22:00, which is indirect evidence that occupancy peaks in the evening. Gate throughput per lane is well bracketed: about 200–500 people/h per lane with bag search, 600–900/h for RFID or tripod turnstiles, and 660/h as the stadium turnstile ceiling.

### Cited Findings
- [VENDOR] "It's common for 60–70% of attendees to arrive within the first hour of gates opening, especially for day festivals or the first day of multi-day events." No dataset is published. — [Ticket Fairy blog](https://www.ticketfairy.com/blog/what-most-festivals-get-wrong-about-ticketing-admissions-and-how-to-get-it-right)
- [VENDOR] Lane-sizing rule: about one scanning lane per 300 attendees expected to arrive per hour. — [Ticket Fairy blog](https://www.ticketfairy.com/blog/what-most-festivals-get-wrong-about-ticketing-admissions-and-how-to-get-it-right)
- [VENDOR] Capacity planner: 300–500 people/h per lane is "realistic with bag checks; 600+ is aggressive". — [Ticket Fairy capacity calculator](https://www.ticketfairy.com/tools/festival-capacity-calculator.md)
- [GUIDANCE] The Green Guide (Guide to Safety at Sports Grounds, DCMS 2008, p.61) sets an upper limit of 660 persons/hour through a single turnstile. A UK crowd-management study notes this has limited application to non-turnstile festival entry. — [Working With Crowds (study of controlled ingress at non-turnstile UK events)](https://www.workingwithcrowds.com/study-effectiveness-measurements-management-processes-controlled-customer-ingress-non-turnstile-events-based-united-kingdom/)
- [VENDOR] RFID gates: 600–900 scans/h per lane when well configured. — [Intellitix blog](https://www.intellitix.com/blog/f8m9d3gagzbbhgbp7dr9gtdew82hh2)
- [VENDOR] Tripod turnstile lane: 600–900 people/h under ideal conditions. Full-height turnstile lanes: 300–500/h. — [2M Technology](https://www.2mtechnology.net/container-turnstiles-events/)
- [VENDOR] QR scanning with a competent operator gives about 300–400/h per lane, falling to about 200/h per lane with bag searches. This attribution comes from a search summary of UK ticketing blogs; I did not open the page. — [tickts.co.uk](https://tickts.co.uk/blog/how-to-manage-event-queues-entry-flow)
- [VENDOR] Ticket systems count only the gate (one admission per ticket). On-site occupancy needs zone counting (Wi-Fi/LiDAR). In practice, scan data gives arrivals but not who is still inside. — [Bumbee Labs](https://bumbeelabs.com/customer-types/festivals/); hourly scan reports (check-ins and check-outs per hour) are a standard ticketing export — [ShowClix](https://blog.showclix.com/did-you-know-ticket-scans-by-hour-reports/)
- [VENDOR] About two out of three event days had their highest sales hour between 18:00 and 22:00, and the busiest hour generated about 17% of the day's sales (Ronin POS analysis of festival days). — [Ronin POS](https://www.roninpos.com/post/two-critical-festival-pressure-points-and-four-more-operators-should-plan-for-1)
- [VENDOR/OFFICIAL] Wantij Live (NL): peak hour on Saturday was 22:00, with 7,842 orders (cashless provider's published case figure). — [Fastlane](https://www.fastlane.events/en/cashless)
- [OFFICIAL] UNTOLD 2026 (Cluj, 6–9 Aug): perimeter access 16:00–05:00 daily; wristband pick-up 15:00–03:00. No published hourly entry counts. — [Știri de Cluj](https://www.stiridecluj.ro/untold-festival-cluj/untold-x-cel-mai-mare-festival-din-inima-clujului-bate-la-usa-ce-trebuie-sa-stii-despre-acces-bratari-program-si-interdictii); [Stiripesurse program 2026](https://www.stiripesurse.ro/program-untold-2026-cluj-artist-sting-bilete-ore-acces_3909496)

### Inferences
- The simulation's current "uniform arrivals 20:00–21:45" is unrealistic in two ways:
  1. Real arrivals are front-loaded at gate opening (vendor claim) with a second rise before the headliner.
  2. Throughput is capped per lane.

  A more defensible model is an arrival rate λ(t) shaped like a skewed bump: an initial gate-opening surge, then a plateau, then a smaller pre-headliner wave that ends about 30–60 min before the headliner. Clip it by gate capacity (n_lanes × 300–500/h with search), so that queues form outside.
- For ~100k visitors, keeping a 1.75-h entry window would need about 100,000 / 1.75 h / 400 per lane-hour ≈ 140 lanes. Real festivals open gates hours earlier, so the entry window in the model should be widened (e.g. gates at 16:00, as at UNTOLD).
- POS peaks between 18:00 and 22:00, and Wantij Live's peak at 22:00, suggest that on-site occupancy (and bar load) peaks around 21:00–23:00 at evening-headliner festivals. This is consistent with the current headliner timing at 23:00 in the simulation.

### Gaps
- No peer-reviewed or organiser-published hourly "share of the day's visitors inside" curve was found for any festival (Glastonbury, Roskilde, Sziget, Tomorrowland, UNTOLD, Electric Castle, Neversea searched). Wi-Fi occupancy projects at Roskilde (DTU "Track Safe", Food Court, 2016) published no figures. — [DTU Roskilde Track Safe](https://roskilde.dtu.dk/english/projects/projects-2016/track-safe)
- No measured data on how the arrival rate rises specifically before a headliner. The cashless "spike 30–45 min before main stage" (see section 6) is the closest indicator, and it is a vendor claim.
- Romanian press gives access hours and total attendance for UNTOLD, but no gate-scan curves.

## 2. Departure: when people leave, and dwell time

### Takeaway
No measured departure curve (share leaving before, during or after the headliner, or at close) was found for any festival. The evidence consists of an industry quote that at very large events many leave during the first songs of the headliner, planning blogs saying some leave right after the headliner while others stay for late sets, and one GPS/accelerometer study showing that festival-goers spend most of their on-site time standing or sitting. The simulation's "nobody leaves before the end" is contradicted qualitatively, but not quantified, by available sources.

### Cited Findings
- [ANECDOTE/INDUSTRY QUOTE] Variety (2022, on festival time slots) quotes an industry source: at very large events with parking/rideshare limits, many people leave during the first few songs of the headliner. The article is paywalled; this is from the search snippet only, not verified in full text. — [Variety](https://variety.com/2022/music/news/coachella-festival-time-slot-set-time-1235233195/)
- [VENDOR] "Those eager to beat traffic can leave right after the headliner, while others stay dancing, naturally staggering the egress." — [Ticket Fairy, After the Finale](https://www.ticketfairy.com/blog/after-the-finale-managing-festival-egress-after-fireworks-and-night-headliners)
- [VENDOR] An egress planning article gives only hypothetical numbers: a headliner ends at 23:00 with a surge by 23:05; stage end times should be staggered by 10–15 min (body text) or 10–20 min (FAQ); post-show attractions should stay open 30–60 min after the main stage closes. The one named case is Ultra Music Festival Miami 2019, where "over 50,000 people tried to leave all at once" after the final act (reported, citing the Miami Herald). — [Ticket Fairy, Modeling the 11:05 p.m. crunch](https://www.ticketfairy.com/blog/festival-egress-at-scale-modeling-the-1105-p-m-crunch)
- [VENDOR] Secondary stages should close about 15–30 min before or after the headliner, to stagger the outflow. — [Ticket Fairy, Post-event egress planning](https://www.ticketfairy.com/blog/post-event-egress-planning-clearing-festival-crowds-safely-and-efficiently)
- [MEASURED] Glastonbury (year not stated in the paper; IJERPH 2019), n = 22 attendees wearing an ActiGraph GT3X+ accelerometer and an i-gotU GPS logger for the six-day festival. Per-day means:
  - distance 11.01 km (range 7.84–14.09);
  - 15,661 steps;
  - "moving time" 11 h 28 min (range 6:50–14:26);
  - mean moving speed 0.80 km/h;
  - sedentary 612 min, light activity 500 min, moderate 136 min, vigorous 18 min (MVPA 155 min/day).

  The peak days were Saturday (13.82 km, 19,682 steps, 203 MVPA min) and Sunday (13.50 km, 20,013 steps). — [Putting the Boom, Boom, Boom into Physical Activity and Health, IJERPH 16(12):2105](https://www.mdpi.com/1660-4601/16/12/2105)
- [MEASURED] Biathlon World Championships 2008, Östersund (not a music festival). GPS tracking combined with questionnaires and aerial photos of the arena taken every minute. Visitors spent 59.4% of recorded time inside the stadium/arena. Queues at food stalls were noted. This comes from the abstract/snippet; the full text was not accessed. — [Pettersson & Zillinger 2011, Tourism Geographies 13(1), via ResearchGate](https://www.researchgate.net/publication/233078587_Time_and_Space_in_Event_Behaviour_Tracking_Visitors_by_GPS); [Lund University record](https://lup.lub.lu.se/record/3bde5953-c31b-4859-a756-73edc72c58e5)
- [MEASURED] Roskilde (2011 edition, Bluetooth): one cluster of 392 participants attended concerts only on the last day (3 July, "major bands performing"), and another of 352 attended other days but not that day. The population present differs by day, including one-day guests: 20,000 one-day guests among ≥130,000 people present. — [Larsen et al., Crowds, Bluetooth, and Rock'n'Roll, arXiv:1306.3133](https://arxiv.org/abs/1306.3133)

### Inferences
- **Modelling assumption, not measured:** realistic dynamics would include
  - a trickle of departures throughout the evening (families, day-ticket holders, people with transport constraints);
  - a visible exodus starting during the headliner's last third (transport/parking avoidance);
  - a large wave in the 0–30 min after the headliner ends;
  - a residual population that stays for late sets or afters.

  The relative sizes are unknown and should be exposed as tunable parameters, not hard-coded.
- The Glastonbury figure of 0.80 km/h mean moving speed over 11.5 h of "moving time", plus ~10 h/day sedentary, implies that most time on site is spent standing or sitting, not walking. Agents in the simulation should spend long stationary spells, and should not re-decide every 3–8 minutes.

### Gaps
- No measured share of visitors leaving before/during/after the headliner or at close, for any festival. Transport-operator egress data (shuttle/train counts by 15 min) was searched for but not found in public form.
- No measured dwell time per visitor per day for an evening festival. The Glastonbury study gives activity minutes, not on-site hours.

## 3. Stage behaviour: build-up, front-row camping, who stays after a set, emptying time, changeovers

### Takeaway
Measured evidence is thin. The Roskilde Bluetooth study (2011) found that many festival-goers tend to stay around one particular stage rather than moving around. It defined "attending a concert" as being detected from 10 minutes before the start to 1 h 45 after the start, which is a researcher assumption, not a measurement. Front-row "camping" for hours before a headliner is documented journalistically: about 100 people were already at the front of the main stage when gates opened at noon, and one fan planned to stay 9 hours (Boston Calling 2018, Eminem headliner). No source measures the share of a crowd that stays after a set, or how fast a main stage empties.

### Cited Findings
- [MEASURED] Roskilde (Bluetooth, 33 scanners, 8 days):
  - 1,204,725 observations of 8,534 unique devices, i.e. ≥6.5% of the population;
  - scanners around the Orange Stage each detected >4,000 unique devices;
  - conclusion: "many people are not willing to move around the festival area – instead participants tend to spend much of their time around a particular stage."

  — [Larsen, Sapiezynski, Stopczynski, Mørup, Theodorsen, arXiv:1306.3133 (Sunbelt 2013)](https://arxiv.org/abs/1306.3133)
- [MEASURED/METHOD] The same study counted a device as "at a concert" if detected between 10 min before the scheduled start and 1 h 45 min after it. This is an analysis window chosen by the researchers, not an observed arrival profile. — [Larsen et al., arXiv PDF](https://arxiv.org/pdf/1306.3133)
- [OFFICIAL] Roskilde stage capacities in the same study:
  - Orange 60,000+;
  - Arena 17,000;
  - Cosmopol 6,000;
  - Odeon 5,000;
  - Pavilion 2,000;
  - Gloria 1,000.

  The main grounds are about 0.2 km² with 6 stages; the campsite is about 1 km². — [Larsen et al.](https://arxiv.org/pdf/1306.3133)
- [ANECDOTE] Boston Calling 2018, Sunday (Eminem headlining): about 100 people had already staked out front-row spots at the main stage when gates opened at noon. One fan intended to stay at the front for about nine hours, bringing protein bars and staying hydrated. Two others arrived 2 h before gates and expected about a 3-hour wait for an early act (Pond). — [WTBU / Boston University](https://sites.bu.edu/wtbu/2018/06/12/listen-boston-calling-2018)
- [ANECDOTE] Fan-forum advice: to end up near the front for a festival headliner you "can usually get away with hanging back until about 45–60 mins before the headliner". — [Steve Hoffman forums](https://forums.stevehoffman.tv/threads/anyone-ever-gotten-to-the-front-at-a-festival-headliner.1172426/)
- [VENDOR/GUIDE] For headliners at major festivals (e.g. Coachella, Lollapalooza), people camp at the main stage for hours and sit through other acts to hold their spot. This is a general guide, not a reported event. — [eathealthy365 concert-arrival guide](https://eathealthy365.com/how-early-should-you-arrive-for-a-concert-an-expert-guide/)
- [ANECDOTE] Ottawa Bluesfest 2017: early-arriving fans had camped for "prime territory at the front of the stage", and a crush occurred when the Migos set began. — [Ottawa Citizen via PressReader](https://www.pressreader.com/canada/ottawa-citizen/20170714/281543700969114)
- [VENDOR] Staggering stage end times by 10–30 min is the standard recommendation to spread outflow. This is opinion, not measured effect. — [Ticket Fairy, 11:05 crunch](https://www.ticketfairy.com/blog/festival-egress-at-scale-modeling-the-1105-p-m-crunch); [Ticket Fairy, post-event egress](https://www.ticketfairy.com/blog/post-event-egress-planning-clearing-festival-crowds-safely-and-efficiently)
- [MEASURED, non-music] At the Östersund Biathlon WCh 2008, 59.4% of tracked visitor time was spent inside the arena, i.e. at the "main attraction". — [Pettersson & Zillinger 2011](https://www.researchgate.net/publication/233078587_Time_and_Space_in_Event_Behaviour_Tracking_Visitors_by_GPS)

### Inferences
- **Who stays after the headliner (modelling assumption):** the owner's observation is supported qualitatively by the "stage loyalty" finding from Roskilde and by documented barrier camping. A defensible split is three agent types at set end:
  - (a) "barrier holders" near the front, waiting for the next act on the same stage, who stay;
  - (b) "resters" who sit or stay because moving costs more than the benefit;
  - (c) "leavers", subdivided into exit-bound, food/drink-bound, and other-stage-bound.

  No source gives the proportions. They must be tunable, and could be calibrated by an owner's eye estimate or by video/drone counts if available.
- The simulation's assumption that "almost everyone leaves within ~4 minutes" is the part most at odds with the evidence of stickiness. A gradual outflow over 15–30 min is more consistent with planners' advice to keep post-show attractions and staggered sets running for 15–60 min. That advice is opinion, but it is built on observed crowd behaviour.
- "Strong set holds its crowd from 20 min before start": anecdotes suggest a much wider spread for headliners. Front-row fans arrive hours before, the "near front" crowd about 45–60 min before, and the bulk shortly before start. Researchers at Roskilde used −10 min as the start of the attendance window. A build-up that rises over 60–90 min with a steep final 15–20 min would be closer to the anecdotal picture.
- Changeovers: with Roskilde-style stickiness, many people stay through a changeover rather than leave. The changeover is the main window for bar/toilet trips (see section 6, NOQ's 30–45 min pre-show bar spike).

### Gaps
- No measured "share of a headliner crowd that stays at the stage after the set" for any festival.
- No measured time to empty a main stage area after a set. Searches returned only planning blogs. Green Guide/Purple Guide egress flow rates per metre of exit width would allow a physical lower bound, but I did not retrieve the exact values in this session.
- No measured crowd build-up curve (minutes before start versus share of eventual crowd) for any festival set.
- No measured data on how changeover length affects movement between stages.
- The Roskilde 2012 Springsteen show is often discussed, but the Larsen et al. dataset is the 2011 edition (last day 3 July). It has no per-concert attendance curves in the text, so no headliner build-up/decay figures could be extracted.

## 4. Movement between areas: tracking studies

### Takeaway
Tracking studies agree that festival-goers are less mobile than a "re-decide every few minutes" model implies:
- **Roskilde 2011 (Bluetooth):** people cluster around one stage, and band popularity explains little of who attends.
- **Glastonbury (GPS + accelerometer, n = 22):** about 11 km walked per day, at a 0.8 km/h average moving speed.
- **Biathlon WCh 2008 Östersund (GPS):** visitors spent about 60% of their time at the main attraction.
- **Zakrisson & Zillinger (2012):** follow-up work across events found three recurring movement types: main-attraction visitors, wanderers and specialists.

Mysteryland (GPS, 109 visitors) and Ghent Festivities (Bluetooth) produced tracking datasets, but their stage-choice numbers were not retrievable.

### Cited Findings
- [MEASURED] Roskilde 2011, Bluetooth: Pearson correlation between band popularity (log Last.fm playcount) and the number of unique devices at the concert was ρ = 0.25 on small stages (p = 0.03), 0.04 on medium (p = 0.86) and 0.34 on big (p = 0.009), i.e. "a small (if any) positive correlation". The authors conclude that the allocation of artists to stage and day is crucial, and that country of origin of the band matters for people who do move between stages. No genre-fan clusters were found. — [Larsen et al., arXiv:1306.3133](https://arxiv.org/pdf/1306.3133)
- [MEASURED] Roskilde 2011 audience profile: average age 23; 54% women; 22% first-timers; 80% from Denmark. Population composition: 77,500 festival guests, about 30,000 volunteers, 20,000 one-day guests, 3,000 artists and 3,000 press, so ≥130,000 present over 8 days. — [Larsen et al.](https://arxiv.org/pdf/1306.3133)
- [MEASURED] Glastonbury, GPS/accelerometer, n = 22: 66.08 km total over 6 days, 11.01 km/day. Heatmaps show the highest dwell around the Pyramid Stage, Dance Village and SE Corner (qualitative only). — [IJERPH 2019](https://www.mdpi.com/1660-4601/16/12/2105)
- [MEASURED] Mysteryland (NL dance festival, ~60,000 visitors): 109 visitors carried GPS trackers and filled in a survey. The authors (Daamen, Kinkel, Duives, Hoogendoorn, TRB 2017) conclude that GPS plus survey is useful for studying stage and facility use. Results were not retrievable (403). — [TU Delft repository](https://repository.tudelft.nl/record/uuid:17ba7101-30fa-4dee-be68-53f54f134e6c). A related TU Delft piece notes they logged which stages were visited, in what order and for how long, and studied flows over the single bridge linking the north and south parts of the site; no numbers are published there. — [TU Delft story](https://tudelft.nl/en/ceg/research/stories-of-science/real-time-data-collection-at-mysteryland)
- [MEASURED] Ghent Festivities (Gentse Feesten, 10 days, ~1.5 M visits): Bluetooth tracking yielded about 150,000 trajectories in the 2010 edition, roughly 10% of visitors. The papers report visitor counts, share of returning visitors, flow maps and several distinct visitor profiles (Versichele et al., Applied Geography 32, 2012). Figures are from abstracts via search; full texts were not checked. — [Research portal (Ghent)](https://researchportal.be/en/node/153731); [CORE PDF](https://core.ac.uk/download/55782531.pdf)
- [MEASURED/OFFICIAL] Züri Fäscht 2013 (Zurich, 3 days, >2 million visitors per the city; SRF reports 2.3 M): the official app with background GPS was downloaded about 55,000 times, with 27,000 active users (SRF; police report about 54,000 downloads). It produced crowd-density heatmaps, e.g. Friday 5 July 2013 at 21:00. Since 2016 such data have been used operationally for security coordination at the festival. — [SRF](https://www.srf.ch/news/mehr-sicherheit-dank-app-crowd-management-am-zueri-faescht); [Stadt Zürich final report](https://www.stadt-zuerich.ch/misc/de/mitteilungsarchiv/medienmitteilungen/2013/07/zueri-faescht-2013--vorwiegend-positive-schlussbilanz-.html)
- [MEASURED] The related EPJ Data Science work (Lord Mayor's Show, London) found that pedestrian walking speed depends on crowd density, with a density-dependent upper speed limit. This allows density to be estimated from a small tracked subset. — [Wirz et al., EPJ Data Science 2013](https://epjds.epj.org/articles/epjdata/abs/2013/01/13688_2012_Article_17/13688_2012_Article_17.html)
- [MEASURED, non-music] A follow-up across four tracking cases, including two events, found three recurring movement patterns: "Main attraction visitors", "Wanderers" and "Specialists" (Zakrisson & Zillinger 2012, Current Issues in Tourism). — [Lund University publication listing](https://ses.lu.se/en/malin-zillinger/publication/ab60ee9b-1d86-43d1-97fc-82e9bde8811b)

### Inferences
- Popularity-only choice (attraction ÷ (1 + d/250 m)) is weakly supported: at Roskilde, popularity barely predicted attendance. Better predictors were stage/area loyalty, day and the visitor's personal profile. The model should add:
  - (1) a strong inertia term, i.e. a cost to switching stage;
  - (2) heterogeneous agent types, following the three Zillinger movement patterns: a minority of "wanderers" who sample many zones, a majority anchored to one main area, and "specialists" who follow specific acts;
  - (3) longer decision intervals, re-deciding mainly at set boundaries rather than every 3–8 min.
- The Glastonbury figures (≈ 11 km/day; ≈ 11.5 h "moving time" at 0.8 km/h) imply that most "moving" is slow milling within areas rather than purposeful transits. For an evening model, perhaps 2–4 km of walking over 4–5 hours is plausible. This is an extrapolation, not a measurement.

### Gaps
- No study found reports "number of zone visits per evening" or a time split (stages / food / bar / walking / resting) in percentages for a music festival. The Mysteryland and Ghent papers may contain such numbers, but their full texts were not reachable.
- No public tracking findings were found for Sziget, Tomorrowland, Lowlands, Pukkelpop, Coachella, UNTOLD, Electric Castle or Neversea. (I could not locate "Danish Smart Festival" studies beyond the Roskilde/DTU work.)

## 5. Groups

### Takeaway
Most festival-goers attend in small groups of 2–4. Survey means are about 3. The only measured proxy for "one person pays for others" is a 2026 South African music-festival study: respondents were financially responsible for 1.69 people on average, with a mean group of 3.08. Bluetooth co-location at Roskilde showed mostly pairs and triangles moving together.

### Cited Findings
- [MEASURED, survey] Music festival, South Africa (2026 study, 320 respondents): average travel group size 3.08; respondents financially responsible for 1.69 people on average. The source attribution comes from a search summary; the journal article listed was JHTI 2025-0470, and I did not open the full text. — [Journal of Hospitality and Tourism Insights](https://doi.org/10.1108/JHTI-04-2025-0470)
- [MEASURED, survey] Ticketmaster UK State of Play (2019): 55% usually attend festivals/gigs with 2–4 friends; 15% with just 1 person; 8% alone. — [Digital Music News](https://www.digitalmusicnews.com/2019/06/24/ticketmaster-uk-state-of-play/)
- [MEASURED, survey] Gigantic UK festival survey (2019, about 3,020 respondents): 45% attend in groups of 1–3; 38% in groups of 4–6; 12% in groups of 7 or more. — [Pollstar](https://news.pollstar.com/2019/11/19/greenfield-festivals-still-fan-favorites-gigantic-u-k-festival-survey-findings/)
- [MEASURED, survey] Montana Folk Festival 2023: average travel group 2.23 people (visitor spending survey). — [Univ. of Montana ITRR](https://scholarworks.umt.edu/cgi/viewcontent.cgi?article=1454&context=itrr_pubs)
- [MEASURED] Roskilde 2011 Bluetooth co-location: with strict criteria (detected within 10 min and about 10 m of each other in ≥50% of observations, at ≥3 locations), 574 of 5,339 retained devices formed 448 directed links. These were mostly pairs, triangles and small structures, "people moving around together". This is far above a shuffled baseline (μ = 5 nodes, 3 edges). — [Larsen et al.](https://arxiv.org/pdf/1306.3133)

### Inferences
- Agents should be spawned in groups, with sizes drawn from a distribution with mean ≈ 3 (e.g. P(1) ≈ 8–10%, P(2) ≈ 15–20%, P(3–4) ≈ 45–50%, P(5+) ≈ 20–25%), adapted from the UK surveys.
- That only ~11% (574/5,339) of Roskilde devices passed the strict "moves together" test suggests groups split often, or that companions' phones were not discoverable. The figure cannot distinguish the two. A model with groups that split for side trips (bar, toilet) and regroup at a stage is consistent with this but not proven by it.
- "Financially responsible for 1.69 people" hints that a buyer covers roughly 1.7 people on average. In a bar model, one queueing agent could serve about 1.5–2 group members. This is an inference from a travel-spending variable, not from bar data.

### Gaps
- No measured data on how often festival groups split during an evening, or how long they spend apart.
- No cashless data found on items per transaction or the share of rounds bought for groups.

## 6. Other needs that move people: toilets, food/drink, merch, charging, top-up

### Takeaway
Toilet provision standards are well documented (Purple Guide: ~1 per 100 women, 1 per 500 men plus 1 urinal per 150 men for events with 6+ hours of gate opening; tighter where alcohol is served). Visit frequency is only a vendor rule of thumb: 2–3 visits per person per full day, and about 1 per hour for beer drinkers. Bar demand peaks before main-stage sets (vendor: spike 30–45 min before) and is concentrated: about 50% of bar revenue falls in the 2 h around the peak, and the peak hour holds about 17% of daily sales. No measured data was found for merch, phone-charging or cashless top-up visit rates.

### Cited Findings
- [GUIDANCE] Purple Guide baseline: about 1 toilet per 100 women and 1 per 500 men, plus 1 urinal per 150 men. More female than male toilets are needed. — [The Purple Guide – Sanitation](https://www.thepurpleguide.co.uk/sanitation). The ratios apply to events with gate opening times of 6 hours or more (council summary). — [Pembrokeshire County Council](https://www.pembrokeshire.gov.uk/faq-planning-your-event/how-many-toilets-do-i-need-to-provide-for-my-outdoor-event)
- [GUIDANCE] For events where alcohol and food are consumed in quantity: 1 per 75 women, 1 per 400 men plus 1 urinal per 100 men. — [Dover District Council](https://dover.gov.uk/Community/EventPlanning/A-Z/SanitaryFacilities.aspx). The Purple Guide recommends assuming a 50:50 male/female split. — [Aberdeen City Council](https://www.aberdeencity.gov.uk/media/9612)
- [VENDOR] Ticket Fairy: at least 1 toilet per 100 attendees for events up to ~6 h without alcohol; 1 per 50–75 for all-day/multi-day festivals. — [Ticket Fairy sanitation planning](https://www.ticketfairy.com/blog/sanitation-and-portable-toilet-planning-for-festivals)
- [VENDOR] "Around 2 to 3 toilet visits per person over a full event day, more where alcohol is served"; "festival attendees drinking beer will visit restrooms approximately once per hour"; festivals with a bar planned at about 1 toilet per 35–40 people; units serviced after about 200–300 uses. These are toilet-hire vendor guides; the exact page attribution comes from the search summary. — [Loo Locator event toilet calculator](https://www.loolocator.co.uk/guides/event-toilet-calculator/); [PortaPottyDelivery festival guide](https://www.portapottydelivery.com/blog/festival-portable-toilet-rental-guide/)
- [VENDOR] Alcohol sales "typically spike about 30–45 minutes before main stage performances" (POS analytics vendor; data not named). — [NOQ](https://noqgroup.com/resources/news-and-insights/festival-spending-habits-insights-from-pos-data)
- [VENDOR] Roughly 50% of bar revenue is concentrated in the 2 hours around the peak. — [Ticket Fairy bar revenue calculator](https://www.ticketfairy.com/tools/bar-revenue-calculator)
- [VENDOR] Busiest hour ≈ 17% of the day's sales; ~2/3 of event days peak between 18:00 and 22:00. — [Ronin POS](https://www.roninpos.com/post/two-critical-festival-pressure-points-and-four-more-operators-should-plan-for-1)
- [VENDOR, assumptions] Bartender throughput about 90 drinks/h at peak. A staffed counter serves about 1 guest per 45 s including payment (≈ 80/h). — search summary of cashless planning guides ([Ticket Fairy cashless 2026](https://www.ticketfairy.com/blog/cashless-events-in-2026-implementing-the-right-payment-tech-for-seamless-transactions); [Conpay](https://conpay.co/resources/how-cashless-payments-work-at-a-festival)); exact attribution not verified.
- [OFFICIAL, via vendor] Standon Calling (UK) reported that bar sales per head rose about 24% in its first fully cashless year. — [Billfold](https://www.billfold.tech/blog/festival-cashless-roi-what-operators-actually-earn-back)
- [MEASURED, non-music] At the Östersund Biathlon WCh 2008, GPS tracking noted queues at food stalls; no queue durations are given in the abstract. — [Pettersson & Zillinger 2011](https://www.researchgate.net/publication/233078587_Time_and_Space_in_Event_Behaviour_Tracking_Visitors_by_GPS)
- [MEASURED] Roskilde 2011: Bluetooth scanners were mounted under beer-booth counters. Workers detected by several scanners appeared as "star" hubs connected to many independent customers. This shows bars are high-traffic nodes, but gives no rate. — [Larsen et al.](https://arxiv.org/pdf/1306.3133)

### Inferences
- **Toilets (modelling assumption):** in a 4–5 h evening with alcohol, about 1 visit per 1.5–2 h per person (roughly 2–3 visits per evening) sits between the vendor's "2–3 per full day" and "1 per hour for beer drinkers". Visits should cluster in changeovers and right after sets.
- **Bar/food:** the vendor "30–45 min before main stage" spike plus "~50% of revenue in 2 h around peak" suggest bar trips should be timed before the headliner and during changeovers, not mainly after the headliner. The simulation's "half of headliner leavers go straight to food/drink" may overstate post-headliner F&B. It is plausible if the site stays open with late sets, but unsupported by data either way.
- Merch, phone charging and cashless top-up can be modelled as low-frequency needs (each a small share of agents, once per evening) with no empirical calibration available.

### Gaps
- No measured toilet visits per person per evening, and no measured queue times at festival toilets.
- No public data on merch, phone-charging or top-up visit frequency and timing (cashless providers publish totals, not per-person visit rates).

## 7. Effect of the line-up: headliner concentration, and a weak act after the headliner

### Takeaway
Main-stage capacity is commonly about half of total attendance at big festivals: Glastonbury Pyramid ~100,000–120,000 against >210,000 on site; Roskilde Orange 60,000+ against ≥130,000 people present across 8 days. This suggests a headliner can concentrate roughly 40–60% of those on site. That is a capacity-based inference, not a measured share. The Roskilde data show that band popularity is only weakly correlated with crowd size. No data was found on how a weak second-stage act right after the headliner fares.

### Cited Findings
- [ANECDOTE/UNOFFICIAL] Glastonbury Pyramid Stage audience capacity about 120,000 (Glastopedia, fan reference site). — [Glastopedia capacities](https://glastopedia.com/venues/capacities). About 100,000 according to a broadcaster's post. — [Jon Hillcock on X](https://x.com/jonhillcock/status/1354345621310857216?lang=en). The Other Stage is about 50,000 (Glastopedia).
- [OFFICIAL] Glastonbury total attendance above 210,000 (2023, including staff/crew/performers). — [Wikipedia: Glastonbury Festival](https://en.wikipedia.org/wiki/Glastonbury_Festival)
- [OFFICIAL] Roskilde Orange Stage capacity 60,000+; ≥130,000 people present over 8 days in 2011 (77,500 festival guests). — [Larsen et al.](https://arxiv.org/pdf/1306.3133)
- [MEASURED] Roskilde 2011: Orange Stage scanners each saw >4,000 of 8,534 unique tracked devices over the festival. The weak popularity–attendance correlations (ρ = 0.34 on big stages, 0.04 on medium, 0.25 on small) mean popularity alone poorly predicts crowd size. — [Larsen et al.](https://arxiv.org/pdf/1306.3133)
- [OFFICIAL] UNTOLD total attendance by year (per Wikipedia, not verified against organiser reports): 240,000 (2015), 300,000 (2016), 355,000 (2018), 372,000 (2019), 265,000 (2021). — [Wikipedia: Cluj Arena](https://en.wikipedia.org/wiki/Cluj_Arena)
- [VENDOR] Planners stagger secondary stages to finish 15–30 min before or after the headliner, to avoid a single exit surge. This implies that late secondary-stage sets do retain part of the crowd, but no figures are given. — [Ticket Fairy, post-event egress](https://www.ticketfairy.com/blog/post-event-egress-planning-clearing-festival-crowds-safely-and-efficiently)

### Inferences
- Main-stage capacity to total ratio: Pyramid about 0.48–0.57 of >210k; Orange about 0.46 of ≥130k total people (or about 0.6–0.8 of the ~77,500 ticketed guests plus day guests). This suggests the headliner can hold roughly half of those on site at the time. Calibration target for the simulation: during the headliner, about 40–60% of agents on site are at the main stage, not "almost everyone". This is inference from capacities, not a measured headcount.
- A weak act on a second stage right after the headliner will draw mainly from the "stay late" segment. With Roskilde-style stickiness and no popularity pull, it would plausibly draw a small fraction of the departing headliner crowd. No source quantifies this.

### Gaps
- No measured headcount share at the main stage during a headliner, as a percentage of people on site at that moment, for any festival.
- No data on the post-headliner performance of a weaker act on a second stage.
- No Romanian (UNTOLD, Electric Castle, Neversea) stage-level crowd data found in the press beyond total attendance and access hours.
