# Real-world signals for NIBIRU departure estimates: shuttle-stop queue, parking-lot exit delay, and road traffic after the lot

Scope: what a Romanian festival (tens of thousands of people, last set ~03:00, one parking lot with a shuttle bus stop) can realistically measure in real time, with what accuracy, latency, cost, access requirements and GDPR implications. Research date: 2026-12-13. Evidence labels: [OFFICIAL] = vendor/agency documentation or law, [VENDOR] = marketing or case study, [MEASURED] = independently measured figure, [ACADEMIC] = peer-reviewed or research report, [GUIDANCE] = regulator or agency guidance, [ANECDOTE] = news, forum, press coverage. Unless marked, a figure was read on the page in 2026. Figures seen only in a search-engine summary (page not opened) are flagged "(search excerpt)".

---

## Q0. Which sources can measure (a) the shuttle-stop queue/wait, (b) the lot's exit queue/delay, and (c) traffic on roads after the lot? (comparison)

### Takeaway
No single feed covers all three. Waze and the commercial traffic APIs (Google, TomTom, HERE, INRIX) only describe **public road segments** (c). None of the documents found says they see queues inside a private lot. (a) and (b) need **on-site sensing**: counting at the lot exit, the bus stop and the bus doors, shuttle GPS, staff tallies, or the app's own opt-in location probes. The waits are then derived from those counts (queue length ÷ measured service rate).

### Cited Findings
- Waze's data feed holds alerts, irregularities and jams **inside the partner's pre-agreed polygon**. Jams are found automatically by comparing current speeds with historical averages for the same time of day or week. [OFFICIAL] — [Waze Data Feed help](https://support.google.com/waze/partners/answer/10618035?hl=en)
- TomTom Flow Segment Data reports per road segment: `frc` (road class FRC0 motorway … FRC6 local road), `currentSpeed`, `freeFlowSpeed`, `currentTravelTime`, `freeFlowTravelTime`, `confidence` (0–1) and `roadClosure`. Nothing in it describes queues in a car park. [OFFICIAL] — [TomTom Flow Segment Data](https://docs.tomtom.com/traffic-api/documentation/traffic-flow/flow-segment-data)
- Google Routes API returns `duration` (with live traffic when TRAFFIC_AWARE / TRAFFIC_AWARE_OPTIMAL is used) and `staticDuration` (historical only) for a route. [OFFICIAL] — [Google Routes: configure trade-offs](https://developers.google.com/maps/documentation/routes/config_trade_offs)
- Xovis stereo sensors measure queue wait times at airports. LaGuardia Terminal B uses 45+ sensors, indoors and outdoors, including at the **taxi stand**, a direct analogue of a shuttle-stop queue. [VENDOR] — [AviationPros, LaGuardia T-B press release](https://www.aviationpros.com/airport-business/airport-infrastructure-operations/press-release/21242582/xovis-ag-laguardia-airports-state-of-the-art-terminal-b-features-xovis-3d-sensors-and-software-to-reduce-queue-wait-times)
- Portable video counters (Miovision Scout) can be left unattended for 12–15 days and set up "within 10 minutes", with onboard processing. That fits a temporary exit-gate count. [VENDOR] — [Miovision Scout](https://miovision.com/scout); [Miovision traffic studies](https://miovision.com/traffic-studies/)

### Inferences
- **Comparison matrix.** Built from the sections below; each cell is sourced there. "?" means no source was found.

| Source | (a) Bus-stop queue | (b) Lot exit queue/delay | (c) Roads after lot | Accuracy (best evidence) | Latency | Cost (2026 unless noted) | Access | GDPR |
|---|---|---|---|---|---|---|---|---|
| Waze for Cities data feed | no | no (nothing found on lots) | yes, jams + delay where Waze users drive | depends on local Waze density; rural 03:00 likely sparse | feed refresh 2 min | free | partner programme; FAQ says municipal governments / transit agencies → festival probably needs a city/county partner | aggregate, no personal data to the festival |
| Waze Event Partners | no | no (pushes closures; 2016 press says it can name lots) | indirectly (routes drivers) | n/a | n/a | not stated (2016 press: free) | venues, teams, organisers | none |
| Google Routes API (traffic-aware) | no | no | yes, route ETA with live traffic | ? (no published error figure) | per request | $10/1,000 Pro requests after 5,000 free/month | API key | none (no personal data) |
| TomTom Traffic Flow | no | no | yes, per-segment speed + `confidence` | `confidence` field 0–1 | per request | $0.75/1,000 non-tile; 2,500 free/day (sources conflict) | API key | none |
| HERE Traffic v7 | no | no | yes, flow + jamFactor 0–10 | ? | per request | freemium 250k transactions/month (2018 figure, unverified for 2026) | API key | none |
| INRIX | no | no | claims all road classes incl. rural; Romania unconfirmed | ? | ? | enterprise / quote | sales contract | none |
| Edge CV vehicle counting at exit (Miovision, Vivacity, Axis analytics) | — | yes, exit rate + queue presence | partly (count at access road) | vendor ~95% (Miovision); night is the hard case | seconds–minutes | quote needed | own hardware + power + mounting | low if counts only, no images stored |
| ANPR at entry/exit | — | yes, per-vehicle dwell / exit time | — | night needs IR, gain limits; no published parking capture rate | seconds | quote needed | own hardware | **personal data** → legal basis, DPIA likely, signs, short retention |
| 3D/stereo people counters / queue analytics (Xovis, Axis 3D) | yes, queue length + wait | — | — | vendor claims only; Axis refuses a general % | seconds | quote needed | mounted overhead, power, network | low if only metadata leaves the device |
| Bus-door APC + shuttle GPS (AVL) | yes, boardings per bus + bus arrival times → service rate | — | bus travel time on route | vendor 98–99%; independent tests much lower | real-time (GPS) | ? | fitted to hired buses | low (counts); driver location is employee data |
| Bluetooth/Wi-Fi re-identification | partly | yes (entry→exit dwell) | yes (A→B travel time) | low detection share; outliers; MAC randomisation | minutes | ? | own scanners | **DPIA mandatory in RO** (Wi-Fi monitoring item) |
| App opt-in GPS probes | yes (people at stop) | yes (phones in cars leaving) | yes (speeds on exit roads) | depends on opt-in share | seconds–minutes | own dev cost | consent + OS permissions | consent + DPIA likely (location data) |
| Staff tally app / radio | yes | yes | no | human; coarse but robust | ~1–5 min | staff time | none | none if counts only |

- **Recommended minimal real-signal stack for NIBIRU** (inference): (1) a vehicle counter at each lot exit lane (edge CV or radar/tube) gives a **measured exit rate**; (2) a camera or staff count of **queued cars** gives queue length, and exit delay ≈ queued cars ÷ exit rate; (3) shuttle GPS plus a door count or staff tally gives the **bus service rate**; with people in the stop queue (3D counter, staff count or app probes), wait ≈ queue ÷ (buses/h × seats); (4) Google Routes or TomTom polled for 2–5 fixed routes from the lot gate gives the **post-lot road delay**, cross-checked with Waze if a city/county partner shares the feed.

### Gaps
- No vendor or API document was found that explicitly says it does **not** model queues inside private parking lots. The "no" cells for (a)/(b) are inferences from what the APIs return (public road segments), not confirmed statements.

---

## Q1. Waze for Cities (formerly Connected Citizens) and Waze Event Partners: who can join, what the feed contains, Romanian partners, use by events

### Takeaway
The Waze data feed (alerts, jams, irregularities; JSON/XML GeoRSS, refreshed every 2 minutes, polygon-limited) is free, but the programme is described as a partnership with **municipal governments or transit agencies**. A festival would realistically get the data **through a partner city or county**, not on its own. The separate **Event Partners** programme does accept venues and organisers, but what it documents is pushing closures and route changes *to* drivers; nothing found says it returns traffic data to them.

### Cited Findings
- **Eligibility:** the Waze for Cities FAQ calls the programme "a free data-sharing partnership between waze and municipal governments or transit agencies." [OFFICIAL] — [Waze for Cities (RO page)](https://www.waze.com/ro/wazeforcities)
- The Romanian Waze page (search excerpt) says the programme targets public traffic and infrastructure bodies such as transport departments, emergency services and road operators. It says the programme is free, and that partners can analyse **up to 1 TB/month of Waze data in BigQuery at no cost**. [OFFICIAL, search excerpt] — [Waze CCP (RO)](https://www.waze.com/ro/ccp)
- **Feed contents:** user-reported incidents (accidents, hazards, construction, potholes, roadkill, stopped vehicles, objects on road, missing signs) and automatically detected jams. Irregularities are alerts/jams that affect "an exceptionally large number of users". [OFFICIAL] — [Waze Data Feed help](https://support.google.com/waze/partners/answer/10618035?hl=en)
- **Jam fields:** jam records can include length, speed and delay fields (search excerpt of a 2025 National Academies report). Older Waze specification documents (v2.0, v2.7.1, Waze-proprietary, on Scribd) describe the fields in more detail and warn that new fields may be added. [GUIDANCE/OFFICIAL-legacy, search excerpt] — [National Academies 2025, ch. 11](https://www.nationalacademies.org/read/28690/chapter/11); [Scribd spec v2.7.1](https://www.scribd.com/document/484628635/Waze-traffic-dataspecv2-7-1)
- **Units gotcha:** for jams, `speedKMH` is km/h but `speed` is m/s. For irregularities, `speed` and `regularSpeed` are km/h. [OFFICIAL] — [Waze Data Feed help](https://support.google.com/waze/partners/answer/10618035?hl=en)
- **Frequency / format / limits:** "updated every 2 minutes"; localized XML or JSON GeoRSS; maximum 5,000 events per feed; feed links come from Partner Hub (Toolbox > Waze Data Feed). Links created before 27 March 2023 stopped working in May 2023. [OFFICIAL] — [Waze Data Feed help](https://support.google.com/waze/partners/answer/10618035?hl=en)
- Esri's integration guide suggests polling every 1–2 minutes. [VENDOR] — [Esri blog: Waze in ArcGIS Velocity](https://www.esri.com/arcgis-blog/products/arcgis-velocity/analytics/working-with-waze-data-in-arcgis-velocity)
- **Partner tools:** Waze Map Editor (add/remove closures; Waze won't route through closed roads); Map Tool with **Traffic View** (Waze-o-meter, Unusual Traffic, and a **Watchlist for tracking routes**); Partner Feed (push closures/incidents); Data Feed; Unusual Traffic Alerts; Partner Hub (submit closures, **traffic events** and driving advisories). [OFFICIAL] — [About Waze for Cities data-sharing tools](https://support.google.com/waze/partners/answer/10618047)
- **Event Partners:** open to "venues, sports teams, and organizers" to broadcast schedule changes and road closures. Partners can become a "Verified Partner", presented as the official source for routes and detours. The page does not state cost, parking tools or data returned to partners. [OFFICIAL] — [Waze Event Partners](https://www.waze.com/partners/eventpartners)
- **Event Partners (2016 launch, older):** described as a free, two-way data exchange. Venues could name specific parking lots, schedule time-based closures and one-way patterns, and steer prepaid-parking holders to the right lot. [ANECDOTE, 2016] — [TechCrunch, 11 Aug 2016](https://techcrunch.com/2016/08/11/wazes-new-events-program-will-help-route-drivers-around-stadium-and-concert-traffic/)
- Scale (search excerpt): 100th venue partner was the Tacoma Dome; a later report says >200 participants. [ANECDOTE, ~2016–2017] — [Pollstar](https://news.pollstar.com/?p=255659); [Digital Trends](https://digitaltrends.com/mobile/waze-global-event-partner-program)
- **Romanian partners:** Arad was reported as the first Romanian city in Waze Connected Citizens (article date not visible) [ANECDOTE] — [Romania Insider](https://www.romania-insider.com/arad-waze-report-traffic-problems). A forum user presenting as Bolintin-Vale's communications adviser says that town is enrolled [ANECDOTE, forum] — [Waze forum](https://www.waze.com/discuss/t/bolintin-vale-city-giurgiu-county-unlock-request/398297).
- A Romanian minister claimed Bucharest traffic would be 20% more congested without Waze (search excerpt; date not seen). [ANECDOTE] — [Romania Insider](https://www.romania-insider.com/romanian-minister-bucharest-traffic-20-congested-without-waze)

### Inferences
- **Path for NIBIRU:** ask the host municipality or county council, or the police traffic unit if it is a partner, to join Waze for Cities. They could then share the feed or Traffic View Watchlist for the exit corridor. Separately, register as a Waze Event Partner to push the one-way and closure plan to drivers. Either way, Waze reduces post-lot delay; it does not measure the in-lot queue.
- **Usefulness at 03:00 on rural roads:** Waze jams are computed from moving Waze users. At 03:00 the probes will mostly be festival leavers themselves. With thousands of cars leaving, there will likely be enough Waze users on the exit corridor to trigger jams, but on side roads the feed may be empty. "No jam" ≠ "free flow".
- Jams are reported relative to historical speed for that time slot, so the **delay** field (if present in the current spec) is the most directly usable number for a "+N min" estimate.

### Gaps
- Not found: an official list of eligible organisation types beyond "municipal governments or transit agencies"; whether a private festival can be a direct data-feed partner; Waze for Cities terms for private entities.
- Not found: a current (2026) public field-level spec. The delay/length/level fields are confirmed only via search excerpts and older Scribd copies.
- Not found: whether Waze shows or computes jams on parking-lot roads (the Map Editor has parking-lot road types, but no source found on whether they feed jam detection).
- Not found: CNAIR, Poliția Română or Bucharest as Waze for Cities partners; any Romanian festival (UNTOLD, Electric Castle, Neversea) using Waze Event Partners.
- Not found: Waze "Major Traffic Events" as a documented, current feature name. The waze.com/ro/trafficevents page did not describe it.

---

## Q2. Commercial traffic APIs: Google Routes, TomTom, HERE, INRIX (capability, cost, latency, coverage at 03:00, private lots)

### Takeaway
Google Routes (traffic-aware) and TomTom Traffic Flow are the cheapest, quickest way to get **live post-lot road delay** for a few fixed routes. At festival scale the cost is negligible: inside or near free tiers. None of them document visibility into a private lot. At 03:00 on rural roads, quality depends on probe density, and TomTom's `confidence` field is the only explicit quality signal found.

### Cited Findings
- **Google Routes routing preferences:** TRAFFIC_UNAWARE uses no current traffic and may include temporarily closed roads. TRAFFIC_AWARE uses live traffic with latency optimisations. TRAFFIC_AWARE_OPTIMAL does "a more exhaustive search" with the highest latency. [OFFICIAL] — [Google Routes config trade-offs](https://developers.google.com/maps/documentation/routes/config_trade_offs)
- **Google `departureTime`:** only for traffic-aware requests in the future. "The farther ahead you set the departure time into the future, the more consideration is given to historical traffic conditions." `duration` reflects real-time traffic; `staticDuration` is historical-only. [OFFICIAL] — [same](https://developers.google.com/maps/documentation/routes/config_trade_offs)
- **Google billing:** requests using TRAFFIC_AWARE / TRAFFIC_AWARE_OPTIMAL are billed as **Compute Routes Pro**. [OFFICIAL] — [Routes usage & billing](https://developers.google.com/maps/documentation/routes/usage-and-billing)
- **Google prices (USD per 1,000, monthly tiers):** Compute Routes Essentials 10,000 free, then $5.00 (0–100k), $4.00, $3.00, $1.50, $0.38. **Pro: 5,000 free, then $10.00 (0–100k)**, $8.00, $6.00, $3.00, $0.75. Enterprise 1,000 free, then $15.00 … $1.14. Compute Route Matrix Pro (billed per element = origins × destinations): 5,000 free, then $10.00 … $0.75. [OFFICIAL] — [Google Maps Platform pricing](https://developers.google.com/maps/billing-and-pricing/pricing)
- **TomTom Flow Segment Data fields:** `currentSpeed`, `freeFlowSpeed`, `currentTravelTime`, `freeFlowTravelTime` (s), `confidence` (0–1; 1 = highest quality), `roadClosure`, `frc` (FRC0–FRC6). The page does not say what happens when probe data is sparse, or how often data refreshes. [OFFICIAL] — [TomTom Flow Segment Data](https://docs.tomtom.com/traffic-api/documentation/traffic-flow/flow-segment-data)
- **TomTom pricing (sources conflict):** the store page says 2,500 free non-tile + 50,000 free tile requests per day, even on Pay-As-You-Grow; Traffic Flow non-tile $0.75/1,000, tiles $0.08/1,000. The docs pricing page lists different monthly allowances. Exceeding limits returns HTTP 429. [OFFICIAL, conflicting, search excerpt] — [TomTom developer pricing](https://developer.tomtom.com/pricing); [TomTom docs pricing](https://docs.tomtom.com/pricing); [TomTom FAQ](https://developer.tomtom.com/platform/documentation/faqs)
- **HERE Traffic API v7:** flow includes `jamFactor` from 0.0 to 10.0, usable as a filter. Traffic API is billed per transaction in the Base plan. [OFFICIAL] — [HERE jamFactor guide](https://www.here.com/docs/bundle/traffic-api-developer-guide-v7/page/topics/use-cases/flow-filter-jam-factor.html); [HERE pricing](https://developer.here.com/pricing)
- **HERE free tier:** 250,000 transactions/month in a 2018 announcement; current 2026 figure not confirmed. [OFFICIAL-2018, search excerpt] — [GeoConnexion: HERE new pricing plan](https://www.geoconnexion.com/news/here-announces-new-pricing-plan)
- **HERE coverage:** there is a country-coverage page for Traffic v7; its Romania row was not read. [OFFICIAL] — [HERE Traffic v7 coverage](https://docs.here.com/traffic-api/docs/here-traffic-api-v7-coverage-information)
- **INRIX:** claims "systemwide coverage across all FRCs including non-TMC routes & rural areas". No Romania-specific confirmation or public API pricing found; the entry tier is described by an aggregator as usage-based. [VENDOR] — [INRIX AI Traffic](https://inrix.com/products/ai-traffic/); [INRIX developers](https://inrix.com/developers/)

### Inferences
- **Cost for NIBIRU:** polling 10 fixed routes (gate → each main destination) every minute for 4 hours per night over 4 nights is 9,600 Pro requests. After 5,000 free, that is about 4,600 × $10/1,000 ≈ **$46**. Polling every 2 minutes stays under the free tier. TomTom flow points on the same corridor stay within 2,500 free per day at 1-minute polling of ~10 points for 4 hours (2,400).
- **Private lots:** all four APIs index public road segments (TomTom's lowest class is FRC6 "local road"). A lot's internal aisles will at best appear as unclassified segments with no probe statistics. Treat in-lot queue as invisible to these APIs and measure it on site.
- **03:00 rural reliability:** live estimates need probe vehicles. When the festival empties, the leavers *are* the probes, so the main exit road should be well observed. Low-volume side roads will fall back to historical or free-flow values. Use TomTom `confidence` and Google's `duration` vs `staticDuration` gap as quality and "is there live congestion" indicators.
- **Latency:** these are per-request APIs. The effective latency is the provider's internal probe-aggregation delay (not published in the pages read) plus the polling interval.

### Gaps
- No published accuracy (error %) for Google traffic-aware ETAs, TomTom, HERE or INRIX on rural Romanian roads at night.
- TomTom's free-tier figures conflict between its own pages; confirm in the developer dashboard.
- HERE's 2026 Traffic v7 pricing and the Romania coverage row were not verified. INRIX Romania coverage and pricing were not found.
- No provider explicitly states the internal probe-to-API latency.

---

## Q3. Cameras: vehicle counting / queue length, ANPR dwell times, people counting at the bus stop; night accuracy; cost

### Takeaway
Edge computer vision can give **exit rate and queue presence** at the lot gate and **queue length and wait** at the stop, with only counts leaving the device. Vendors claim ~95% or better, but no independent night-time figures were found. Night is the known weak point for visible-light cameras: thermal or IR helps, and ANPR needs dedicated IR cameras with tuned gain. ANPR gives the richest exit-delay data (per-car dwell and exit time) but processes personal data. No public prices were found; all are "quote needed".

### Cited Findings
- **Miovision Scout (temporary counts):** ~95% accuracy claimed for video studies, with "third-party" comparisons citing 96.4% and 99.5% volume accuracy (conditions not given). The Scout Explore runs up to 12 days on 4 batteries; the Scout line runs 15+ days unattended; setup "within 10 minutes". Scout Plus/Explore process onboard for automatic traffic recorder (ATR), speed and pedestrian studies; uploaded-video processing is "72 hours or faster". [VENDOR] — [Miovision Scout](https://miovision.com/scout); [Miovision traffic studies](https://miovision.com/traffic-studies/); [Miovision data collection](https://miovision.com/lp/data-collection/)
- **Vivacity:** AI computer-vision sensors, each class trained on "up to 10,000 images" (another page says hundreds of thousands). No accuracy or night-classification figure found. A City of Alexandria pilot is evaluating Viva sensors; no results found. [VENDOR] — [Vivacity: what is a Viva sensor](https://vivacitylabs.com/north-america/?p=10485); [Alexandria pilot](https://www.alexandriava.gov/go/5475)
- **Night performance of video counting:** a US DOT-funded study reports poor night image quality with the visible camera and used a thermal model at night. A Polytechnique Montréal thesis reports thermal sensors "significantly better for low visibility and shadow conditions", while visible video narrowly won in daytime. [ACADEMIC, search excerpt] — [USDOT ROSAP 92442](https://rosap.ntl.bts.gov/view/dot/92442/dot_92442_DS1.pdf); [Fu 2017, Polytechnique Montréal](https://publications.polymtl.ca/3532/1/2017_Fu_Automatic_Traffic_Data_Collection_under.pdf)
- **ANPR at night:** professional ANPR cameras use integrated IR LEDs, invisible to drivers. The main failure is plate **overexposure** (IR reflects off the plate). Axis recommends limiting the camera's maximum gain. Accuracy factors include speed, lighting, damaged plates and capture angle; one installer recommends the plate fill ≥ 1/3 of the field of view. [VENDOR] — [Axis license plate capture white paper](https://whitepapers.axis.com/license-plate-capture); [Verkada LPR/ANPR](https://www.verkada.com/uk/blog/lpr-anpr-camera/); [CCTV Camera World](https://www.cctvcameraworld.com/best-license-plate-cameras/)
- **Xovis (queue/people):** ceiling-mounted stereo (two-camera) sensors build a 3D depth image and process on device. "No video stream leaves the sensors"; only text and location data leave. Vendor-side articles say 3D sensors are robust to shadows, light changes and heat. [VENDOR] — [AviationPros: How to tackle waiting times in 3D](https://www.aviationpros.com/airport-business/security-safety-compliance/article/12354625/how-to-tackle-waiting-times-in-3d)
- Xovis deployments: LaGuardia T-B (45+ sensors, security screening and **taxi stand**, indoors and outdoors); Toronto Pearson; Dubai reported a 10% wait-time reduction in Q1 2017 (2017). [VENDOR] — [LaGuardia](https://www.aviationpros.com/airport-business/airport-infrastructure-operations/press-release/21242582/xovis-ag-laguardia-airports-state-of-the-art-terminal-b-features-xovis-3d-sensors-and-software-to-reduce-queue-wait-times); [Toronto Pearson](https://www.aviationpros.com/airports/press-release/21248868/xovis-ag-toronto-pearson-airport-features-xovis-3d-sensors-and-software-to-reduce-queue-wait-times); [Key.Aero](https://www.key.aero/article/head-queue)
- **Occlusion limit (mono cameras):** when one person stands close in front of another from the camera's view, only one is counted and the wait time is distorted. Mono-vision accuracy also suffers from light changes and shadows. [VENDOR/trade, search excerpt] — [AviationPros](https://www.aviationpros.com/airport-business/security-safety-compliance/article/12354625/how-to-tackle-waiting-times-in-3d)
- **Axis:** AXIS Object Analytics is edge-based (runs on the camera, no extra hardware). Axis says people-counting accuracy "neither can nor should be reduced to a general accuracy percentage". The 2D AXIS People Counter suits most door scenarios; the **3D AXIS P8815-2** suits crowded scenes and difficult light. **AXIS Queue Monitor** reports queue *intensity levels*, not exact counts, and needs a high mounting position. [VENDOR] — [Axis counting solutions white paper](https://whitepapers.axis.com/en/axis-counting-solutions); [AXIS Queue Monitor](https://help.axis.com/en/axis-queue-monitor); [AXIS P8815-2](https://help.axis.com/en/axis-p8815-2-3d-people-counter)

### Inferences
- **Exit-gate design (b):** one edge-CV or radar counter per exit lane gives cars/min, which is the measured exit service rate. A second camera viewing the internal queue lane can estimate queued cars (occupancy of a polygon), or staff can call the queue tail position. Exit delay ≈ queued cars ÷ exit rate. This needs no plates.
- **ANPR only if per-vehicle dwell is truly needed:** entry and exit reads per plate give dwell and exact exit time distributions. Hashing plates at the edge and discarding hashes after matching reduces risk, but it is pseudonymisation, not anonymisation (see Q6).
- **Bus stop (a):** a 3D overhead sensor (Xovis/Axis 3D) on a pole or gantry over a fenced queue corridor is the closest proven analogue (airport taxi-stand queue). Outdoor mounting, power and network are the practical hurdles for a temporary festival. A staff clicker at the queue entrance plus bus boarding counts is the low-tech fallback.
- **Night:** the lot and stop will be lit for safety anyway. Still, prefer thermal or IR-capable counters for vehicles; headlight glare and low light are the documented failure modes of visible cameras.

### Gaps
- No independent, published accuracy for Xovis/Axis queue wait estimates, Vivacity, or Miovision at night.
- No published ANPR capture or read rate at parking exits at night.
- No public prices for any of these (Miovision, Vivacity, Viscando, Xovis, Axis, Hikvision/Dahua ANPR) or rental rates for temporary deployments. Viscando and Hikvision/Dahua were not researched in depth.
- No source found on YOLO-type open models' night accuracy for headlight-dominated scenes. An in-house YOLO build would need its own validation on NIBIRU footage.

---

## Q4. Other sensors: tubes/loops/magnetometers/radar, Bluetooth/Wi-Fi re-identification, APC/AVL on shuttles, staff tallies, drones

### Takeaway
Radar or tube counters at exit lanes are the simplest, lowest-privacy way to get **exit rate**. Shuttle **GPS (AVL)** plus **door or staff boarding counts** give the bus service rate needed for the stop-wait estimate. Bluetooth/Wi-Fi re-identification gives travel and dwell times, but with low and falling detection shares and noisy data, and in Romania Wi-Fi monitoring at scale triggers a **mandatory DPIA**.

### Cited Findings
- **Temporary counts (UK council example):** Hampshire offers temporary automatic traffic counts; radar devices are typically installed for about 7 days. A traffic-counter licence on the public highway costs £57 in Bromley (5 working days to process). No hire day-rates found. [OFFICIAL, UK] — [Hampshire ATC](https://www.hants.gov.uk/transport/traffic-surveys/inline-atc); [Bromley traffic counter licence](https://www.bromley.gov.uk/licences/temporary-highway-licences/11)
- **Bluetooth travel time, error modelling:** a WSDOT report (WA-RD 782.1, Dec 2011) concludes that combining sensor types is desirable despite some loss of accuracy, because higher match rates increase sample size and reduce random error. [ACADEMIC, 2011, search excerpt] — [WSDOT 782.1](https://www.wsdot.wa.gov/research/reports/fullreports/782-1.pdf)
- **Arterial accuracy:** a Perth study (~2 million MAC records, 20 weekdays, five matching methods) found accurate travel times on signalised arterials are achievable if matching filters out noise. [ACADEMIC, 2020, search excerpt] — [Liu, Xia, Phatak 2020, Curtin](https://espace.curtin.edu.au/handle/20.500.11937/78092)
- **Outliers:** at the Limfjord Tunnel (Aalborg), Bluetooth's low sampling rate makes outliers strongly affect accuracy; the authors used the median of each MAC's detections. [ACADEMIC, 2012] — [Araghi et al. 2012, Aalborg](https://vbn.aau.dk/ws/files/77968984/Final_Accuracy_of_Travel_Time_Estimation_using_Bluetooth_Technology_Case_Study_Limfjord_Tunnel_Aalborg_B_NamakiAraghi_1_.pdf)
- **Detection probability:** Tsubota et al. modelled MAC detection from moving cars. Detection is "unstable and sensitive to the installation positions and environments", with distance and angle to the scanner and **car speed** significant. [ACADEMIC, 2017] — [Tsubota et al., JSTE 3(2) 2017](https://www.jstage.jst.go.jp/article/jste/3/2/3_A_37/_article/-char/en)
- **Detection shares (search excerpts, sources not opened):** a 2019 study (data 2010–2016) found a detection rate of ~25%, and a video-validated intersection study ~30%. One study reports passenger-car Bluetooth detection of ~12–17% (trucks ~5× more likely) and Bluetooth speeds 18–22 km/h below ANPR ground truth. An urban evaluation found ~40% MAPE for hourly travel times across Bluetooth/Wi-Fi detectors. [ACADEMIC, unverified excerpts] — candidate sources: [MDPI Sensors 21(21):7281](https://www.mdpi.com/1424-8220/21/21/7281); [mediaTUM 1576927](https://mediatum.ub.tum.de/doc/1576927/document.pdf); [core.ac.uk 288594751](https://core.ac.uk/download/288594751.pdf)
- **Bus-door APC:** vendors claim 98–99% for optical APCs. An independent Politecnico di Torino comparison found a commercial APC at **53.1% / 55.3%** (boarding/alighting) vs **72.3% / 74.6%** for a low-cost video system. Accuracy is sensitive to camera angle, passenger density and lighting. An infrared study found slight systematic undercounting of boardings. [ACADEMIC, search excerpt] — [Polito (IRIS)](https://iris.polito.it/retrieve/handle/11583/2981984/667886); [Unica TOTJ-13-250](https://iris.unica.it/retrieve/e2f56ed9-1e38-3eaf-e053-3a05fe0a5d97/TOTJ-13-250.pdf)
- **APC acceptance specs:** one North American procurement spec asks for <2% error over 1,000 boardings/alightings; another requires 85% of door cycles to be exact. 3D image-stream devices are described as industrial state of the art. [GUIDANCE/ACADEMIC] — [Mass Transit: Defining APC accuracy standards](https://www.masstransitmag.com/technology/article/12128610/defining-apc-accuracy-standards-in-north-america); [arXiv 2104.09697](https://arxiv.org/pdf/2104.09697)

### Inferences
- **Bus service rate is the key unknown for (a)**, and GPS on each shuttle is cheap and robust. Departures × seats per bus (or staff-tallied boardings) gives people/hour served; queue ÷ that rate = wait. For a short-hire fleet, door APC retrofits are probably not worth it given the independent accuracy evidence; a staff boarding count per departure is simpler.
- **Bluetooth/Wi-Fi** is a poor fit in 2026: low and variable detection shares, noisy matching, phone MAC randomisation (impact not quantified in sources found), and a mandatory DPIA in Romania (Q6). App GPS probes dominate it.
- **Drones:** no sources were gathered. They are an option for operator situational awareness (queue tail position) but not a sustained 03:00 data feed: flight time, night-flight rules and identifiable footage of people.
- **Parking guidance systems** (per-bay sensors) were not researched; they measure occupancy, not exit queue.

### Gaps
- No day-rate prices for radar, tube or magnetometer counter hire (Sensys, Wavetronix not researched in depth).
- No source quantifying the effect of MAC address randomisation on 2020s Bluetooth/Wi-Fi traffic sensing.
- The 12–17% / 18–22 km/h / 40% MAPE / 25–30% detection figures come from search summaries; the exact source PDFs were not confirmed (one fetch was blocked by bot protection).
- No sources gathered on shuttle AVL costs, GTFS-Realtime for event shuttles, or drone use for event egress.

---

## Q5. The app itself as a probe: opt-in phone GPS for queue and egress estimates

### Takeaway
Opt-in location from a festival app is a proven way to estimate crowd conditions, even from a small share of attendees. A 2013 study inferred crowd density from 828 phones out of ~500,000 people, and a US festival app covered ~32% of attendees. For NIBIRU it is the only single source that touches (a), (b) and (c) at once. It needs consent and, in Romania, very likely a DPIA.

### Cited Findings
- **Lord Mayor's Show 2011 (London):** participatory sensing app; ~0.5 million spectators; locations of **828 pedestrians**. Density was inferred via a speed–density relation (crowd-density-dependent upper speed limit). Video ground-truth calibration error averaged **0.36 persons/m²**. The City of London Police used the visualisation and said it helped spot critical situations faster than video monitoring. [ACADEMIC, 2013] — [Wirz et al., EPJ Data Science 2013](https://link.springer.com/article/10.1140/epjds17); [LSE Research Online](https://researchonline.lse.ac.uk/id/eprint/51379)
- **US music-festival app:** device locations logged every 5 s; the data is estimated to cover ~**32% of attendees** (assuming one device per person). [ACADEMIC, 2015, search excerpt] — [J. Internet Services & Applications, s13174-015-0040-6](https://link.springer.com/article/10.1186/s13174-015-0040-6)
- **Opt-in as the norm:** the vendor model (Crowd Connected "Colocator") activates location only after consent, and aggregated app data drives real-time heat maps and dashboards. [VENDOR/trade, 2018] — [Pollstar 2018](https://news.pollstar.com/2018/01/25/crowd-connected-observing-fan-behavior-during-events/); [GeoConnexion: Music to our ears](https://www.geoconnexion.com/publication-articles/music-to-our-ears)
- Festival-app vendor Appmiral advertises location intelligence (heat-map overviews, location-based messaging). [VENDOR] — [Appmiral](https://appmiral.com/supercharge-your-app-with-location-intelligence)
- Bonnaroo (2014) used iBeacons; it said it shares only "higher-level statistics", not individual profiles. [ANECDOTE, 2014] — [9to5Mac](https://9to5mac.com/2014/07/14/bonnaroo-festival-used-ibeacons-to-collect-valuable-data-about-concertgoers/)
- On travel-time probes generally (Bluetooth, but the principle carries over): with a low sampling rate, outliers strongly affect accuracy, so robust statistics (median per device) are needed. [ACADEMIC, 2012] — [Araghi et al. 2012](https://vbn.aau.dk/ws/files/77968984/Final_Accuracy_of_Travel_Time_Estimation_using_Bluetooth_Technology_Case_Study_Limfjord_Tunnel_Aalborg_B_NamakiAraghi_1_.pdf)

### Inferences
- **Sample share needed (rule of thumb, inference):** for an exit-rate or travel-time estimate you need a handful of probe traversals per estimation window, not a fixed percentage. Example: 3,000 cars leave over ~2 h (~25 cars/min); a 10% opt-in share with location on gives ~2–3 probe cars/min, enough for a robust median travel time every 5 min. For the bus-stop queue, 828 of 500k (~0.2%) was enough for coarse density in London. At NIBIRU's much smaller scale, aim for at least ~5–10% of people in the stop area to estimate queue length directly; otherwise use probes only for walking-speed/congestion state and get queue length from counts.
- **Design for privacy:** compute on device or aggregate on the server into zone counts and segment speeds per minute; drop raw traces after a short window. Use "while using the app" plus explicit opt-in for "help us estimate the exit queue".
- **Bias:** opt-in users skew to engaged, app-using attendees, and car drivers may not run the app while driving. Calibrate against at least one physical counter (exit counter or bus departures).

### Gaps
- No published information found on how Roskilde, Sziget, UNTOLD or Electric Castle apps use location data for crowd or egress (their privacy policies were not reviewed).
- No source found on typical opt-in rates for location in European festival apps in 2025–2026.

---

## Q6. Legal: GDPR for ANPR, video analytics and location data in Romania/EU (Law 190/2018, ANSPDCP, EDPB Guidelines 3/2019)

### Takeaway
Pure counting that never yields identifiable data can fall **outside GDPR**: the EDPB gives the example of a camera adjusted so it collects no licence plates or identifiable passers-by. In practice, any camera at the stop or exit is very likely "video surveillance of a publicly accessible area on a large scale" (ANSPDCP's list names **stadiums**). Systematic Wi-Fi or location tracking is also on Romania's **mandatory-DPIA list**. ANPR plates are personal data. Edge counting with no image storage, signage, a DPIA and short retention is the defensible route.

### Cited Findings
- **EDPB Guidelines 3/2019** on processing personal data through video devices, **v2.0 adopted 29 Jan 2020** (the July 2019 consultation version is obsolete). [GUIDANCE, 2020] — [EDPB Guidelines 3/2019](https://edpb.europa.eu/our-work-tools/our-documents/guidelines/guidelines-32019-processing-personal-data-through-video_en)
- Para 3: intelligent video analysis "can be more intrusive (e.g. complex biometric technologies) or less intrusive (e.g. simple counting algorithms)", and the legal analysis differs accordingly. [GUIDANCE] — [EDPB 3/2019 PDF](https://www.edpb.europa.eu/sites/default/files/files/file1/edpb_guidelines_201903_video_devices_en_0.pdf)
- Para 8: GDPR "does not apply to processing of data that has no reference to a person". In the EDPB's example, a camera "constructed or adjusted in such a way that it does not collect any information relating to a natural person (such as licence plates or information which could identify passers-by)" is out of scope. [GUIDANCE] — [EDPB 3/2019 PDF](https://www.edpb.europa.eu/sites/default/files/files/file1/edpb_guidelines_201903_video_devices_en_0.pdf)
- Para 29: sometimes it is "not necessary to record the video material at all but more appropriate to use real-time monitoring instead", chosen by purpose and data minimisation. [GUIDANCE] — [same](https://www.edpb.europa.eu/sites/default/files/files/file1/edpb_guidelines_201903_video_devices_en_0.pdf)
- Para 121: data should usually be erased "ideally automatically, after a few days"; the longer the storage "(especially when beyond 72 hours)", the more justification is needed. [GUIDANCE] — [same](https://www.edpb.europa.eu/sites/default/files/files/file1/edpb_guidelines_201903_video_devices_en_0.pdf)
- Section 7.1: **first-layer warning sign** with the key information, referring to second-layer information. [GUIDANCE] — [same](https://www.edpb.europa.eu/sites/default/files/files/file1/edpb_guidelines_201903_video_devices_en_0.pdf)
- Para 137: Article 35(3)(c) requires a DPIA for systematic monitoring of a publicly accessible area on a large scale, and "many cases of video surveillance will require a DPIA". The annex lists "automatic license plate recognition" as a typical interface of video surveillance systems. [GUIDANCE] — [same](https://www.edpb.europa.eu/sites/default/files/files/file1/edpb_guidelines_201903_video_devices_en_0.pdf)
- **ANSPDCP Decision 174/2018** (Monitorul Oficial no. 919, 31 Oct 2018), list of processing operations where a DPIA is mandatory. Art. 1(1)(c): "systematic monitoring of a publicly accessible area on a large scale, such as: video surveillance in shopping centres, **stadiums**, markets, parks or other such spaces". (e): large-scale innovative or new technologies (e.g. facial recognition for access). (f): large-scale IoT sensor data, including connected vehicles. **(g): "processing on a large scale and/or systematic of traffic and/or location data of natural persons (such as Wi-Fi monitoring, processing of geo-location data of passengers in public transport…) when processing is not necessary to provide a service requested by the data subject."** [OFFICIAL, 2018, in force] — [ANSPDCP Decision 174/2018 (EN)](https://www.dataprotection.ro/servlet/ViewDocument?id=1870)
- **Plates = personal data (Romanian position):** a 2012 ANSPDCP video-surveillance decision (under Law 677/2001, now superseded) gave the vehicle registration number as identifying information. It also required visibly installed cameras and banned covert use except where the law strictly allows it. Parking areas are listed as places where surveillance may occur. [GUIDANCE, 2012, superseded, search excerpt] — [ANSPDCP document id=784](https://dataprotection.ro/servlet/ViewDocument?id=784)
- **Law 190/2018** implements the GDPR in Romania. Its Art. 5 covers processing in the employment context (monitoring of employees). [OFFICIAL, search excerpt] — [Law 190/2018 PDF](https://ispaim.mapn.ro/webroot/fileslib/upload/files/Legislatie/Legea%20nr.%20190%20din%202018%20privind%20masuri%20de%20punere%20in%20aplicare%20a%20Regulamentului%20UE%202016679%20al%20Parlamentului%20European%20%20si%20al%20Consiliului%20din%2027%20aprilie%202016%20privind%20protectia%20persoanelor%20fizice.pdf)
- **Enforcement example:** ANSPDCP fined a company whose cameras, including "smart" functions, systematically monitored employees on a large scale. The authority held a DPIA was required under Art. 35 and Decision 174/2018. [ANECDOTE/news, search excerpt] — [Wall-Street.ro](https://www.wall-street.ro/articol/justitie-si-legislatie/amenda-gdpr-camere-video-in-vestiarele-angajatilor)
- Edge devices that emit only counts exist: Xovis ("no video stream leaves the sensors") and Axis Object Analytics (edge-based). [VENDOR] — [AviationPros](https://www.aviationpros.com/airport-business/security-safety-compliance/article/12354625/how-to-tackle-waiting-times-in-3d); [Axis counting solutions](https://whitepapers.axis.com/en/axis-counting-solutions)

### Inferences
- **Counting-only edge cameras:** strong argument for minimal GDPR exposure if no images are stored or transmitted and the device cannot be reconfigured remotely to stream. Conservatively, still treat it as video processing at a "stadium-like" public space: do a DPIA under Decision 174/2018 (c), post warning signs (EDPB 7.1), and document that only counts leave the device.
- **ANPR:** clearly personal data. It needs a legitimate-interest assessment, DPIA, signage, retention of hours to days (EDPB 72 h benchmark) and no reuse (e.g. no marketing). Hashing plates is pseudonymisation; hashed plates are still personal data under GDPR. Prefer anonymous counters unless per-vehicle dwell is essential.
- **App location:** if opt-in location is used *only* to give the user the service they asked for (their own departure estimate), item (g)'s "necessary to provide a service requested" carve-out may apply. Using everyone's traces to build aggregate queue estimates for others is probably not "necessary", so plan for consent plus a DPIA.
- **Wi-Fi/Bluetooth sniffing** is named explicitly in (g). Avoid it, or run a full DPIA.
- **Staff and shuttle drivers:** GPS on buses tracks drivers, and employee monitoring falls under Law 190/2018 Art. 5. Inform drivers and limit use to operations.

### Gaps
- No ANSPDCP guidance specific to ANPR or to people-counting analytics was found.
- Exact wording of Law 190/2018 Art. 5 not verified (search excerpt only).
- The EDPB's later guidance (e.g. on connected vehicles, or the 2023 anonymisation and pseudonymisation work) was not reviewed.

---

## Q7. Real-world event examples (stadiums, F1, festivals; Romanian festivals)

### Takeaway
The documented event practice is mostly **traffic management** (closures, one-way reversals, Waze event routing, police guidance) rather than published real-time egress *measurement*. The best measurement examples are a 2016 Silverstone flow-monitoring trial and the 2011 London app-based crowd-density study. No published egress-measurement systems were found for Glastonbury, Tomorrowland, Coachella, UNTOLD or Electric Castle.

### Cited Findings
- **Waze Event Partners at stadiums:** Nissan Stadium (Nashville) with Langan manages access points, parking lots, programmed closures and one-way patterns in Waze. Mercedes-Benz Stadium's event-day plans are reportedly in Waze. The Arrive parking platform links prepaid parking to Waze with traffic-based departure alerts. [VENDOR/ANECDOTE] — [Langan: Nissan Stadium](https://www.langan.com/portfolio/nissan-stadium-waze-traffic-management); [Langan: Waze Global Event Partnerships](https://www.langan.com/portfolio/waze-global-event-partnerships); [Parking.net: Arrive + Waze](https://www.parking.net/parking-news/arrive/and-waze-unveil-enhanced-trip-planner)
- **F1 Silverstone:** Highways England/National Highways runs A43 one-way systems that are **reversed for egress**, adds traffic officers, and tells drivers to follow car-park pass signs rather than sat-nav. Live conditions go via Traffic England, radio and roadside signs. [OFFICIAL] — [GOV.UK: Highways England's winning formula](https://www.gov.uk/government/news/highways-englands-winning-formula-to-tackle-f1-traffic); [National Highways driver advice](https://nationalhighways.co.uk/article/driver-advice-for-formula-1-fans-heading-to-silverstone)
- In 2016 Silverstone piloted the oneTRANSPORT smart-transport service at the British MotoGP; flows were measured before, during and after the event (Worldsensing Bitcarrier mentioned in the ecosystem). [ANECDOTE/VENDOR, 2016, search excerpt] — [Computer Weekly 2016](https://www.computerweekly.com/news/450303732/Silverstone-Circuit-pilots-smart-transport-service-at-2016-British-MotoGP); [TotalTele](https://totaltele.com/onetransport-to-enhance-british-motogp-experience/)
- **Lord Mayor's Show 2011:** app-based crowd-density monitoring used by City of London Police (see Q5). [ACADEMIC, 2013] — [Wirz et al. 2013](https://link.springer.com/article/10.1140/epjds17)
- **Electric Castle 2026 (Romania):** Cluj police warned of heavy traffic and directed drivers to alternative routes, and Rutieră issued many fines on the approach. Parking was 100 lei with single entry. Buses ran nonstop from Iulius Mall Cluj, and CFR added special train stops. [ANECDOTE, Jul 2026] — [Actual de Cluj](https://actualdecluj.ro/politia-avertizeaza-trafic-intens-spre-electric-castle-in-weekend-soferii-sunt-indrumati-pe-rute-alternative/); [Digi24](https://www.digi24.ro/stiri/actualitate/val-de-amenzi-date-de-politistii-rutieri-celor-care-se-indreapta-catre-festivalul-electric-castle-ce-abateri-au-fost-constatate-3867985); [BZI](https://www.bzi.ro/de-la-iulius-mall-cluj-direct-la-electric-castle-autobuzele-circula-nonstop-spre-bontida-5571036); [Wall-Street.ro: CFR](https://www.wall-street.ro/articol/lifestyle/cfr-calatori-introduce-opriri-speciale-pentru-electric-castle-2026.html)
- **UNTOLD 2026:** Cluj-Napoca traffic restrictions stayed in force until 17 Aug 2026, 04:30, which shows the 03:00–04:30 egress window is planned around. [ANECDOTE, Aug 2026, search excerpt] — [Mediafax](https://www.mediafax.ro/?p=23784302)

### Inferences
- For NIBIRU, a credible "real signals" story needs the festival's own on-site counters plus a public traffic API. No Romanian festival precedent for published real-time exit-delay measurement was found, so this would be a differentiator, not catching up.
- Waze Event Partner registration plus a city/county Waze for Cities partner is the cheapest way to close the loop: push the egress plan to drivers, read jams back.

### Gaps
- No sources found on egress measurement at Glastonbury, Tomorrowland, Coachella, Sziget, Roskilde, UNTOLD or Electric Castle (ANPR, counters, app probes). A Coachella app-data article exists ([CIO](https://cio.de/a/how-the-coachella-app-uses-your-data-in-a-not-creepy-way,3255257)) but was not read.
- No FHWA "planned special events" monitoring report was reviewed.
- No Romanian news found on CNAIR or police using live traffic data or Waze for festival egress.
