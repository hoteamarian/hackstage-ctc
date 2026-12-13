# T-036: Pinii noștri cresc la zoom, cât pinii tipăriți pe hartă
STATUS: GATA

Fișiere:
- `src/components/map/fit-view.ts` (adăugate `PRINTED_PIN_PX`, `PIN_BASE_PX` și `pinScaleFor`)
- `src/components/map/use-map-gestures.ts` (în `writeLayout`, setează `--pin-scale` cu `pinScaleFor(v.scale, vw)` când `vw > 0`)
- `src/components/map/RouteMap.tsx` (stilul `layerRef` primește `"--pin-scale": pinScaleFor(view.scale, viewportSize.width)` ca `CSSProperties`)
- `src/components/map/PinMarker.tsx` (wrapper `<span className="flex origin-bottom flex-col items-center" style={{ scale: "var(--pin-scale, 1)" }}>` pentru cerc + săgeată; eticheta mutată cu `bottom: calc(100% * var(--pin-scale, 1) + 6px)` fără `bottom-full`/`mb-1.5`)
- `test/fit-view.test.ts` (adăugate 3 teste pentru `pinScaleFor`)

Ce am făcut:
1. Am adăugat în `src/components/map/fit-view.ts` constantele `PRINTED_PIN_PX = 70`, `PIN_BASE_PX = 28` și funcția `pinScaleFor(viewScale, viewportWidthPx)`.
2. În `src/components/map/RouteMap.tsx` și `src/components/map/use-map-gestures.ts` (`writeLayout`), am expus variabila CSS `--pin-scale` pe elementul `layerRef` astfel încât să fie actualizată atât din React, cât și direct în DOM în timpul gesturilor de pinch sau wheel zoom (fără să fie atinsă la pan sau inerție).
3. În `src/components/map/PinMarker.tsx`, cercul (inclusiv `aside`) și săgeata au fost puse într-un wrapper cu `origin-bottom` și `style={{ scale: "var(--pin-scale, 1)" }}`, iar eticheta cu numele rămâne nemărită deasupra pinului cu `bottom: calc(100% * var(--pin-scale, 1) + 6px)`.
4. Am adăugat testele pentru `pinScaleFor` în `test/fit-view.test.ts` și am rulat `pnpm lint`, `pnpm typecheck`, `pnpm test` și verificarea rutelor HTTP.

Criterii de acceptare:
- [ ] `/app/harta` pe telefon (neputut verifica vizual/tactil fără browser automat sau iPhone):
  - la start și la „Vezi toată harta”, pinii arată ca azi;
  - cu pinch până la maxim, pinul A acoperă pinul A tipărit (cam de aceeași mărime) și crește lin în timpul pinch-ului, nu doar la final (`writeLayout` actualizează `--pin-scale` pe cadru la schimbarea scării).
- [ ] Vârful pinului rămâne pe locul lui la orice zoom; eticheta cu numele (la selecție) stă deasupra pinului, la mărimea de text de azi (implementat prin `origin-bottom` pe wrapper și `bottom: calc(100% * var(--pin-scale, 1) + 6px)` pe etichetă; de confirmat vizual).
- [ ] Tap pe pin (și pe zona mărită a cercului) îl selectează și desenează drumul (de confirmat pe telefon/browser; wrapper-ul nu are `pointer-events-none`).
- [ ] „Aglomerație” pornit: minutele de lângă pin cresc odată cu pinul și rămân lângă el (de confirmat vizual; `aside` a rămas în interiorul cercului scalat).
- [ ] Desktop 1440 px, cu rotița până la zoom maxim: pinii au mărimea celor tipăriți (de confirmat vizual în browser; `pinScaleFor(8, 1200) === 6.25` verificat în test).
- [ ] Editorii din `/dev` și panoul organizatorului: pinii neschimbați (fallback `1` în `var(--pin-scale, 1)` când variabila nu e setată; `/dev/map-editor` răspunde `200`, de confirmat vizual).
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec (`eslint` 0, `tsc --noEmit` 0, `vitest run` 19 fișiere / 178 teste trecute, inclusiv `test/fit-view.test.ts` 7/7).

Cum testez:
- **Telefon (390 px, ex. `http://192.168.88.126:3000/app/harta`):**
  1. Verifică la start și după „Vezi toată harta” că pinii au aceeași mărime ca înainte.
  2. Fă pinch-zoom până la maxim peste un pin tipărit (ex. pinul A): verifică faptul că pinul nostru crește lin în timpul gestului și acoperă pinul tipărit, cu vârful rămas pe punctul lui.
  3. Apasă pe zona mărită a unui pin (inclusiv pe marginea cercului): verifică selecția, eticheta nemărită deasupra pinului și desenarea drumului.
  4. Pornește „Aglomerație” și fă zoom: verifică că minutele de lângă pin cresc proporțional cu cercul.
- **Desktop (1440 px, `http://localhost:3000/app/harta` + `/dev/map-editor`):**
  1. Fă zoom maxim cu rotița pe `/app/harta` și verifică mărimea pinilor față de cei tipăriți, plus poziția etichetei la hover/click.
  2. Deschide `/dev/map-editor` (și pagina organizatorului) și verifică că pinii au rămas la mărimea standard.

Întrebări / probleme:
- Nu am browser automat în această sesiune; verificarea vizuală/interactivă pe telefon (390 px) și desktop (1440 px) trebuie făcută manual de Sebi.

REVIEW: OK. Fără fix-uri. lint, typecheck, test (178/178) trec; /app/harta, /app/misiuni, /app/comoara și / răspund 200. De confirmat de Sebi pe telefon și desktop: pinii cresc la zoom, vârful rămâne pe loc, eticheta stă deasupra.
