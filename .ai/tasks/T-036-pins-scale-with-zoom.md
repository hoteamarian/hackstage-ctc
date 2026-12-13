# T-036: Pinii noștri cresc la zoom, cât pinii tipăriți pe hartă
Prioritate: P1
Scop: pe `/app/harta`, când mărești harta, pinii cu litere (A, B, B1 …) cresc odată cu ea. Nu ajung niciodată mai mici decât pinul tipărit pe harta oficială de sub ei. La zoom mic rămân la mărimea de azi.

Fișiere permise:
- `src/components/map/fit-view.ts` (doar constantele și funcția nouă de mai jos)
- `src/components/map/use-map-gestures.ts`
- `src/components/map/RouteMap.tsx`
- `src/components/map/PinMarker.tsx`
- `test/fit-view.test.ts`

Nu atinge: `MapScreen.tsx`, `MissionsScreen.tsx`, `MissionPin.tsx`, `FriendMarker.tsx`, `MeetupMarker.tsx`, `MapBase.tsx`, `src/components/fan/*`, `src/lib/crowd-layout.ts`, editorii din `/dev`, `src/data/*`, textele.

## De ce
Pinul nostru are o mărime fixă în px: cercul `md` are `h-7` = 28 px. Pinul tipărit pe hartă crește cu zoom-ul: are ~70 px din cei 3840 px ai imaginii (măsurat pe A și B), adică 1,82% din lățimea hărții. De la zoom ~3,5 în sus pe telefon, pinul tipărit e mai mare decât al nostru și se vede pe sub el.

## Specificație

### 1. Factorul de mărime (`fit-view.ts`)
```ts
import { MAP_ASPECT, MAP_CROP } from "@/data/map";

/** Diametrul unui pin tipărit pe harta oficială (A, B …), în px ai imaginii (MAP_CROP). */
export const PRINTED_PIN_PX = 70;
/** Înălțimea cercului unui PinMarker `md` (`h-7`), în px CSS. */
export const PIN_BASE_PX = 28;

/** Cât se mărește un PinMarker ca să fie cel puțin cât pinul tipărit: 1 la zoom mic, apoi crește cu harta. */
export function pinScaleFor(viewScale: number, viewportWidthPx: number): number {
  if (!(viewportWidthPx > 0)) return 1;
  const printedPx = (PRINTED_PIN_PX / MAP_CROP.width) * viewScale * viewportWidthPx;
  return Math.round(Math.max(1, printedPx / PIN_BASE_PX) * 1000) / 1000;
}
```
Fără limită de sus: la zoom maxim, pinul are exact mărimea celui tipărit.

### 2. Variabila CSS `--pin-scale` pe layer-ul hărții
- **`RouteMap.tsx`:** stilul layer-ului (div-ul cu `ref={layerRef}`) primește și `"--pin-scale": pinScaleFor(view.scale, viewportSize.width)`. Obiectul de stil se tipează cu `as CSSProperties` (import din `react`).
- **`use-map-gestures.ts`:**
  - În `writeLayout(v)`, după `width`/`left`/`top`, scrie `layer.style.setProperty("--pin-scale", String(pinScaleFor(v.scale, vw)))`.
  - `vw` = `rectRef.current?.width || viewportRef.current?.clientWidth || 0`; dacă `vw === 0`, nu scrie.
  - Astfel pinii cresc și în timpul pinch-ului sau al rotiței, fără React.
  - Pan-ul și inerția nu schimbă scara, deci nu ating variabila.
- Fără tranziție pe variabilă. La schimbările programatice („Vezi toată harta”, focusul pe un loc), mărimea pinilor se schimbă dintr-odată, în timp ce harta se animă; e acceptat.

### 3. `PinMarker.tsx`
- Cercul și săgeata de sub el se mută într-un wrapper nou:
  `<span className="flex origin-bottom flex-col items-center" style={{ scale: "var(--pin-scale, 1)" }}>` … cercul … săgeata … `</span>`.
  - Fără `pointer-events-none` și fără tranziție pe wrapper.
  - Originea e jos, deci vârful pinului rămâne pe punctul lui.
- Eticheta (numele, vizibilă la hover sau la selecție) **nu** se mărește. Pleacă `bottom-full` și `mb-1.5` din clasele ei și primește `style={{ bottom: "calc(100% * var(--pin-scale, 1) + 6px)" }}`, ca să stea deasupra pinului mărit.
- Restul rămâne la fel: `size` `sm`/`md`, `tone`, `badge`, `aside` (se mărește odată cu cercul), `selected` (inelul și `scale-105` rămân pe cerc), `dragging`, handler-ele.
- Fără `--pin-scale` (editorii din `/dev`, panoul organizatorului), fallback-ul `1` lasă pinii exact ca azi.

### 4. Test (`test/fit-view.test.ts`, adaugă)
- `pinScaleFor(1, 390)` → `1` (pinul tipărit are ~7 px, sub minim).
- `pinScaleFor(8, 390)` → `2.031`.
- `pinScaleFor(8, 1200)` → `6.25`.
- `pinScaleFor(3, 0)` → `1`.

## Criterii de acceptare
- [ ] `/app/harta` pe telefon:
  - la start și la „Vezi toată harta”, pinii arată ca azi;
  - cu pinch până la maxim, pinul A acoperă pinul A tipărit (cam de aceeași mărime) și crește lin în timpul pinch-ului, nu doar la final.
- [ ] Vârful pinului rămâne pe locul lui la orice zoom; eticheta cu numele (la selecție) stă deasupra pinului, la mărimea de text de azi.
- [ ] Tap pe pin (și pe zona mărită a cercului) îl selectează și desenează drumul.
- [ ] „Aglomerație” pornit: minutele de lângă pin cresc odată cu pinul și rămân lângă el.
- [ ] Desktop 1440 px, cu rotița până la zoom maxim: pinii au mărimea celor tipăriți.
- [ ] Editorii din `/dev` și panoul organizatorului: pinii neschimbați.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec.

Date de test: niciuna nouă.
