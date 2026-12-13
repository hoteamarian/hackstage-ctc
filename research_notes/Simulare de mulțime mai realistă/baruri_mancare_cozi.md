# Food and drink demand, bar and food service rates, and queue behaviour at large music festivals (calibration notes for the agent-based simulation)

Research date: 13 December 2026. Simulation being calibrated: ~20k visitors (target ~100k). Each visitor needs food or drink every 120–240 min (50/50 food vs drink, 65% food right after a set). 96 tills at bars and a Food Corner, each serving 1.5 payments/min. One pooled FIFO queue per zone. Average spend 25 lei at a bar and 40 lei for food. Patience 10–35 min, after which people balk. No reneging. At 23:00 the Food Corner queue reaches ~30 min.

Labels used below: VENDOR = a cashless, ticketing or POS vendor talking about its own product (marketing). INDEPENDENT = peer-reviewed or academic work. SURVEY = a bank or consumer poll. PRESS = journalism or organiser statements.

---

## 1. Demand: purchases per visitor, food vs drink split, spend, timing

### Takeaway
The best panel data come from Weezevent, a vendor, but they are aggregated over hundreds of events. A festival-goer spends about €28–30 per day on site, outside the ticket. About 63–65% of that goes on drinks and 29–35% on food. 91% buy drinks and 74% buy food. That works out to roughly 3–4 F&B transactions per attendee per day, and about three quarters of them are drink transactions. The simulation's 50/50 food-vs-drink count split and its 40-lei food / 25-lei drink averages together put ~62% of spend on food, which inverts the observed mix. No Romanian festival publishes total transactions or spend per head. Only top-up counts, bank-card shares and Revolut-user averages exist.

### Cited Findings
**European and French cashless panels (Weezevent, VENDOR data but large samples)**
- **Weezevent 2024 barometer, Europe:** 800 large events in 15 countries, >20M participants. Average daily spend per festival-goer was €81, of which €48 was the ticket. On-site daily spend: **bar €18.41** (+4%), **catering €9.74** (+5%), merch/other €4.37. Bar and catering together are 35% of the daily basket. Standard 50 cl beer €7.13, premium 50 cl €8.34, 33 cl soft drink €3.40. Bar sales by type: beer 68%, wine 15%, spirits/cocktails 9%, soft drinks 8%. 74% of top-ups were made online. 48% of festival-goers top up exactly once. Weezevent claims cashless cuts bar waiting time by 30%. — [Weezevent barometer 2024](https://weezevent.com/en-gb/blog/barometer-festivals-2024/)
- **Weezevent 2025 barometer, France:** 25 major festivals of 15k–300k attendees. **€29.92 per festival-goer per day** outside the ticket (+6%). Revenue mix: **drinks 63%, food 29%**, merch 3%, cashless fees 2%, other 3%. **91% of festival-goers buy drinks and 74% buy food.** **Food: 2.3 transactions per festival** on average (multi-day festivals). Beer: 70% of festival-goers buy it, **0.74 L per festival-goer per day** (≈1.5 × 50 cl), 2.40 L per buyer per festival, €16.2/L, €11.97 per festival-goer per day. Bar order mix: soft drinks 18% of orders, cocktails/spirits 13%, water 7%. Large festivals spend +7% per head vs the panel average, small ones −10.5%. — [Weezevent barometer 2025](https://weezevent.com/en-gb/blog/festival-barometer-2025/)
- **Weezevent 2022:** 500 large events in 20 countries, **43 million cashless transactions**, 5.5M devices. On-site turnover split: **bar 59%, catering 30%**, merch 5%, other 6% (in 2018 the bar share was 64% and catering 27%). At 1–2-day events the average attendee tops up 1.4 times, and 60% top up before arriving. — [Weezevent blog, online cashless experience](https://weezevent.com/en-ca/blog/online-cashless-experience/)
- **PlayPass, summer 2019:** >250 events in 22 countries, **12.82M cashless transactions worth €78M ($85M)**, implying an **average transaction of about €6.1** (my calculation). — [Pollstar, Oct 2019](https://news.pollstar.com/2019/10/04/85-million-worth-of-cashless-transactions-playpass-celebrates-biggest-summer-to-date/)
- **Ticket Fairy bar calculator (VENDOR, uncited rules of thumb):** the worked festival example has 25,000 drinks for 4,000 attendees over ~10 h, i.e. ≈6.25 drinks per attendee per day and ≈0.6 per hour. **~50% of bar revenue falls in the 2 hours around the peak.** Reference per-head spend for a "festival day" is $60 bar + $25 food. — [Ticket Fairy bar revenue calculator](https://www.ticketfairy.com/tools/bar-revenue-calculator)
- **Peak window:** a bar-equipment vendor asserts the festival bar peak lasts "about ninety minutes", with no supporting data. — [Cocktail-O-Matic](https://cocktailomatic.com/blog/running-festival-bar-operations/)
- A vendor blog claims cashless pays off most in the ~20-minute changeover between the opening act and the headliner, when queues eat into beverage sales. This is a claim, not measured data. — [Ticket Fairy blog](https://www.ticketfairy.com/blog/cashless-society-future-of-festival-transactions)

**Romania (UNTOLD, Neversea, Electric Castle)**
- **UNTOLD 2026:** **>160,000 wristband top-up transactions** with cards from 90 countries. 1 in 2 cards used was a Banca Transilvania card. **55% of top-ups were made online in the UNTOLD app.** "Pay with BT Pay" transactions were +56% vs 2025. — [StartupCafe](https://startupcafe.ro/peste-160000-tranzactii-incarcare-bratari-festival-realizate-carduri-90-tari-untold-2026-105274); [Banca Transilvania press release](https://www.bancatransilvania.ro/news/en/comunicate-de-presa/la-untold-2026-au-fost-peste-160000-de-tranzactii-pentru-incarcarea-bratarilor-de-festival-realizate-cu-carduri-din-90-de-tari) (BT page returned 403 to my fetch, so figures were taken via the StartupCafe and RevistaBiz coverage)
- **UNTOLD, article of 19 Aug 2024 (edition year implied):** ">150,000 transactions" at the festival. About 1 in 3 cards used for top-ups was a BT card, and >45% of festival transactions were made with BT cards. **Ambiguous:** with ~427k attendances this cannot be all wristband purchases, so it most likely counts card or top-up transactions. — [StartupCafe 2024](https://startupcafe.ro/?p=28189)
- **UNTOLD attendance:** 427,000 (2024), 470,000 (2025), >500,000 over 4 days (6–9 Aug 2026, ≈125k/day). — [Romania Insider 2025](https://www.romania-insider.com/life/untold-attendance-cluj-august-2025); [Pollstar 2026](https://news.pollstar.com/?p=1223677); [Romania Insider 2024](https://romania-insider.com/untold-numbers-aug-2024)
- **UNTOLD 2025:** organisers claim a €120M regional economic impact. This is not cashless spend. — [Romania Insider](https://www.romania-insider.com/untold-festival-economic-impact-cluj-2025)
- **Revolut users only, article of 16 Aug 2022:** ~€5M spent around Neversea, Electric Castle and Untold. Average transaction per Revolut payment: **Neversea €35.00, Electric Castle €35.33, Untold €34.80**. Untold: spend ×2, transactions +44%, spend per user +52% vs the prior year. Electric Castle: volume +144%, transactions +45%. — [Forbes România](https://www.forbes.ro/utilizatorii-revolut-din-peste-34-de-tari-au-facut-plati-de-5-milioane-de-euro-la-neversea-electric-castle-si-untold-282344)
- **Prices:** UNTOLD 2025 draft beer 31 lei (Corona) to 33 lei (Hoegaarden), all purchases via RFID wristband. — [StiriPeSurse / search result](https://www.stiripesurse.ro/cresterea-de-tva-loveste-si-festivalurile-cat-scot-romanii-din-buzunar-pentru-apa-sau-bere-la-untold_3784252.html). UNTOLD 2016: beer ≈7 lei, hamburger ≈20 lei, cocktail ≈16 lei. — [Alba24, 2016](https://alba24.ro/jurnal-de-festivalier-ce-a-ramas-nespus-despre-untold-patru-nopti-de-faded-si-cozi-510417.html)
- **Raiffeisen Bank × Appinio survey, June 2025** (SURVEY: n=1,000 Romanian internet users aged 18–65): **average spend 850 lei per festival per person**, >950 lei for under-35s, and 3 in 10 budget 300–500 lei. Preferred payment: cash 45%, phone 44%, card 40%, organiser wristband 27%. The survey does not split spend into food and drink. — [RevistaBiz](https://www.revistabiz.ro/participantii-la-festivaluri-prefera-platile-digitale-bugetul-de-cheltuieli-variaza-intre-300-si-500-de-lei/)
- **Barclaycard, UK, 2017:** food and drink is 27% of a festival-goer's budget (SURVEY; sample size not stated). — [Hospitality & Catering News](https://www.hospitalityandcateringnews.com/2017/07/festivals-offer-new-opportunities-merchants-pop-commerce-grows/)
- **Electric Castle** has been fully cashless since 2016, with an Intellitix RFID deployment for ~100,000 attendees. No spend per head has been published. — [Intellitix](https://intellitix.com/hub/intellitix-joins-forces-electric-castle-festival-deploy-cashless-payment-technology)

### Inferences
- **Transactions per attendee per day.** Weezevent 2024 gives €18.41 bar and €9.74 food per day. A bar ticket averages about one 50 cl beer (€7.13) and a food ticket an assumed ~€10–12 (no source for the food ticket size). That implies **≈2.5–3 bar transactions + ≈0.8–1 food transaction per attendee per day, ≈3.5–4 F&B transactions in total**. This fits the PlayPass average of ~€6 per transaction. Over 8–10 h on site, that is **one purchase every ~130–170 min**, consistent with the simulation's 120–240 min interval (mean 180 min, a little low).
- **Food vs drink.** By count, drinks are ~70–75% of transactions and food ~25–30%. By value, drinks are ~63–65% and food ~29–35%. Moving the 50/50 draw to roughly **72/28 drink/food** would reproduce the observed value split with the current 25/40-lei tickets: 0.72·25 = 18 lei of drink against 0.28·40 = 11.2 lei of food per purchase occasion, i.e. 62%/38%.
- **Lei values.** At ~5 lei/€ (assumed rate), Weezevent's €28–30/day ≈ **140–150 lei per attendee per day on F&B**. UNTOLD beer at 31–33 lei sits above the simulation's 25-lei bar average, and Electric Castle's 21 lei sits below it. 25–30 lei is defensible for a mixed bar basket (water and soft drinks pull it down). For 40 lei food I found no Romanian source.
- **Revolut averages.** The ~€35 Revolut "transaction" at Romanian festivals almost certainly reflects **wristband top-ups and city spending**, not single bar purchases. Do not use it as a ticket size.
- **Peak shape.** If ~50% of bar revenue falls in a 2-hour window, the peak arrival rate is ~2.5× the 10-hour mean. This is uncited vendor guidance, but it matches the claim of a "90-minute peak". The simulation's "65% food right after a set" is a plausible mechanism, but I found no data quantifying post-set surges.

### Gaps
- No official total of purchase transactions, spend per head, or drink/food split from UNTOLD, Neversea, Electric Castle, Saga or Beach Please. Only top-up counts and bank or Revolut shares are published.
- No independent hour-by-hour sales curve, and no measured spike around a headliner or changeover. ATVENU's 2022 hourly charts page returned 404.
- No figures from Tappit, Glownet, Billfold or Paylogic on transactions per attendee per day.
- No published Romanian festival food prices or average food ticket. The 40-lei assumption is unverified.
- A search summary reported Electric Castle 2025 prices of beer 21 lei, cocktail >32 lei and prosecco 36 lei, but I could not tie it to a specific article URL, so it is unverified. The inference about Electric Castle's 21-lei beer below rests on this.

---

## 2. Supply: till and bartender throughput, payment-method speed, points of sale per attendee

### Takeaway
The only sourced bartender productivity figure is Weezevent's 2022 benchmark: **60 orders per hour per bartender on average (range 40–120)**, i.e. **1.0 order/min (0.67–2.0)**. The simulation's 1.5/min is in range but above the average, and food stalls (cooking) are likely slower; I found no measured food-stall rate. Weezevent's staffing rule of **1 bartender per 200 attendees** almost exactly matches the simulation's 96 tills for 20k (1 per 208). Scaling to 100k implies ~480–500 tills. Payment method changes payment time from ~15–45 s (cash) to ~2–3 s (tap), but order taking and pouring, not the tap, are the bottleneck.

### Cited Findings
- **Weezevent, 2022:** "average productivity of a bartender is 60 orders per hour (with a minimum of 40/hour and a maximum of 120/hour)". Click & collect shortens the time per order by ⅔ (VENDOR). — [Weezevent](https://weezevent.com/en-ca/blog/online-cashless-experience/)
- **Weezevent staffing recommendations (2025, VENDOR guidance, not measured):** 1 bartender per 200 people, 2 m of counter per server, 1 manager per 6 servers, 1 prep staff per 2 servers, 1 beer tap per 3 servers. — [Weezevent barometer 2025](https://weezevent.com/en-gb/blog/festival-barometer-2025/)
- **Ticket Fairy (VENDOR, uncited):** a practical bartender handles ~90 drinks/h at peak; staff 1 bartender per 75–100 drinks/h of peak demand. — [Ticket Fairy calculator](https://www.ticketfairy.com/tools/bar-revenue-calculator)
- **Cocktail-O-Matic (VENDOR estimate):** cocktails made from scratch run 30–60/h per bartender; a self-service machine does ~60/h per outlet on 3-ingredient cocktails; a 6-ingredient cocktail takes ~2× as long by hand. — [Cocktail-O-Matic](https://cocktailomatic.com/blog/running-festival-bar-operations/)
- **Payment time (VENDOR or secondary):** tap-and-go takes <2 s, against 15–45 s for cash. Card tap takes 2–3 s, against 15–30 s for cash with change. "The tap itself is never the bottleneck… the honest input is order-taking speed." — [Conpay](https://conpay.co/resources/how-cashless-payments-work-at-a-festival); [Conpay cash vs cashless](https://conpay.co/resources/cashless-payments-vs-cash-at-events). Intellitix claims transaction time falls from 90 s to an average of 15 s with its POS (VENDOR; page timed out on fetch, figure taken from the search snippet). — [Intellitix ITX Cashless](https://www.intellitix.com/itxcashless)
- **Mercedes-Benz Stadium:** after going cashless it reported a 20–30 s cut in wait times at peak (single-venue self-report, via search summary; which linked page it came from is unverified). — [Front Office Sports](https://frontofficesports.com/article/venues-mobile-ordering-new-landscape/)
- **Festival No. 6, UK:** >2,000 bar transactions across 6 tills (Fingopay case study). The duration was not given in the snippet, so no rate can be derived. — [DMA case study](https://dma.org.uk/article/case-study-transforming-payments-at-festival-no-6)
- **Purple Guide and points-of-sale ratios:** I found no Purple Guide ratio of bars or food outlets per 1,000 attendees. Festival Insights asked whether there should not be "recognised ratios of concession to numbers expected", which implies no agreed standard exists. Food-stall caps are set by local health authorities. — [Festival Insights 2016](https://www.festivalinsights.com/2016/10/festivals-caterers-shared-risk/); [Ticket Fairy search results](https://www.ticketfairy.com/blog/feeding-50000-per-hour-festival-food-court-design-strategies.md)
- **Service-time distribution (INDEPENDENT, call-centre analogue):** in Brown et al. (JASA 2005), a bank call centre over one year, service times were **lognormal** ("an amazingly good imitation of a straight line" on a log Q–Q plot, though exact lognormality is rejected by the KS test). Mean/SD/median in seconds: overall **201/248/124 (CV≈1.23)**; regular service **179/189/121 (CV≈1.06)**. The paper gives the approximation E[W, M/G/N] ≈ E[W, M/M/N]·(1+Cs²)/2. Neither service nor patience is exponential. — [Brown et al. 2005, PDF](https://faculty.wharton.upenn.edu/wp-content/uploads/2012/04/Brown-etal-CCdata.pdf)

### Inferences
- **Bar till rate.** **1.0/min** (Weezevent average) is the better central value. 1.5/min corresponds to a fast, beer-only, cashless bar. Cocktail-heavy bars run 0.5–1.0/min.
- **Food Corner rate.** With no sourced figure, ~0.5–1.0/min per serving point is a cautious assumption for hot food with pre-made components.
- **Service-time model.** Use lognormal service times with **CV ≈ 1** (by analogy to Brown et al.) rather than the current deterministic 1.5/min. Under the M/G/N approximation, CV≈1 leaves mean waits about the same as exponential, while a deterministic service time roughly halves them. A deterministic simulation therefore **understates** queues.
- **Scaling.** At 1 bartender per 200 attendees, 100k visitors need ~500 bar staff or tills. Rough peak check at the current 20k: ~2.6 bar purchases per person per day, with ~50% in 2 h, gives 20,000×2.6×0.5/120 min ≈ 217 arrivals/min. Capacity is 96 tills × 1.0–1.5/min = 96–144/min, so a ~30-minute peak queue is the expected order of magnitude. This is an inference from vendor rules of thumb.

### Gaps
- No independent, measured bartender or till rates from festivals, no rates split by cash, card, cashless and tokens, and no food-stall throughput.
- No Purple Guide numeric guidance on bars or food per attendee; the Purple Guide itself is behind a paywall and was not consulted directly.
- Billfold, Tappit, Glownet and Paylogic publish no throughput figures that I could find.

---

## 3. Queue behaviour: festival queue times, balking, reneging, patience distributions, pooled vs separate queues

### Takeaway
Festival-goers **do renege**. In a UK survey 36% said they had left a queue because of its length, and stated tolerance is ~9 min against a reported ~19 min average queue. The simulation's "nobody leaves a queue once in it" is therefore unrealistic. In retail field data (Lu et al. 2013), customers balk based on **visible queue length** (headcount), not expected wait or staffing. The effect is non-linear and grows sharply at 10–15+ people. In call-centre data, patience follows a mixture of lognormals with ~8% instant balkers and a heavy tail. The share abandoning grows roughly linearly with mean wait: P(abandon) ≈ E[W] / mean patience. On pooling, one long pooled queue can increase walk-aways because it *looks* longer.

### Cited Findings
**Festival and hospitality evidence**
- **Barclaycard, UK, 2017** (SURVEY; sample size not stated): **36% of festival-goers have left a queue because of its length**. **36% buy less food and drink when service is slow.** **25% choose food or drink based on queue length.** **Maximum acceptable wait is 9 min, while the average queuing time is 19 min.** — [Hospitality & Catering News, 17 Jul 2017](https://www.hospitalityandcateringnews.com/2017/07/festivals-offer-new-opportunities-merchants-pop-commerce-grows/)
- **Tails Cocktails survey, UK, 2019:** more than a quarter of drinkers had left one bar for another because they were tired of waiting (bars in general, not festivals; via search summary). — [Morning Advertiser](https://www.morningadvertiser.co.uk/Article/2019/11/08/Long-queue-times-could-drive-customers-away-research-reveals/)
- **UOC market study, Spain, 2024:** 99% of concert-goers surveyed reported problems with bar service, such as long queues or order mistakes, and speed mattered more than anything else (via search summary). — [UOC news](https://www.uoc.edu/en/news/2024/metabar-to-eliminate-queues-for-drinks-at-concerts)
- **UNTOLD, first-hand accounts (PRESS or blog, anecdotal):**
  - 2016: entry took ~1 h 40 min, toilet queues were "at least half an hour", and the top-up ("Credit Point") queues were "endless". After midnight the group stopped buying drinks because toilets were unreachable. A commenter disputed this, saying waits were at most 30 min. — [Alba24](https://alba24.ro/jurnal-de-festivalier-ce-a-ramas-nespus-despre-untold-patru-nopti-de-faded-si-cozi-510417.html)
  - 2023: 50 min at security and wristband check. — [Playtech](https://playtech.ro/2023/untold-2023-sau-cum-avem-si-noi-in-romania-un-festival-ca-afara/)
  - Electric Castle 2022: shuttle-bus queues of 5–7 h, and the quote "I stood in queues longer than in the festival". — [Actual de Cluj](https://actualdecluj.ro/electric-castle-ziua-3-toate-drumurile-au-dus-la-coada-participant-am-stat-mai-mult-la-coada-decat-in-festival-val-de-ironii-pentru-proasta-organizare/)
- **Vendor estimate (VENDOR, unnamed data):** bar abandonment of 12–29% across queue types. — [Zeour blog](https://www.zeour.co.uk/blog/virtual-queueing-music-festivals-europe-2026)

**Retail and food-service field data (INDEPENDENT)**
- **Lu, Musalem, Olivares & Schilkrut, *Management Science* 59(8), 2013.** Setting: the deli counter of a big-box supermarket in a working-class area. Data: video-recognition snapshots of queue length and number of staff, matched to POS and loyalty-card data (>60% of transactions matched).
  - Queues have a **non-linear** effect on purchase incidence. **At 15+ people in line, purchase incidence falls from 30% to 27% (−10% sales).**
  - Customers react to the **number of people in line, not to staffing**, so they do not adjust for how fast the line moves.
  - Going from 5 to 10 people in line is equivalent to a **3.22% price increase**; going from 10 to 15 is equivalent to an **8.26%** increase.
  - Waiting sensitivity is heterogeneous and **negatively correlated with price sensitivity**: less price-sensitive, higher-value customers walk away more.
  - **"Pooling multiple queues into a single queue with multiple servers may lead to more customers walking away"**, because the pooled line looks longer.

  — [Working paper PDF](https://business.columbia.edu/sites/default/files-efs/pubfiles/4642/deli_paper%200523_2011-%20post.pdf); [INFORMS](https://pubsonline.informs.org/doi/fpi/10.1287/mnsc.1120.1686)
- **Allon, Federgruen & Pierson, *M&SOM* 13(4), 2011.** Setting: fast-food drive-thrus in Cook County, IL, structural demand estimation. Customers place a very high cost on waiting. Secondary coverage reports that each extra second reduces willingness to pay by at least ~4 cents, and that the data support the industry rule that a **7-second faster service ≈ +1% market share**. Exact elasticities were not verified in the full text. — [Columbia Business School](https://business.columbia.edu/faculty/research/how-much-reduction-your-customers-wait-worth-empirical-study-fast-food-drive-thru); [Kellogg Insight](https://insight.kellogg.northwestern.edu/article/how_much_is_your_customers_time_worth)

**Patience and abandonment theory and data (INDEPENDENT, mostly call centres)**
- **Mandelbaum & Zeltyn, "Data-Stories about (Im)Patient Customers in Tele-Queues" (2013):**
  - On a day when an Israeli bank's agents could not answer, ~12,000 callers gave an uncensored patience sample: **mean 302.6 s, SD 399 s**, with some waiting ~30 min.
  - The best fit is a **mixture of 5 lognormals**: 8.1% with mean 6 s (**≈8% instant balkers, "an atom at the origin"**), 70.2% with mean 252 s, 19.3% with mean 515 s, and small components at ~790 s and ~1,510 s. The tail beyond 10 min fits a **Generalized Pareto (power tail)**.
  - Typical tele-customer patience is **5–20 min**, and average patience is usually **≥2× the average service time**.
  - In well-run centres only 1–5% abandon. In an overloaded telecom centre only 24% of calls were answered, with peak-hour mean wait ≈15 min and some waits >20 min.
  - Abandonment is estimated from the linear relation **P{abandon} = θ·E[W]**, where θ = 1/mean patience; it holds exactly for exponential patience and robustly beyond.

  — [Technion PDF](https://aviman.technion.ac.il/files/References/impatience_data_stories_final.pdf)
- **Brown et al. (JASA 2005), US/Israeli bank call centre:** ~80% of callers were served and **~20% abandoned**. From the slope of P(abandon) against mean wait, **mean patience ≈ 446 s (~7.4 min)**. Patience is not exponential. — [Brown et al. PDF](https://faculty.wharton.upenn.edu/wp-content/uploads/2012/04/Brown-etal-CCdata.pdf)
- **Palm's law:** irritation is proportional to the hazard rate of patience. Mandelbaum & Shimkin (2000) give rational abandonment rules for increasing, decreasing and increasing-then-decreasing hazards. Data often show a high early hazard (balkers) followed by a flat or decreasing hazard. — [Technion lecture](https://serveng.technion.ac.il/files/Lectures/Patience_Lecture_Generic_2012W.pdf); [Mandelbaum & Shimkin 2000](https://webee.technion.ac.il/shimkin/PAPERS/2000Mandelbaum_Shimkin.pdf)

**Pooled vs dedicated queues (INDEPENDENT)**
- **Song, Tucker & Murrell, *Management Science* 61(12), 2015.** Setting: ~231k emergency-department visits, 2007–2010. **Dedicated per-physician queues cut length of stay by ~10% (≈32 min for a medium-severity patient)** compared with a pooled queue. The mechanism is behavioural: ownership and less social loafing among servers. Interview figures differ (17% shorter length of stay, 9% shorter waits). — [INFORMS](https://pubsonline.informs.org/doi/fpi/10.1287/mnsc.2014.2118); [Wharton Knowledge](https://knowledge.wharton.upenn.edu/article/shortening-er-wait-times)
- Classic counterpoints: Rothkopf & Rech (1987), "Combining queues is not always beneficial"; van Dijk & van der Sluis (2009), "Pooling is not the answer" (cited in the Song et al. literature summary above).

### Inferences
- **Add reneging.** Draw patience from a lognormal (or a lognormal mixture) with **~5–10% near-zero balkers** and a heavy right tail. Festival-specific evidence points to *stated* tolerance ≈9 min and *experienced* average waits ≈19 min. The simulation's uniform 10–35 min patience used only for balking is too generous for joining and too strict at the tail. A reasonable calibration is a median of ~8–10 min, mean ~12–15 min, and a tail out to 30+ min (headliner-motivated agents).
- **Balk on queue length.** Base the balking decision on visible queue length (headcount per till, or the pooled line length), not on true expected wait (Lu et al.). Use a non-linear function that rises sharply at ~10–15 people per visible line.
- **One pooled FIFO queue per zone.** This makes service faster in theory but makes the line look longer. If agents balk on length, a pooled zone queue will over-generate balking relative to per-till lines (Lu et al.). Per-till lines bring jockeying. I found no festival data on jockeying rates.
- **Overall abandonment.** Use P(abandon) ≈ E[W]/mean patience as a sanity check. At a 30-minute Food Corner queue and ~15-minute mean patience, a large share of arrivals would leave. That conflicts with "nobody leaves" and means the current model overstates realised queue length *and* overstates sales.

### Gaps
- No measured festival bar or food queue-time distributions, and no measured festival balking or reneging rates (only surveys and anecdotes).
- No theme-park F&B balking studies were found in the time available.
- No data on jockeying between parallel festival bars.
- Barclaycard's sample size and method are not published.

---

## 4. Revenue lost to queues, and the effect of faster payment, mobile ordering and pre-order

### Takeaway
The one rigorous estimate is retail: Lu et al. found a **~10% sales drop when queues reach 15+ people**. Festival figures are almost all vendor-reported before/after uplifts from going cashless: **+22–24% bar spend per head** (UK festivals), up to +40–50% (a US venue on Billfold), and +35–70% (Intellitix's claim). These bundle speed with other effects (no cash constraint, unspent balances) and are not controlled. Uncited vendor rules put peak-hour revenue lost to abandonment at **15–20%**.

### Cited Findings
- **Lu et al. 2013 (INDEPENDENT):** 15+ people in queue gives −10% sales (30%→27% purchase incidence). Queue length acts like a price increase (5→10 people ≈ +3.22%, 10→15 ≈ +8.26%). — [PDF](https://business.columbia.edu/sites/default/files-efs/pubfiles/4642/deli_paper%200523_2011-%20post.pdf)
- **Allon et al. 2011 (INDEPENDENT):** in drive-thrus, 7 s faster ≈ +1% market share; ≥$0.04 of willingness to pay lost per second of wait (secondary coverage). — [Kellogg Insight](https://insight.kellogg.northwestern.edu/article/how_much_is_your_customers_time_worth)
- **Barclaycard 2017 (SURVEY):** 36% of festival-goers buy less food and drink when service is slow. — [Hospitality & Catering News](https://www.hospitalityandcateringnews.com/2017/07/festivals-offer-new-opportunities-merchants-pop-commerce-grows/)
- **Ticket Fairy (VENDOR, uncited):** operators lose **15–20% of peak-hour revenue to queue abandonment**. — [Ticket Fairy calculator](https://www.ticketfairy.com/tools/bar-revenue-calculator)
- **PlayPass clients (VENDOR-published, self-reported):** Standon Calling and 2000trees each reported **+24% bar spend per head in their first cashless year**, and Black Deer reported a "significant" uplift. — [Pollstar 2019](https://news.pollstar.com/2019/10/04/85-million-worth-of-cashless-transactions-playpass-celebrates-biggest-summer-to-date/); [IQ Magazine](https://www.iqmagazine.com/?p=92723)
- **Jika Jika! (UK, Event Genius NFC):** +23% spend per attendee vs its 2017 event. — [RFID Journal](https://www.rfidjournal.com/?p=68301)
- **Avant Gardner, Brooklyn (Billfold RFID POS):** F&B per person rose from $28–32 to $44 (+40–50%), above the 20–25% the operator expected. — [RFID Journal](https://www.rfidjournal.com/?p=67300)
- **Intellitix (VENDOR):** claims 35–70% higher per-guest spend and transaction time cut from 90 s to 15 s (search snippet; the page did not load). — [Intellitix](https://www.intellitix.com/itxcashless)
- **Tappit (VENDOR, secondhand):** ~22% higher takings after going cashless; the underlying study is not shown. — [Ticket Fairy blog](https://www.ticketfairy.com/blog/cashless-venues-in-2026-implementing-card-mobile-payments-to-boost-sales-and-speed)
- **Mysteryland and Lollapalooza (Billboard, paywalled; via search summary):** SFX said Mysteryland attendees spent double on merch and concessions compared with similar events. Lollapalooza's organiser said "one-third of the increase is directly attributable to cashless". — [Billboard](https://www.billboard.com/pro/cashless-wristbands-big-bucks/)
- **Weezevent (VENDOR):** cashless cuts bar waiting time by **30%**; click & collect cuts time per order by **⅔**. — [Barometer 2024](https://weezevent.com/en-gb/blog/barometer-festivals-2024/); [Weezevent blog](https://weezevent.com/en-ca/blog/online-cashless-experience/)
- **Stadiums:**
  - Oracle 2019 (SURVEY, n=2,008 sports fans): 58% would spend more with no wait at all, and 59% would spend more if waits were halved. These are stated intentions.
  - Live Nation amphitheatres: +20% per-cap across >50 Listo locations (VENDOR).
  - Jacksonville Jaguars: app users spend +60% per fan (selection bias: app users against everyone).
  - Mercedes-Benz Stadium: waits 20–30 s shorter at peak after going cashless.

  All via search summaries. The search summary did not say which of the linked pages each figure came from, so the mapping is unverified. — [Oracle fan experience report](https://www.oracle.com/a/ocom/docs/dc/em/fan-experience-report-fb.pdf); [Front Office Sports](https://frontofficesports.com/article/venues-mobile-ordering-new-landscape/); [Listo statistics](https://www.getlisto.io/statistics/stadium-fb-operations-statistics)

### Inferences
- **Lost revenue for the simulation.** The defensible central assumption is **~10% of potential F&B sales lost at peak queues of 15+ people per line** (Lu et al.), with **15–20% at peak hour** as an upper vendor figure. Treat cashless uplifts of +20–25% as an upper bound on "what faster service is worth", because they also include behavioural effects of prepaid balances.
- **Reporting.** If the simulation reports "revenue lost to queues", it should equal balked plus reneged agents × their intended ticket (25 or 40 lei). That requires reneging (section 3) to be implemented.

### Gaps
- No independent, controlled festival study isolating the revenue effect of queue length or service speed.
- No sourced "every minute of queue costs X" figure for festivals; only the drive-thru per-second estimate.
- No Romanian festival data on uplifts from going cashless.

---

## 5. Wait-time information: does showing live waits redistribute demand, and by how much?

### Takeaway
Evidence that posted waits shift demand is solid, but the *size* of the shift is small or unquantified. At Walt Disney World, waits posted in the app (rounded up to 5 min) produce **oscillations between neighbouring rides**, and simulations show that rounding and information delay amplify them. In a hospital network, delays estimated from historical averages also produce oscillation. In Hong Kong's emergency departments only **~3.1% of patients** responded to posted waits, though urgency makes that a hard case. In a festival survey **25% say they choose food or drink by queue length**. Announcements can *increase* abandonment.

### Cited Findings
- **Nirenberg, Daw & Pender, Winter Simulation Conference 2018 (INDEPENDENT):**
  - Walt Disney World posts waits in its app rounded **up** to the nearest 5 min. The authors scraped them ~once per minute for ~50 attractions.
  - They observed oscillations between neighbouring, similar rides (Rock 'n' Roller Coaster and Tower of Terror): when one wait rises, guests shift to the other.
  - Their model uses a generalized multinomial logit choice on delayed, rounded queue length: P(choose i) ∝ g(Q_i(t−Δ)). Rounding and delay both create oscillations, which grow with the rounding step and with the delay. Even Δ=0.05 with rounding to 1 oscillates.

  — [WSC 2018 paper PDF](https://www.informs-sim.org/wsc18papers/includes/files/343.pdf)
- **Dong, Yom-Tov & Yom-Tov, *Management Science* 2019 (INDEPENDENT):** patients take posted delay information into account when choosing emergency departments, which can improve network coordination. Delay estimators based on historical averages can cause oscillation and longer average waits when patients are delay-sensitive. There is empirical evidence from US hospital networks. — [INFORMS](https://pubsonline.informs.org/doi/fpi/10.1287/mnsc.2018.3048); [TAU PDF](https://engineering.tau.ac.il/sites/engineering.tau.ac.il/files/The%20Impact%20of%20Delay%20Announcements%20on%20Hospital%20Network%20Coordination%20and%20Waiting%20Times.pdf)
- **"Patient Sensitivity to Emergency Department Waiting Time Announcements", *M&SOM* (INDEPENDENT):** >1.3M visits to 17 public emergency departments in Hong Kong. **~3.1% of patients are sensitive to the announced wait**, and they will travel an extra **4.8 km to save 1 hour**. Urgent patients respond less (via search summary). — [INFORMS](https://pubsonline.informs.org/doi/fpi/10.1287/msom.2022.0457)
- **Mandelbaum & Zeltyn 2013 (INDEPENDENT):**
  - Announcements during the wait "have been often found to encourage or trigger abandonments".
  - At a small Israeli bank (wait estimates from <1 min to >5 min, ~90% of callers got no announcement), customers with **no announcement were the least patient**, and those promised <1 min grew impatient after ~2.5 min.
  - Spikes in abandonment follow periodic announcements.

  — [Technion PDF](https://aviman.technion.ac.il/files/References/impatience_data_stories_final.pdf)
- **Barclaycard 2017 (SURVEY):** 25% of festival-goers choose food or drink based on queue length. — [Hospitality & Catering News](https://www.hospitalityandcateringnews.com/2017/07/festivals-offer-new-opportunities-merchants-pop-commerce-grows/)
- **Disney posted waits are often inaccurate** (they are measured differently from what guests experience). A Duke project modelled the gaps between posted and actual waits. — [Popular Science](https://www.popsci.com/touring-plan-app-disney-lines/); [Duke Big Data](https://bigdata.duke.edu/projects/smarter-routing-at-theme-parks)

### Inferences
- **Modelling an "app shows live waits" feature.** Give a minority of agents (order of **~25%**, from Barclaycard; physical-queue festivals sit above the ED's 3.1%) a logit choice over zones, using wait that is **lagged** (e.g. 1–5 min refresh) and **rounded** (e.g. 5 min). Expect herding and oscillation between nearby bars; this is a realistic emergent result worth showing.
- **Expected benefit.** Expect a modest benefit in average wait and balking, with the risk of oscillation. Mitigations: smaller rounding, shorter lag, or wait *ranges* rather than point values.
- **Patience under announcements.** Announced waits can raise patience for some customers and trigger abandonment for others. If agents see a long posted wait, they should balk *before* walking over rather than after arriving.

### Gaps
- No published festival-app study quantifying demand shift from posted bar or food waits. No published Disney or Universal figure for the share of guests rerouted by app wait times.
- No data on how festival-goers trade walking distance against posted wait (the only distance-for-time trade-off found is ED patients: 4.8 km to save 1 h).
