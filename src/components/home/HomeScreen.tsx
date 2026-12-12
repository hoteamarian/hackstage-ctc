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
  type LucideIcon,
} from "lucide-react";
import { FESTIVALS } from "@/data/festivals";
import { MISSIONS } from "@/data/missions";
import { getLocation } from "@/components/map/locations";
import { PageShell } from "@/components/page-shell";
import { LevelCard } from "@/components/pass/LevelCard";
import { usePass } from "@/components/pass/pass-store";
import { num } from "@/lib/format";
import { mediaFor } from "@/lib/media";

interface HomeRow {
  href: string;
  icon: LucideIcon;
  title: string;
  subtitle: string;
}

export function HomeScreen() {
  const { missions, adult, hunt, tickets, orders, coins, xp, level, next } = usePass();
  const hero = mediaFor("hero");

  const nextMission = MISSIONS.find(
    (m) => missions[m.id] !== "done" && !(m.adultOnly && !adult),
  );
  const nextMissionPlace = nextMission ? getLocation(nextMission.placeId)?.name : null;

  const huntSubtitle = !hunt.started
    ? "4 pași · 200 Beach, Coins!"
    : hunt.finished
      ? "Găsită"
      : `Indiciul ${hunt.step + 1} din 4`;

  const scannedIds = new Set(
    tickets.filter((t) => t.scannedAt !== null).map((t) => t.festivalId),
  );
  const scannedCount = FESTIVALS.filter((f) => scannedIds.has(f.id)).length;
  const nextFestival = FESTIVALS.find((f) => !scannedIds.has(f.id));

  const readyOrders = orders.filter((o) => o.status === "ready");
  const readyCount = readyOrders.length;

  const rows: HomeRow[] = [
    {
      href: "/missions",
      icon: Target,
      title: nextMission ? nextMission.title : "Misiuni",
      subtitle: nextMission
        ? `${nextMissionPlace ? `${nextMissionPlace} · ` : ""}+${nextMission.coins} Beach, Coins!`
        : "Le-ai făcut pe toate",
    },
    {
      href: "/hunts",
      icon: Compass,
      title: "Comoara planetelor",
      subtitle: huntSubtitle,
    },
    {
      href: "/pass",
      icon: Award,
      title: `Trofee ${scannedCount} din ${FESTIVALS.length}`,
      subtitle: nextFestival ? `Următorul: ${nextFestival.name}` : "Le ai pe toate",
    },
    ...(readyCount > 0
      ? [
          {
            href: "/shop/orders",
            icon: Receipt,
            title: `${readyCount} ${readyCount === 1 ? "comandă" : "comenzi"} de ridicat`,
            subtitle: readyOrders[0].name,
          },
        ]
      : []),
    {
      href: "/shop",
      icon: ShoppingBag,
      title: "Shop",
      subtitle: `Ai ${num(coins)} Beach, Coins!`,
    },
    {
      href: "/map",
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
          <h1 className="text-display absolute bottom-4 left-4 text-white sm:bottom-5 sm:left-6">
            Fan Pass
          </h1>
        </div>

        <div className="contents lg:block">
          <Link
            href="/pass"
            aria-label="Vezi pass-ul"
            className="mt-4 block rounded-2xl outline-none ui-focus:ring-2 ui-focus:ring-ring lg:mt-0"
          >
            <LevelCard xp={xp} coins={coins} level={level} next={next} />
          </Link>

          <section className="mt-6">
            <h2 className="text-h3">Acum</h2>
            <div className="mt-2 divide-y divide-separator">
              {rows.map((row) => {
                const Icon = row.icon;
                return (
                  <Link
                    key={`${row.href}-${row.title}`}
                    href={row.href}
                    className="flex min-h-14 items-center gap-3 rounded-lg py-3 transition-colors outline-none ui-hover:bg-muted/50 ui-focus:ring-2 ui-focus:ring-ring"
                  >
                    <Icon className="size-5 shrink-0 text-muted-foreground" aria-hidden />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{row.title}</p>
                      <p className="truncate text-small text-muted-foreground">{row.subtitle}</p>
                    </div>
                    <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                  </Link>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </PageShell>
  );
}
