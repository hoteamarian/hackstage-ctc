# PLAN.md — Fan Pass (HACKSTAGE 2026): partea lui Sebastian

Ce construim și cu ce. Rolurile și workflow-ul sunt în CLAUDE.md și GEMINI.md. Valorile numerice (XP, coins, praguri) sunt propuneri: se pot schimba din `settings` / `levels`.

## Context
- HACKSTAGE, București, 12 dec 10:00 → 13 dec 10:00. Challenge: **Live & Festivals**. Aplicație web mobile-first pentru fanii Beach, Please! și NIBIRU.
- Jurizare: Impact 30%, Funcționalitate în demo live 25%, Originalitate 20%, Aplicabilitate 15%, Prezentare 10%.
- Reguli: cod scris doar în timpul evenimentului, tot ce e generat cu AI în `AI_USAGE.md`, **doar date fictive**, fără logo-uri, muzică, imagini sau mărci terțe fără permisiune.

## Scope-ul nostru
1. Puzzle, quest-uri + treasure hunt
2. Hartă 3D live
3. Ghicește artistul (înainte de festival)
4. XP, battle pass și shop
5. Punct de întâlnire
6. Squad-uri

**În afara scope-ului nostru** (le face colegul sau rămân idei): bilet virtual, Fan Pass, conturi, prieteni și locație live, charm-uri, admin panel, AI Insights, Wrapped, asistent AI, heatmap, drop live, SOS. Din partea colegului folosim doar contractul: `profiles`, `tickets`, `friendships`, `locations`, `check_in_ticket`. Dacă ceva lipsește când avem nevoie, facem un stub minim și îl notăm în `DECISIONS.md`.

## Design: ce luăm din `eps`
- `eps` (github.com/hoteamarian/eps, local în `C:\Hackathon\eps-main`) e o clonă după un design al colegului. **Luăm doar frontend-ul / design-ul** și îl adaptăm: layout, componente UI, stiluri, temă (culori, fonturi, spacing), navigație.
- **Nu luăm:** tichetele, chatbot-ul, backend-ul, API-urile, auth-ul, logica de business sau datele lor.
- Inventarul exact (păstrăm / adaptăm / aruncăm) îl face arhitectul local la început și îl confirmă Sebastian; rezultatul intră în `.ai/DECISIONS.md`. Proiectul nostru pornește curat, copiind doar ce s-a ales.

## Feature-uri

**1. Puzzle, quest-uri + treasure hunt**
- Cum funcționează: misiuni de sponsor pe hartă (QR la stand, quiz, intrare în zonă). Primești puțin XP + Beach Coins, iar la fiecare 10 misiuni un bonus. Treasure hunt = pași cu indicii deblocate pe rând; primii care termină iau premiul.
- Cum implementăm: `missions` (type `qr_scan` | `quiz` | `geofence`), `mission_completions` (unic user+misiune). QR → `/m/[token]` → RPC `complete_mission(token, lat, lng)` (activă, în fereastră, nefăcută; distanța se sare în modul simulare). `hunts`, `hunt_steps`, `hunt_progress`, RPC `submit_hunt_answer`. Rute: `/missions`, `/m/[token]`, `/hunts`, `/hunts/[id]`.

**2. Hartă 3D live**
- Cum funcționează: harta festivalului în unghi, scene ridicate 3D, POI-uri pe categorii, misiuni, pin-uri de întâlnire și prieteni (dacă există locația de la coleg). Tap pe un punct → detalii + „Du-mă acolo”.
- Cum implementăm: MapLibre GL JS doar pe client (`dynamic(..., { ssr: false })`), tile-uri gratuite (OpenFreeMap / MapTiler free), `pitch: 60`. Scene = `pois.footprint` (GeoJSON) + `height_m`, layer `fill-extrusion`. Live = Supabase Realtime pe tabelele afișate. Componente: `FestivalMap`, `PoiLayer`, `ExtrusionLayer`, `MissionLayer`, `MeetupLayer`, `PoiSheet`.

**3. Ghicește artistul**
- Cum funcționează: înainte de festival, indicii-imagine lansate la oră fixă (ex. hint 1 săptămâna asta la ora X). Pentru fiecare clue ai **o singură viață**: ghicești o dată și nu mai poți modifica. Cu cât ghicești mai devreme, cu atât iei mai multe puncte.
- Cum implementăm (schiță): `artist_puzzles`, `puzzle_clues` (cu `release_at`), `puzzle_guesses` (unic user+puzzle+clue). RPC `submit_artist_guess` verifică `release_at`, viața, răspunsul și dă XP prin `grant_rewards`. Ruta `/guess`.
- **Deschis, de discutat:** câte hint-uri, formula de puncte, ce se întâmplă după un răspuns greșit, anunțul câștigătorilor.
- Imagini: **placeholder-e fictive** în demo. Pozele de pe Instagram ale organizatorilor doar cu acordul lor; fără import automat.

**4. XP, battle pass și shop**
- Cum funcționează: XP-ul dă nivelul; la anumite niveluri primești recompense pe battle pass. Treptele de fan dau presale și reduceri. Beach Coins se cheltuie în shop pe reduceri și premii, ridicate cu un QR.
- Cum implementăm: `xp_ledger`, `coin_ledger`, `levels` editabil (`xp_required(n) = 100 × (n−1)²`; trepte Fan 1–4, Insider 5–9, Legend 10+). `seasons`, `pass_rewards`, `reward_claims`. `shop_items`, `orders` (cu `redeem_code`), RPC `buy_shop_item`. XP de bilet (1.500) vine din `check_in_ticket`, la intrare. Rute: `/season`, `/shop`, `/shop/orders`.

**5. Punct de întâlnire**
- Cum funcționează: pui un pin pe hartă cu „ne vedem aici la 22:00” și alegi prietenii. Ei primesc notificare, confirmă (Vin / Poate / Nu) și văd drumul spre pin, cu indicator cald/rece.
- Cum implementăm: `meetups`, `meetup_invites`, Realtime pe invitații (toast în app; push real = roadmap). Componente `MeetupMarker`, `MeetupSheet`, `HotColdMeter` (rece > 200 m, călduț 50–200, cald 15–50, fierbinte < 15).

**6. Squad-uri**
- Cum funcționează: grup cu prietenii, cu cod de invitație. Unele misiuni cer tot squad-ul la stand, iar squad-urile concurează într-un clasament.
- Cum implementăm: `squads`, `squad_members` (un squad per user per eveniment). `missions.min_squad = N`: misiunea se închide când N membri scanează în 10 min; toți primesc XP + bonus. View `squad_leaderboard` din `xp_ledger`. Rute: `/squads`, `/squads/[id]`, `/leaderboard`.

## Stack
Next.js (App Router) + TypeScript + Tailwind + shadcn/ui · Supabase (Postgres, RLS, Realtime, Storage) · MapLibre GL JS · scanner QR (`@yudiel/react-qr-scanner` sau `html5-qrcode`) · Vercel. Dacă repo-ul ales are alt stack, ce decide omul câștigă.

## Regula de aur
**XP și coins se schimbă DOAR prin funcții Postgres `security definer`, apelate cu `supabase.rpc()`.** Funcția centrală: `grant_rewards(user_id, xp, coins, source, ref_id)` scrie în ledger, actualizează totalurile și verifică milestone-ul.

## Modelul de date (doar ce ține de noi)
```
pois(id, event_id, name, category stage|food|shop|wc|medic|gate|sponsor|chill, lat, lng,
     footprint geojson, height_m, description, sponsor_name, is_active)
missions(id, event_id, poi_id, title, description, type qr_scan|quiz|geofence, qr_token uniq,
         quiz_question, quiz_answer, radius_m=50, min_squad, xp_reward, coin_reward,
         sponsor_name, starts_at, ends_at, is_active)
mission_completions(id, user_id, mission_id, squad_id, completed_at, uniq(user_id, mission_id))
hunts(id, event_id, title, prize_text, winners_limit, starts_at, ends_at, is_active)
hunt_steps(id, hunt_id, step_no, clue_text, unlock_at, answer_hash, qr_token, lat, lng, radius_m)
hunt_progress(user_id, hunt_id, current_step, finished_at, rank)
artist_puzzles(id, title, answer_hash, starts_at, ends_at)            -- schiță, de discutat
puzzle_clues(id, puzzle_id, clue_no, image_url, text, release_at)
puzzle_guesses(user_id, puzzle_id, clue_no, guess, is_correct, xp, created_at)
xp_ledger(id, user_id, amount, source ticket|mission|hunt|puzzle|milestone|squad|admin, ref_id, created_at)
coin_ledger(id, user_id, amount (+/-), source, ref_id, created_at)
levels(level pk, xp_required, fan_tier, perks)
seasons(id, name, starts_at, ends_at)
pass_rewards(id, season_id, level, reward_type coins|shop_item|perk, reward_value, label)
reward_claims(user_id, pass_reward_id, claimed_at)
shop_items(id, name, description, image_url, cost_coins, stock, category, sponsor_name, is_active)
orders(id, user_id, item_id, cost, redeem_code uniq, status pending|redeemed, created_at, redeemed_at)
meetups(id, creator_id, event_id, title, lat, lng, poi_id, meet_at, created_at)
meetup_invites(meetup_id, user_id, status pending|going|maybe|no)
squads(id, name, invite_code uniq, emblem, created_by, event_id)
squad_members(squad_id, user_id, joined_at)
settings(key pk, value jsonb)   -- milestone_every=10, milestone_bonus=100, squad_window_min=10
```
RLS pe toate tabelele: userul își vede datele, membrii squad-ului și invitații văd ce îi privește, adminul vede tot.

## Convenții
- Migrațiile sunt fișiere noi; după fiecare: `supabase gen types typescript` → `lib/database.types.ts`.
- Fișierele comune cu colegul (`lib/supabase/*`, `layout.tsx`, navigația, `globals.css`) se schimbă doar cu anunț.
- Logica de business în server actions și RPC, nu în componente client. Secretele doar în `.env.local`.
- Seed fictiv: 2 conturi fan + 1 admin, 1 eveniment, 10–15 POI-uri, 6 misiuni (1 de squad), 1 hunt, 1 puzzle de artist cu 3 clue-uri placeholder, 6 produse în shop, 1 sezon cu 10 niveluri.

## Ce nu facem
- XP sau coins scrise în afara RPC-urilor.
- Web Bluetooth, Apple/Google Wallet (roadmap).
- Date reale, logo-uri, mărci sau poze terțe fără permisiune.
- Din `eps`: nimic în afară de frontend/design ales explicit (fără tichete, chatbot, backend).
