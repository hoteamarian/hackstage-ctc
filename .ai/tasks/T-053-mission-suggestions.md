# T-053: Sugestii de misiuni din ocupare și din rezultate
Prioritate: P1
Scop: organizatorul vede un „!” mic (în meniul din stânga, lângă „Misiuni și hunt”, și sus pe pagina lui) când analiza serii are ceva de propus. Exemple: un stand de sponsor gol, o zonă plină unde misiunile trimit lume, o coadă lungă cu un bar liber alături, un quest care a mers bine. Fiecare sugestie are un buton care deschide formularul de misiune deja completat. Sugestiile se pot opri sau porni („Arată” / „Nu arăta”) și se pot ignora una câte una.

Fișiere permise:
- `src/components/organizer/content/suggestions.ts` (nou: regulile, pure)
- `src/components/organizer/content/suggestions-store.ts` (nou: pornit/oprit și ignorate)
- `src/components/organizer/content/SuggestionsButton.tsx` (nou: „!” + panoul)
- `src/components/organizer/content/ContentAdmin.tsx`
- `src/components/organizer/content/MissionsTable.tsx`
- `src/components/organizer/content/MissionForm.tsx`
- `src/components/organizer/nav.tsx` (DOAR insigna „!” lângă „Misiuni și hunt”)
- `test/suggestions.test.ts` (nou)

Nu atinge: `src/store/`, `src/sim/`, `src/quests/` (doar citești `useFestival`), `catalog-store.ts`, aplicația de fan.

## Specificație

### 1. `suggestions.ts`
```ts
export type SuggestionAction =
  | { kind: "create"; draft: Omit<Mission, "id"> }
  | { kind: "edit"; missionId: string };
export interface Suggestion { id: string; priority: 1 | 2 | 3; title: string; detail: string; actionLabel: string; action: SuggestionAction }
export interface SuggestionInput {
  zones: Record<string, ZoneState | undefined>;
  interventions: Intervention[];
  catalog: Catalog;
}
export function suggestMissions(input: SuggestionInput): Suggestion[] // sortate după priority, apoi id; maxim 6
```
Numele zonelor din `ZONES` (`@/data/zones`); procentele `Math.round(load * 100)`; `count`/`num` din `@/lib/format`; `toCoins` din `live-missions`. Regulile (o sugestie pe zonă/sponsor, id stabil):

| Regulă | Condiție | id | title | detail | acțiune |
|---|---|---|---|---|---|
| Coadă | zonă `bar`/`food` cu `waitMin ≥ 10`; alternativa = altă zonă `bar`/`food` cu cel mai mic `waitMin`, doar dacă `< 5` | `coada:${zoneId}` | `Coadă de ${w} min la ${nume}` | `La ${alt} se așteaptă ${wAlt} min. O misiune acolo mută o parte din lume.` | create: sponsorul cu `standPlaceId === alt.id` (altfel `nibiru`), `placeId: alt.id`, `title: \`Fără coadă la ${alt}\``, `validation: "qr"`, `coins: 50`, `window: "toată ziua"`, `voucher: null`, `description: \`Comanzi ceva la ${alt} și scanezi QR-ul de pe tejghea.\``, `adultOnly: false`; label `Creează misiunea`; priority 1 |
| Plin | zonă cu `load ≥ 0.85` și cel puțin o misiune din catalog cu `placeId` = zona | `plin:${zoneId}` | `${nume} e plin` | `Ocupare ${p}%. ${count(n, "misiune trimite", "misiuni trimit")} lume acolo. Scade recompensa sau mută misiunea.` | edit: misiunea de acolo cu cele mai multe Beach, Coins!; label `Editează misiunea`; priority 1 |
| Stand gol | sponsor cu `standPlaceId` care e zonă cu `load < 0.25` | `stand-gol:${sponsorId}` | `Standul ${sponsor} e aproape gol` | `Ocupare ${p}%. O misiune acolo ar aduce vizitatori.` | create: `sponsorId`, `placeId: standPlaceId`, `title: \`Treci pe la ${sponsor}\``, `qr`, `coins: 60`, `description: \`Treci pe la standul ${sponsor} și scanezi QR-ul de pe tejghea.\``, restul ca mai sus; priority 2 |
| Quest reușit | intervenție `kind "quest"`, `status !== "active"`, `to !== null`, `arrived ≥ 15`, și nicio misiune din catalog la `to` cu același titlu | `quest:${catalogId ?? id}` | `Quest-ul „${toCoins(title)}” a adus ${count(arrived, "om", "oameni")}` | `Poți să-l păstrezi ca misiune permanentă.` | create: sponsorul standului de la `to` (altfel `nibiru`), `placeId: to`, `title` = `toCoins(title)` tăiat la 60, `coins: Math.min(points, 1000)`, `gps`, `description` = `toCoins(text)` tăiat la 200; label `Păstrează ca misiune`; priority 2 |
| Zonă liberă | zonă `stage`/`experience` cu `load < 0.2` și nicio misiune din catalog acolo | `liber:${zoneId}` | `${nume} e liberă și n-are misiuni` | `Ocupare ${p}%. O misiune NIBIRU ar aduce lume.` | create: `nibiru`, `placeId` = zona, `title: \`Pauză la ${nume}\``, `gps`, `coins: 80`, `description: \`Ajungi la ${nume} și aplicația confirmă prin GPS că ești acolo.\``; priority 3 |

Hook `useSuggestions(): { enabled: boolean; items: Suggestion[]; total: number }`:
- citește `useFestival` printr-un selector cu semnătură string (ca în `live-missions.ts`): ocuparea rotunjită la 5%, `waitMin` rotunjit, și intervențiile încheiate (`id:arrived`), ca să nu re-randeze la fiecare 0,5 s;
- calculează în `useMemo` din semnătură + `useCatalog()`; `items` = fără cele ignorate; `total` = câte sunt fără cele ignorate; dacă `enabled` e fals, `items = []`, `total = 0`.

### 2. `suggestions-store.ts`
Model `pass-store` (localStorage + `useSyncExternalStore`), cheia `fanpass:suggestions:v1`, stare `{ enabled: boolean (implicit true), dismissed: string[] }`. Funcții: `setSuggestionsEnabled(on)`, `dismissSuggestion(id)`, `clearDismissed()`, `useSuggestionsSettings()`.

### 3. `SuggestionsButton.tsx`
- Buton rotund `size-9`: cu sugestii → `bg-primary text-primary-foreground`, „!” bold, iar în colț o bulină cu numărul (`text-[10px]`); fără sugestii → contur, iconița `Lightbulb` estompată; oprite → contur, `Lightbulb` cu opacitate 40%. `aria-label`: `${total} sugestii` / `Nicio sugestie` / `Sugestii oprite`.
- Click → `Sheet` din dreapta, titlu `Sugestii`, sub titlu `Din ocuparea de acum și din rezultatele serii.`
  - comutatorul: `Segmented` cu `Arată` / `Nu arăta` → `setSuggestionsEnabled`;
  - listă de carduri: `title` (`font-semibold`), `detail` (`text-small text-muted-foreground`), butoanele `actionLabel` (default) și `Ignoră` (secundar → `dismissSuggestion`);
  - goală: `Nicio sugestie acum. Apar când se schimbă ocuparea.`; oprite: `Sugestiile sunt oprite.`;
  - dacă sunt ignorate: link `Arată și sugestiile ignorate` → `clearDismissed()`.
- Prop `onAction(action: SuggestionAction)`: închide panoul și dă acțiunea mai departe.
- Prop `defaultOpen?: boolean`.

### 4. `ContentAdmin.tsx`, `MissionsTable.tsx`, `MissionForm.tsx`
- `ContentAdmin`: rândul cu `Segmented` primește în dreapta `SuggestionsButton`. `defaultOpen` = `window.location.hash === "#sugestii"` (citit într-un `useEffect` la montare, nu în render). `onAction` → tab `Misiuni` și trimite cererea în `MissionsTable`.
- `MissionsTable`: prop nou `request?: { key: number; action: SuggestionAction } | null`; la fiecare `key` nou: `create` → deschide formularul nou cu `draft`; `edit` → deschide formularul pe misiunea cu `missionId` (dacă nu mai există, `toast.error("Misiunea nu mai există")`).
- `MissionForm`: prop nou `draft?: Omit<Mission, "id">`, folosit ca valori de pornire când `initial` e `null`. Salvarea rămâne aceeași (validare + id nou).

### 5. `nav.tsx` (Marian, doar asta)
Lângă eticheta `Misiuni și hunt`: dacă `useSuggestions().total > 0`, o bulină `ml-auto flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground` cu `!`, `aria-label={\`${total} sugestii\`}`; atunci link-ul duce la `/misiuni#sugestii`. Restul meniului neschimbat.

### 6. Teste `test/suggestions.test.ts`
Câte un caz pentru fiecare regulă (zone și intervenții construite în test, catalog = `DEMO_CATALOG` sau o copie modificată): sugestia apare cu id-ul, titlul și acțiunea corecte; nu apare când condiția nu e îndeplinită; maxim 6, sortate după priority; „Plin” nu apare fără misiuni în zonă.

## Criterii de acceptare
- [ ] Cu scenariul pornit, la vârf (23:00–23:10) apare „!” lângă „Misiuni și hunt” și pe pagină; panoul arată sugestii coerente cu harta Live.
- [ ] „Creează misiunea” deschide formularul completat; după salvare, misiunea apare în fereastra Fan alături.
- [ ] „Ignoră” scoate sugestia; „Arată și sugestiile ignorate” o readuce.
- [ ] „Nu arăta” ascunde „!” peste tot; „Arată” îl readuce. Alegerea rămâne după refresh.
- [ ] Lista nu clipește la fiecare jumătate de secundă.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec.
