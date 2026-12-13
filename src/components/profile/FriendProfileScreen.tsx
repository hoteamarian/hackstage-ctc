"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, UserMinus } from "lucide-react";
import { toast } from "sonner";
import { PASS_LEVELS } from "@/data/pass";
import { FAN_ROUTES, friendOnMap } from "@/components/nav";
import { PageShell } from "@/components/page-shell";
import { PageTitle } from "@/components/page-title";
import { usePass } from "@/components/pass/pass-store";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { num } from "@/lib/format";
import { AchievementGrid } from "./AchievementGrid";
import { FestivalList } from "./FestivalList";
import { FriendAvatar } from "./FriendAvatar";
import { generateFriendProfile } from "./friend-profile";
import { removeFriend, useAllFriends } from "./friends-store";

interface FriendProfileScreenProps {
  id: string;
}

export function FriendProfileScreen({ id }: FriendProfileScreenProps) {
  const router = useRouter();
  const { tickets } = usePass();
  const mine = useMemo(
    () =>
      new Set(
        tickets
          .filter((ticket) => ticket.scannedAt !== null)
          .map((ticket) => ticket.festivalId),
      ),
    [tickets],
  );
  const friends = useAllFriends();
  const friend = friends.find((item) => item.id === id) ?? null;
  const profile = useMemo(
    () => (friend ? generateFriendProfile(friend.seed) : null),
    [friend],
  );

  if (!friend || !profile) {
    return (
      <PageShell>
        <PageTitle title="Profil" />
        <Card className="mt-6 flex flex-col items-start gap-3 p-4">
          <p className="text-small text-muted-foreground">Prietenul nu mai e în listă.</p>
          <Link
            href={FAN_ROUTES.profile}
            className="text-sm font-semibold underline underline-offset-2 transition-colors outline-none ui-hover:text-muted-foreground ui-focus:ring-2 ui-focus:ring-ring"
          >
            Înapoi la profil
          </Link>
        </Card>
      </PageShell>
    );
  }

  const tier = PASS_LEVELS[profile.level]?.tier ?? "";

  const handleRemove = () => {
    removeFriend(friend.id);
    toast(`${friend.name} nu mai e în lista ta`);
    router.push(FAN_ROUTES.profile);
  };

  return (
    <PageShell>
      <PageTitle title={friend.name} />

      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:items-start">
        <div className="flex min-w-0 flex-col gap-8">
          <div className="flex flex-col gap-3">
            <Link
              href={FAN_ROUTES.profile}
              className="self-start text-sm font-semibold underline-offset-2 transition-colors outline-none ui-hover:underline ui-focus:ring-2 ui-focus:ring-ring"
            >
              ← Profilul tău
            </Link>

            <Card className="flex flex-col gap-4 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <FriendAvatar
                    initials={friend.initials}
                    tone={friend.tone}
                    size="lg"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-h3">{friend.name}</p>
                    <p className="text-small text-muted-foreground">
                      Nivel {profile.level} {tier}
                    </p>
                    {friend.city && (
                      <p className="text-xs text-muted-foreground">
                        Din {friend.city}
                      </p>
                    )}
                  </div>
                </div>

                <span className="shrink-0 text-sm font-bold tabular-nums">
                  {num(profile.xp)} XP
                </span>
              </div>

              {friend.source === "map" && friend.sharing && (
                <div>
                  <Link
                    href={friendOnMap(friend.id)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold underline underline-offset-2 transition-colors outline-none ui-hover:text-muted-foreground ui-focus:ring-2 ui-focus:ring-ring"
                  >
                    <MapPin className="size-4" aria-hidden />
                    Arată pe hartă
                  </Link>
                </div>
              )}

              {friend.source === "ticket" && (
                <div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="default"
                    onClick={handleRemove}
                  >
                    <UserMinus className="size-4" aria-hidden />
                    Șterge din prieteni
                  </Button>
                </div>
              )}
            </Card>
          </div>

          <FestivalList title="Festivaluri" festivals={profile.events} mine={mine} />
        </div>

        <div className="min-w-0">
          <AchievementGrid metrics={profile.metrics} />
        </div>
      </div>
    </PageShell>
  );
}
