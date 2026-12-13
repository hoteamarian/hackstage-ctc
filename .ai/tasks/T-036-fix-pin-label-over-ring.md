# T-036-fix: Eticheta pinului selectat nu mai e acoperită la zoom
Prioritate: P1
Scop: pe `/app/harta`, la zoom mare (mai ales pe desktop), eticheta cu numele unui pin selectat („Bar Intrare”) stă deasupra pinului mărit, nu sub inelul lui.

Fișiere permise:
- `src/components/map/PinMarker.tsx`

Nu atinge: nimic altceva.

## De ce
- **Inelul:** pinul selectat are inel (`ring-2 ring-offset-2`, ~4 px în afara cercului) și `scale-105`. Odată cu T-036, inelul se mărește cu `--pin-scale`: la ×6 are ~25 px peste cerc. Eticheta stă însă la doar 6 px deasupra cercului (`bottom: calc(100% * var(--pin-scale, 1) + 6px)`).
- **Ordinea de desenare:** wrapper-ul cu `scale` vine după etichetă în DOM, deci se desenează peste ea.

## Specificație
În `PinMarker.tsx`, doar span-ul etichetei (primul copil al butonului):
- stilul devine `style={{ bottom: "calc((100% + 6px) * var(--pin-scale, 1) + 4px)" }}`: distanța ține cont și de inelul mărit;
- la clase se adaugă `z-10`, ca eticheta să fie mereu deasupra cercului.

Nimic altceva nu se schimbă.

## Criterii de acceptare
- [ ] Desktop 1440 px, `/app/harta`:
  - zoom maxim cu rotița, click pe „B4”: eticheta „Bar Intrare” e întreagă, deasupra inelului;
  - la fel pe alți pini.
- [ ] La zoom mic (start), eticheta stă tot deasupra pinului, cu puțin spațiu.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec.

Date de test: niciuna.
