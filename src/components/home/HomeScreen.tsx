"use client";

import Link from "next/link";
import {
  Award,
  ChevronRight,
  Compass,
  Receipt,
  ShoppingBag,
  Target,
  Users,
} from "lucide-react";
import { FESTIVALS } from "@/data/festivals";
import { HUNT } from "@/data/hunt";
import { MISSIONS } from "@/data/missions";
import { IconCircle } from "@/components/icon-circle";
import { getLocation } from "@/components/map/locations";
import { PageShell } from "@/components/page-shell";
import { LevelCard } from "@/components/pass/LevelCard";
import { usePass } from "@/components/pass/pass-store";
import { count, num } from "@/lib/format";
import { mediaFor } from "@/lib/media";
import { FAN_ROUTES } from "@/components/nav";

interface HomeRow {
  href: string;
  icon: typeof Target;
  title: string;
  subtitle: string;
}

export function HomeScreen() {
  const { missions, adult, hunt, tickets, orders, coins, xp, level, next } = usePass();
  const hero = mediaFor("hero");

  const nextMission = MISSIONS.find(
    (m) => missions[m.id] !== "done" && !(m.adultOnly && !adult),
  );
  const anyMissionNotDone = MISSIONS.some((m) => missions[m.id] !== "done");
  const nextMissionPlace = nextMission ? getLocation(nextMission.placeId)?.name : null;

  const huntSubtitle = !hunt.started
    ? `${count(HUNT.steps.length, "pas", "pași")}, ${num(HUNT.coins)} Beach, Coins! și husă`
    : hunt.finished
      ? "Comoară găsită"
      : `Indiciul ${hunt.step + 1} din ${HUNT.steps.length}`;

  const festivalNameById = new Map(FESTIVALS.map((f) => [f.id, f.name]));
  const scannedTickets = tickets
    .map((t, index) => ({ t, index }))
    .filter(({ t }) => t.scannedAt !== null && festivalNameById.has(t.festivalId))
    .sort((a, b) => (b.t.scannedAt ?? 0) - (a.t.scannedAt ?? 0) || b.index - a.index);
  const attended = scannedTickets.length;
  const lastFestivalName =
    attended > 0 ? festivalNameById.get(scannedTickets[0].t.festivalId) : undefined;

  const readyOrders = orders.filter((o) => o.status === "ready");
  const readyCount = readyOrders.length;

  const rows: HomeRow[] = [
    {
      href: FAN_ROUTES.missions,
      icon: Target,
      title: nextMission ? nextMission.title : "Misiuni",
      subtitle: nextMission
        ? nextMissionPlace
          ? `${num(nextMission.coins)} Beach, Coins! la ${nextMissionPlace}`
          : `+${num(nextMission.coins)} Beach, Coins!`
        : anyMissionNotDone
          ? "Nu mai ai misiuni disponibile"
          : "Le-ai făcut pe toate",
    },
    {
      href: FAN_ROUTES.hunt,
      icon: Compass,
      title: HUNT.title,
      subtitle: huntSubtitle,
    },
    {
      href: FAN_ROUTES.pass,
      icon: Award,
      title: `Evenimentele tale: ${attended}`,
      subtitle: lastFestivalName
        ? `Ultimul: ${lastFestivalName}`
        : "Scanează biletul la intrare",
    },
    ...(readyCount > 0
      ? [
          {
            href: FAN_ROUTES.orders,
            icon: Receipt,
            title: `${count(readyCount, "comandă", "comenzi")} de ridicat`,
            subtitle: readyOrders[0].name,
          },
        ]
      : []),
    {
      href: FAN_ROUTES.shop,
      icon: ShoppingBag,
      title: "Shop",
      subtitle: `Ai ${num(coins)} Beach, Coins!`,
    },
    {
      href: FAN_ROUTES.map,
      icon: Users,
      title: "Prietenii pe hartă",
      subtitle: "Găsește-i și stabilește un punct de întâlnire",
    },
  ];

  return (
    <PageShell>
      <div className="lg:grid lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start lg:gap-8">
        <div className="relative overflow-hidden rounded-xl">
          {hero?.["169"] && (
            <picture>
              {hero["45"] && <source media="(max-width: 47.99rem)" srcSet={hero["45"].src} />}
              <img
                src={hero["169"].src}
                alt={hero.alt}
                className="block aspect-[16/9] w-full rounded-xl object-cover"
              />
            </picture>
          )}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/65 to-transparent"
          />
          <h1 className="text-display absolute bottom-4 left-4 text-primary sm:bottom-5 sm:left-6 lg:text-[5rem]">
            Fan Pass
          </h1>
        </div>

        <div className="contents lg:block">
          <Link
            href={FAN_ROUTES.pass}
            aria-label="Vezi pass-ul"
            className="mt-4 block rounded-2xl outline-none ui-focus:ring-2 ui-focus:ring-ring lg:mt-0"
          >
            <LevelCard xp={xp} coins={coins} level={level} next={next} />
          </Link>

          <section className="mt-10 lg:mt-12">
            <h2 className="text-section">Acum</h2>
            <div className="mt-2 divide-y divide-separator">
              {rows.map((row) => (
                <Link
                  key={`${row.href}-${row.title}`}
                  href={row.href}
                  className="flex min-h-14 items-center gap-3 rounded-lg py-3 transition-colors outline-none ui-hover:bg-muted/50 ui-focus:ring-2 ui-focus:ring-ring"
                >
                  <IconCircle icon={row.icon} tone="pink" size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{row.title}</p>
                    <p className="truncate text-small text-muted-foreground">{row.subtitle}</p>
                  </div>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </PageShell>
  );
}
