"use client";

import { useEffect, useRef, useState } from "react";
import { BellRing } from "lucide-react";
import { PhoneFrame } from "@/components/dev/PhoneFrame";
import { FRIEND_TONE_CLASS } from "@/components/map/FriendMarker";
import { FRIENDS } from "@/components/map/friends";
import { PingAlert } from "@/components/ping/PingAlert";
import {
  ME_ID,
  sendPing,
  setPingManualHeartbeat,
  usePings,
  type Ping,
} from "@/components/ping/ping-store";
import { usePingInbox } from "@/components/ping/use-ping-inbox";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { cn } from "@/lib/utils";

const TIME_FORMAT = new Intl.DateTimeFormat("ro-RO", {
  hour: "2-digit",
  minute: "2-digit",
});

const MOBILE_ROLE_OPTIONS = [
  { value: ME_ID, label: "Alex" },
  ...FRIENDS.map((f) => ({ value: f.id, label: f.name })),
];

const FRIEND_ROLE_OPTIONS = FRIENDS.map((f) => ({ value: f.id, label: f.name }));

function labelFor(id: string): string {
  if (id === ME_ID) return "Alex";
  return FRIENDS.find((f) => f.id === id)?.name ?? id;
}

function PingJournal({ pings, roleId }: { pings: Ping[]; roleId: string }) {
  const relevant = pings
    .filter((p) => p.from === roleId || p.to === roleId)
    .slice()
    .reverse()
    .slice(0, 12);

  return (
    <div className="flex flex-col gap-1.5">
      <h3 className="text-small font-semibold text-muted-foreground">Jurnal</h3>
      {relevant.length === 0 ? (
        <p className="rounded-xl bg-surface px-3 py-4 text-center text-xs text-muted-foreground">
          Niciun ping încă.
        </p>
      ) : (
        <div className="divide-y divide-separator rounded-xl border border-card-border bg-surface">
          {relevant.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
            >
              <span className="truncate font-medium">
                {labelFor(p.from)} → {labelFor(p.to)}
              </span>
              <span className="shrink-0 tabular-nums text-muted-foreground">
                {TIME_FORMAT.format(new Date(p.at))}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AlexPhone({ pings }: { pings: Ping[] }) {
  const shakeRef = useRef<HTMLDivElement>(null);
  const [alertPing, setAlertPing] = useState<Ping | null>(null);

  usePingInbox(ME_ID, setAlertPing);

  return (
    <div ref={shakeRef} className="relative flex h-full min-h-0 flex-col bg-background">
      <div className="flex shrink-0 items-center gap-3 border-b border-separator px-4 py-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-foreground text-xs font-semibold text-background">
          AL
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">Alex (tu)</p>
          <p className="text-xs text-muted-foreground">Trimite ping prietenilor</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-4">
        <div className="divide-y divide-separator rounded-xl border border-card-border bg-surface">
          {FRIENDS.map((friend) => (
            <div key={friend.id} className="flex items-center justify-between gap-3 px-3 py-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                    FRIEND_TONE_CLASS[friend.tone],
                  )}
                >
                  {friend.initials}
                </span>
                <span className="truncate font-medium">{friend.name}</span>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => sendPing(ME_ID, friend.id)}
              >
                <BellRing className="size-3.5" aria-hidden />
                Ping
              </Button>
            </div>
          ))}
        </div>

        <PingJournal pings={pings} roleId={ME_ID} />
      </div>

      <PingAlert
        ping={alertPing}
        shakeRef={shakeRef}
        onDismiss={() => setAlertPing(null)}
        onPingBack={(fromId) => sendPing(ME_ID, fromId)}
      />
    </div>
  );
}

function FriendPhone({ friendId, pings }: { friendId: string; pings: Ping[] }) {
  const shakeRef = useRef<HTMLDivElement>(null);
  const [alertPing, setAlertPing] = useState<Ping | null>(null);
  const friend = FRIENDS.find((f) => f.id === friendId) ?? FRIENDS[0];

  usePingInbox(friend.id, setAlertPing);

  return (
    <div ref={shakeRef} className="relative flex h-full min-h-0 flex-col bg-background">
      <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-4">
        <div className="flex flex-col items-center gap-3 rounded-xl border border-card-border bg-surface p-5 text-center">
          <span
            className={cn(
              "flex size-16 items-center justify-center rounded-full text-base font-semibold",
              FRIEND_TONE_CLASS[friend.tone],
            )}
          >
            {friend.initials}
          </span>
          <div>
            <p className="text-h3">{friend.name}</p>
            <p className="text-xs text-muted-foreground">Rol de prieten</p>
          </div>
          <Button
            type="button"
            variant="default"
            size="lg"
            className="w-full"
            onClick={() => sendPing(friend.id, ME_ID)}
          >
            <BellRing className="size-4" aria-hidden />
            Ping lui Alex
          </Button>
        </div>

        <PingJournal pings={pings} roleId={friend.id} />
      </div>

      <PingAlert
        ping={alertPing}
        shakeRef={shakeRef}
        onDismiss={() => setAlertPing(null)}
        onPingBack={() => sendPing(friend.id, ME_ID)}
      />
    </div>
  );
}

export default function PingDevPage() {
  const pings = usePings();
  const [rightFriendId, setRightFriendId] = useState<string>("maria");
  const [mobileRole, setMobileRole] = useState<string>(ME_ID);

  useEffect(() => {
    setPingManualHeartbeat();
    const id = window.setInterval(setPingManualHeartbeat, 2000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-4 md:py-6">
      <div className="mb-4">
        <h1 className="text-h2 md:text-h1">Ping între telefoane</h1>
        <p className="text-small text-muted-foreground">
          Ping-ul automat înapoi este oprit cât pagina e deschisă.
        </p>
      </div>

      {/* Desktop: two phones side by side */}
      <div className="hidden lg:grid lg:grid-cols-2 lg:items-start lg:gap-8">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-11 items-center">
            <span className="text-sm font-semibold">Telefon 1 · Alex (tu)</span>
          </div>
          <PhoneFrame bleed>
            <AlexPhone pings={pings} />
          </PhoneFrame>
        </div>

        <div className="flex flex-col items-center gap-3">
          <Segmented
            options={FRIEND_ROLE_OPTIONS}
            value={rightFriendId}
            onChange={setRightFriendId}
            label="Rol prieten"
          />
          <PhoneFrame bleed>
            <FriendPhone friendId={rightFriendId} pings={pings} />
          </PhoneFrame>
        </div>
      </div>

      {/* Mobile / tablet: single role switcher */}
      <div className="flex flex-col gap-3 lg:hidden">
        <Segmented
          options={MOBILE_ROLE_OPTIONS}
          value={mobileRole}
          onChange={setMobileRole}
          label="Ești"
        />

        <div className="h-[calc(100dvh-var(--demo-band-h)-4rem-var(--tabbar-h)-7.5rem)] rounded-xl border border-card-border bg-card md:h-auto md:border-0 md:bg-transparent">
          <PhoneFrame bleed>
            {mobileRole === ME_ID ? (
              <AlexPhone pings={pings} />
            ) : (
              <FriendPhone friendId={mobileRole} pings={pings} />
            )}
          </PhoneFrame>
        </div>
      </div>
    </div>
  );
}
