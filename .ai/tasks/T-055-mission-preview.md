# T-055: Previzualizarea misiunii în formular
Prioritate: P1 (după T-054)
Scop: când organizatorul adaugă sau editează o misiune, vede lângă formular cardul exact cum îl vede fanul pe telefon. Cardul se schimbă la fiecare tastă.

Fișiere permise:
- `src/components/missions/MissionCard.tsx` (nou)
- `src/components/missions/MissionDetail.tsx` (folosește `MissionCard` pentru partea de sus, fără să schimbe ce vede fanul)
- `src/components/organizer/content/MissionForm.tsx`

Nu atinge: `catalog-store.ts`, `pass-store.ts`, restul ecranelor.

## Specificație

### 1. `MissionCard.tsx` (nou): partea de sus a detaliului, fără acțiuni
- Mută din `MissionDetail` în `MissionCard`, fără schimbări vizuale: banda sponsorului (`colorClass`/`fgClass`, `SponsorBadge` lg, „Misiune oferită de {sponsor.name}”, tagline), pastilele (Live dacă e cazul, validarea, intervalul), titlul, rândul cu locul, descrierea, `+N Beach, Coins!`, voucherul.
- Props:
  ```ts
  interface MissionCardProps {
    mission: Mission;
    sponsor: Sponsor;
    windowLabel: string;
    /** "la 120 m de tine (2 min pe jos)" la fan; null în previzualizare: apare doar numele locului. */
    distanceLabel: string | null;
    coins: number;
    isLive?: boolean;
    /** Banner-ul „18+” arătat în previzualizare când misiunea e doar pentru adulți. */
    showAdultBadge?: boolean;
    children?: ReactNode; // blocurile specifice fanului (De ce acum, ×2, E plin), randate după descriere
  }
  ```
- `MissionDetail` randează `<MissionCard ...>{De ce acum, perk, ×2, plin}</MissionCard>` și apoi butoanele, ca înainte. Fanul nu vede nicio diferență.
- `showAdultBadge`: o pastilă în rândul de pastile, `18+`.

### 2. `MissionForm.tsx`
- `SheetContent` primește `className="lg:w-[min(60rem,calc(100%-2rem))]"`.
- `SheetBody`: pe `lg`, grid pe două coloane `lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-6`: câmpurile în stânga, previzualizarea în dreapta (`lg:sticky lg:top-0 lg:self-start`). Sub `lg`, previzualizarea stă deasupra câmpurilor.
- Previzualizarea:
  - titlu `text-xs font-semibold text-muted-foreground`: `Așa o vede fanul`;
  - un cadru de telefon simplu: `rounded-[1.75rem] border-4 border-foreground/80 bg-card p-3 w-full max-w-[340px]`;
  - în el, `MissionCard` cu misiunea construită din starea curentă a formularului (aceeași construcție ca la salvare, dar fără validare). Câmp gol → textul de rezervă gri: titlu `Titlul misiunii`, descriere `Descrierea apare aici.`; `coins` invalid → 0. `windowLabel` = `scheduleLabel(...)` din T-054. `distanceLabel={null}`. `showAdultBadge={adultOnly}`.
  - sub cadru, `text-xs text-muted-foreground`: `Pe hartă: pin la {numele locului}.`

## Criterii de acceptare
- [ ] Tastezi titlul, schimbi sponsorul, culoarea benzii se schimbă imediat în previzualizare.
- [ ] Detaliul misiunii la fan arată identic cu înainte (compară „Vezi standul” → o misiune, înainte și după).
- [ ] Pe ecran îngust, previzualizarea e deasupra formularului și nu iese din dialog.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec.
