# T-031: Auditul textelor din aplicația fanului (raport, fără cod)

STATUS: GATA

## Fișiere
- `docs/COPY-FAN.md` (creat; niciun fișier din `src/` modificat)
- `.ai/reports/T-031-text-audit.md` (creat)

## Ce am făcut
- Citit `GEMINI.md`, [T-031-text-audit.md](file:///c:/Hackathon/hackstage-ctc/.ai/tasks/T-031-text-audit.md), [AUDIT-TEXT.md](file:///c:/Hackathon/hackstage-ctc/docs/AUDIT-TEXT.md) și [EDITORIAL.md](file:///c:/Hackathon/hackstage-ctc/docs/EDITORIAL.md).
- Verificat că `src/components/chat/` nu este importat în niciun fișier din `src/` (notat ca nefolosit de fan).
- Auditat toate ecranele fanului din `src/app/` (fără `dev/`), `src/components/` (fără `map/editor/`), componentele `ui/` și datele din `src/data/*.ts`, inclusiv `metadata.title`, `aria-label`, `alt`, stări goale, toast-uri și pragurile reale din cod pentru întrebarea 7.
- Scris [COPY-FAN.md](file:///c:/Hackathon/hackstage-ctc/docs/COPY-FAN.md) cu:
  - **Glosar propus**: 20 de concepte (`misiune`, `treasure hunt`, `indiciu`, `Beach, Coins!`, `XP`, `nivel`, `trofeu`, `bilet`, `voucher`, `comandă`, `ridicare`, `revendicare`, `prieten`, `punct de întâlnire`, `drum`, `Tu ești aici`, `stand`, `sponsor`, `cod de la staff`, `ping`);
  - **10 tabele pe ecrane**, însumând **152 de rânduri** (`0` semne `✗` în tabelele finale);
  - **Ce nu trecea în prima versiune** (6 categorii de abateri prinse la a doua verificare: separatori `·` în UI, tipar „subiect, calificativ”, `!.` și unitate lipsă, explicarea interfeței / testul ștergerii, englezisme/inconsecvențe, nepotriviri față de cod la întrebarea 7);
  - **Găsite la implementare** (goală, de completat la aplicare) și **Rămân cum sunt**.

## Câte rânduri are tabelul și deciziile `⚠` așteptate de la Sebi
- **Număr total de rânduri:** **152 de rânduri** în cele 10 tabele (Acasă: 19, Hartă: 44, Misiuni: 19, Treasure hunt: 14, Pass: 11, Shop: 5, Comenzile mele: 6, Header și navigație: 9, Dialoguri comune: 12, Date: 13).
- **Decizii `⚠` așteptate de la Sebi (13 rânduri, grupate în 6 decizii):**
  1. **„Shop” vs „Magazin”** (rândurile `#16`, `#109`, `#122`): păstrăm „Shop” în tab-uri, `HomeScreen` și `ShopScreen`, sau traducem în „Magazin” conform `docs/EDITORIAL.md` regula 9?
  2. **Notele de demo din pagini și dialoguri** (rândurile `#73` `Vârsta în demo`, `#79` `Simulează scanarea QR`, `#80` `(în demo: 4821)`, `#107` `PassDemoTools`, `#133` `(demo poartă)`, `#137` `(demo stand)`): `docs/EDITORIAL.md` cere „nicio notă demo/simulat în pagini” (doar în `DemoBand`), dar aceste marcaje ajută juriul în timpul prezentării live. Le păstrăm pentru demo sau le curățăm (`Scanează codul QR`, `Scanează biletul`, `Marchează ridicat`, codul `4821` mutat doar în `docs/DEMO.md`)?
  3. **Misiuni indisponibile doar din cauza vârstei** (rândul `#7` în `HomeScreen.tsx`): când fanul e pe „sub 18” și singura misiune rămasă e `nibiru-toast` (18+), păstrăm „Le-ai făcut pe toate” sau scriem „Toate cele disponibile sunt făcute”?
  4. **Englezisme de festival în date și categorii** (rândurile `#140`, `#142`, `#148`): `Merch` / `merch`, `snack`, `Dance-off`, `Look de festival` — le păstrăm ca termeni de festival sau le înlocuim în română („Colecția de vară NIBIRU”, „Articole” etc.)?
  5. **Etichetele metodelor de validare** (rândul `#142` / `#144`): păstrăm `Quiz` și `Check-in GPS` sau le traducem?

## Criterii de acceptare
- [x] `docs/COPY-FAN.md` există, cu un tabel pe ecran, în formatul din `docs/AUDIT-TEXT.md`, inclusiv `aria-label`, stările goale, textele din date și cele construite din cifre.
- [x] Fiecare rând are „Regula” completată; niciun `✗` în tabelele finale (`0`); `⚠` doar unde e nevoie de decizia lui Sebi, cu întrebarea scrisă sub tabel.
- [x] Glosarul propus e folosit consecvent în propuneri.
- [x] `src/` complet neatins (singurele fișiere adăugate pentru T-031 sunt `docs/COPY-FAN.md` și `.ai/reports/T-031-text-audit.md`).

REVIEW: OK ca raport, cu 10 corecturi înainte de aplicare (propuneri care încă pică):
- #58 „{nearLabel}, {d} m de tine” și #70, #76 „{loc}, {d} m”: tiparul „subiect, calificativ” (regula 12) → „Lângă {nearLabel}, la {d} m de tine”; „{loc} la {d} m de tine”; „{loc} la {d} m de tine ({min} min pe jos)”.
- #66, #67 „{a} disponibile, {d} făcute”: două informații legate cu virgulă (regula 11) → „{a} disponibile și {d} făcute”.
- #93 „Indiciu extra: 20 Beach, Coins!” e buton, deci verb (regula 9) → „Cumpără un indiciu (20 Beach, Coins!)”.
- #121 „Fan Pass: pagina de start”: două puncte ca legătură (regula 13) → `aria-label` „Acasă”.
- #126 „HACKSTAGE 2026: Live și festivaluri”: „Live & Festivals” e numele categoriei → „Categoria Live & Festivals la HACKSTAGE 2026”.
- #131 „{date} și +1.250 XP la scanare”: leagă două lucruri fără legătură → două rânduri: „{date}” și „+1.250 XP la scanarea biletului”.
- #134 „Plătești X Beach, Coins!, rămâi cu Y…”: virgulă după „!” → două propoziții: „Plătești X Beach, Coins!” și „Îți rămân Y Beach, Coins!”.
- #146, #147 „Acces anticipat cu 24 h înainte”: pleonasm → „Bilete cu 24 h înainte de vânzarea publică”.
- #86 „Pasul 2: zonă indiciu”: telegrafic (regula 20) → „Pasul 2 e pe aici”.
- #88 „{HUNT.voucher}” în frază începe cu majusculă → „o husă de telefon Lunar Mobile”.
Plus, la aplicare: „Resetează” din `PassDemoTools` cheamă și `resetYou()`, ca resetul din header.
