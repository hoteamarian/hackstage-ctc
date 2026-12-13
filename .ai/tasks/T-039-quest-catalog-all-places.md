# T-039: Un rând în catalogul de quest-uri pentru fiecare loc simulat
Prioritate: P0
Scop: motorul de ponturi și quest-uri al organizatorului poate trimite fanii nu doar la Central Stage. Fiecare zonă simulată de pe hartă are în catalog un quest (scene, experiențe, standuri) sau o ofertă (baruri, mâncare). Prin T-038, acestea apar la fan ca misiuni live.

Fișiere permise:
- `src/data/quests.ts`, **doar tabloul `CATALOG`**. Forma (`CatalogEntry`, `CatalogKind`) e a lui Marian și nu se schimbă; rândurile sunt ale lui Sebi (antetul fișierului).

Nu atinge: `src/quests/*` (planificatorul, regulile, șabloanele), `src/sim/*`, `src/store/*`, `src/data/zones.ts`, testele existente. **Niciun test nu se modifică.**

## De ce nu toate cele ~25 de pini
Motorul lucrează doar cu cele 17 zone simulate din `src/data/zones.ts`.
- **Intrările** (`intrare-nord`, `intrare-sud`) nu sunt destinații de quest.
- **Restul pinilor** (roata, Hype Play, top-up, stația, toaletele, punctul medical, help desk) nu sunt zone simulate, deci motorul nu are date despre ei. Roata și Hype Play au misiuni de sponsor (T-040).

Rămân **15 rânduri**: 3 scene, 5 activări, 7 oferte. Rândul existent `central-artist-nou` rămâne neschimbat.

## Rândurile, exact
Toate au `clueId: null`. Placeholderele `{puncte}`, `{artist}` și `{pana_la}` sunt ale șablonului; aplicația fanului transformă „puncte” în „Beach, Coins!” (T-038).

### Scene (`kind: "stage"`, `when: "during-set"`)
| id | zoneId | title | text | perk |
|---|---|---|---|---|
| `central-artist-nou` | `central-stage` | (neschimbat) | (neschimbat) | (neschimbat) |
| `arena-set` | `arena` | `{artist} la Arena până la {pana_la}` | `E loc în față. Primești {puncte} după indiciul de lângă scenă.` | `Acces pe culoarul din față` |
| `the-fool-set` | `the-fool` | `Stand-up cu {artist} la The Fool` | `Mai sunt locuri până la {pana_la}. Primești {puncte} după indiciul de la intrare.` | `Un suc din partea casei` |

### Activări (`kind: "activation"`, `when: "always"`)
| id | zoneId | title | text | perk |
|---|---|---|---|---|
| `promenada-tur` | `promenada` | `Fashion Street e liberă acum` | `Fă turul standurilor de pe Promenadă. Primești {puncte} la final.` | `−15% la merch Solaris Waves` |
| `parc-fara-coada` | `parc-distractii` | `Fără coadă la Parcul de distracții` | `Urcă în orice carusel acum și primești {puncte}.` | `O tură gratuită` |
| `muzeu-liber` | `muzeul-planetelor` | `Muzeul Planetelor e aproape gol` | `Intră acum, fără coadă. Primești {puncte} după indiciul din sala cu inele.` | `null` |
| `nova-topup` | `sponsor-2` | `Încarcă brățara la Nova Bank` | `La stand nu e coadă. Primești {puncte} când ajungi.` | `Top-up fără comision` |
| `lunar-incarcare` | `sponsor-3` | `Telefon descărcat? Lunar Mobile` | `Ai prize și baterii externe la stand. Primești {puncte} când ajungi.` | `30 de minute de încărcare gratuită` |

### Oferte (`kind: "offer"`, `when: "always"`): beneficiul adăugat la un pont spre acel loc
Titlul și textul nu apar la fan la oferte (pontul are textul lui), dar câmpurile sunt obligatorii. Se pun ca în tabel.

| id | zoneId | title | text | perk |
|---|---|---|---|---|
| `beraria-oferta` | `beraria` | `Ofertă la Berăria NIBIRU` | `Covrig cald la orice comandă.` | `Covrig cald gratuit la orice comandă` |
| `food-corner-oferta` | `food-corner` | `Ofertă la Food Corner` | `Limonadă mică la orice meniu.` | `Limonadă mică gratuită la orice meniu` |
| `bar-arena-oferta` | `bar-1` | `Ofertă la Bar Arena` | `Apă la orice comandă.` | `Apă plată gratuită la orice comandă` |
| `bar-central-oferta` | `bar-2` | `Ofertă la Bar Central` | `Pahar reutilizabil la prima comandă.` | `Pahar reutilizabil gratuit` |
| `bar-promenada-oferta` | `bar-3` | `Ofertă la Bar Promenadă` | `Limonade mai ieftine.` | `−10% la limonade` |
| `bar-intrare-oferta` | `bar-4` | `Ofertă la Bar Intrare` | `Sucuri și apă mai ieftine.` | `−10% la sucuri și apă` |
| `orbit-oferta` | `sponsor-1` | `Ofertă la standul Orbit Cola` | `Al doilea Orbit Cola gratuit.` | `Al doilea Orbit Cola gratuit` |

**Fără beneficii la alcool:** publicul Beach, Please! începe de la 14 ani, iar legea interzice reclama la alcool adresată minorilor. E o decizie.

## Criterii de acceptare
- [ ] `CATALOG` are 15 rânduri, cu id-urile și textele exact ca mai sus; TypeScript trece (`zoneId` e `ZoneId`).
- [ ] **`pnpm test` trece fără nicio modificare de test.** Testele lui Marian verifică scenariul (Central Stage 28–33% cu intervenții, cozile, vânzările pierdute).
  - Dacă pică un test, **nu schimba nici testele, nici regulile, nici planificatorul**.
  - Scrie în raport testul, valoarea așteptată și valoarea obținută, apoi oprește-te. Decidem noi cu Marian.
- [ ] Pe `/` (organizatorul), cu scenariul pornit, în Rezultate apar și alte quest-uri în afară de Central Stage (de exemplu Nova Bank, Muzeul Planetelor), cu textele din tabel, iar ponturile spre baruri au oferta în text.
- [ ] `pnpm lint` și `pnpm typecheck` trec.

Date de test: rândurile de mai sus.
