# Handover pentru Gemini (executant), 12 dec 2026, seara

Citește la începutul sesiunii: `.ai/GEMINI.md`, fișierul ăsta, apoi task-ul primit din `.ai/tasks/`. Unde `.ai/GEMINI.md` se contrazice cu fișierul ăsta, câștigă fișierul ăsta.

## Schimbat după integrare (12 dec, noaptea): path-urile noi
Regulile rămân la fel; s-au schimbat doar locurile:
- **Folderul de lucru e `C:\Hackathon\hackstage-ctc-v2`**, branch-ul `sebi`. Folderul vechi `C:\Hackathon\hackstage-ctc` nu se mai folosește.
- `GEMINI.md` și `CLAUDE.md` sunt acum în `.ai/`.
- **pnpm**, nu npm.
- Paginile fanului sunt în `src/app/app/` (`/app`, `/app/harta`, `/app/misiuni`, `/app/comoara`, `/app/pass`, `/app/shop`, `/app/shop/comenzi`). Link-urile se scriu doar cu `FAN_ROUTES` din `src/components/nav.ts`, niciodată ca text (`"/map"`).
- `src/lib/data/` nu mai există.
- Codul lui Marian (organizatorul, `src/store/`, `src/sim/`, `src/quests/`, `src/sync/`, `src/night/`, `src/components/{organizer,fan,map2d,charts}/`) nu se atinge.
- Nu faci commit și nici push. Push-ul îl face Claude, doar pe `sebi`, când zice Sebi.

## Cum lucrezi
- Faci doar task-ul cerut și atingi doar fișierele din „Fișiere permise”. Dacă îți lipsește ceva din alt fișier, scrii în raport; nu-l modifici.
- Nu schimbi textele vizibile decât dacă task-ul o cere explicit.
- La final, în PowerShell:
  ```
  $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
  pnpm lint
  pnpm typecheck
  pnpm test
  ```
  Proiectul folosește **pnpm**. Serverul dev (`pnpm dev`) rulează deja la `http://localhost:3000`; verifici rutele `/app/*` cu `Invoke-WebRequest -UseBasicParsing`.
- Nu ai browser automat. Scrie onest în raport ce n-ai putut verifica vizual și dă pașii „Cum testez” pentru Sebi (telefon 390 px, desktop 1440 px).
- Raportul merge în `.ai/reports/` (același nume ca task-ul): STATUS, fișiere, ce ai făcut, criteriile bifate doar dacă le-ai verificat, întrebări.
- Nu faci commit și nici push. Le face Claude după review.

## Regulile produsului
- **Moneda se scrie exact „Beach, Coins!”** (cu virgulă și semnul exclamării); niciodată „Beach Coins” sau „Beach, Coins!.”.
- **XP vine doar din biletele scanate** (`scanTicket`). Misiunile și hunt-ul dau doar Beach, Coins! (și vouchere).
- **Beach, Coins! se schimbă doar prin `addPoints(source, amount, label)`** din `src/components/pass/pass-store.ts`.
- Doar mărci și sponsori fictivi. Fără logo-uri sau imagini terțe.
- Totul rulează în browser: localStorage `fanpass:pass:v3`, sessionStorage `fanpass:you:v1` (poziția „Tu”). Fără backend.

## Texte
- Regulile sunt în `docs/AUDIT-TEXT.md`; glosarul și forma aprobată a fiecărui text, în `docs/COPY-FAN.md`.
- Pe scurt: butonul spune acțiunea la imperativ („Vezi shop-ul”); eticheta e un substantiv; fără „·” (doar în `metadata.title`); fără virgulă „subiect, calificativ”; fiecare cifră are unitate; numerele vin din constante și din `num`/`count` (`src/lib/format.ts`), nu scrise de mână; cât mai scurt, fără pleonasme.
- Persoana „tu”. Titlurile se scriu în cod în sentence case; majusculele vin din CSS.

## Stilul (template NIBIRU, `docs/design-reference/template/`)
- Tokeni în `src/app/globals.css`: `--primary #ffa4d7` (roz), `--foreground #1a1a1a`, `--muted-foreground #6b6b6b`, `--card-border #d9d9d9`, `--sand #f7ede2`. Nu scrie culori hex în componente.
- Titlul paginii: `<PageTitle title="…" />` (`src/components/page-title.tsx`), fără fond roz. Titlul de secțiune: `className="text-section"`. Titlul unui card: `text-h3`.
- Iconițe în cerc: `<IconCircle icon={…} tone="pink" | "dark" size="sm" | "md" | "lg" />` (`src/components/icon-circle.tsx`).
- Butoane: `default` roz cu text negru (acțiunea principală); `secondary` și `outline` sunt pastile albe cu contur negru de 2 px.
- Gradientul `bg-nibiru-glow` apare doar pe cardul de nivel. Panoul bej: `bg-sand`. Fără umbre.
- Container de pagină: `<PageShell>` (480 px pe telefon, 720 px pe tabletă, 1200 px pe desktop).
- Fontul rămâne Instrument Sans. Fără librării noi fără task.

## Harta (cea mai delicată zonă)
- Nucleul e `src/components/map/RouteMap.tsx`, folosit de `MapScreen.tsx` (/map) și `MissionsScreen.tsx` (/missions, /hunts) cu `fill` și `initialView="map"` (`coverMode`). Paginile `/dev/*` îl folosesc în alt mod și trebuie să rămână neschimbate.
- **Gesturile** (`use-map-gestures.ts`): în timpul gestului sau al animației, cadrele se scriu direct în `layerRef.style`. **Niciodată `setState` pe cadru.** Commit-ul (`setUserView`) se face o singură dată, la final. Tranziția CSS e doar pentru mișcările programatice (focus, „Centrează”).
- Orice buton sau overlay peste hartă are `data-map-ui`, altfel gestul hărții îl înghite.
- „Tu” se mută doar prin tragere (`YouChip.tsx`, Pointer Events; HTML5 drag-and-drop nu merge pe iPhone). Click-ul pe hartă mută „Tu” doar în modul „Atinge harta unde ești” sau alege punctul de întâlnire.
- /map arată doar locurile (`map-catalog.ts` + `map-pins.json`) și prietenii; misiunile și zona de hunt apar doar în `MissionsScreen`.
- Coordonatele sunt în procente din hartă (0–100); distanțele în metri prin `distanceM` din `src/data/map.ts`.

## Unde găsești
- Datele: `src/data/` (`pass.ts`, `festivals.ts`, `shop.ts`, `missions.ts`, `hunt.ts`, `map.ts`, `map-catalog.ts`).
- Pass și shop: `src/components/pass/`, `src/components/shop/`.
- Misiunile și hunt-ul: `src/components/missions/`.
- Paginile fanului: `src/app/app/`; rutele: `FAN_ROUTES` din `src/components/nav.ts`.
- `src/lib/data/` a fost șters la integrare; soldul unic e Beach, Coins! din `pass-store.ts`.
