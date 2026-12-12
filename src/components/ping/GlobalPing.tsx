"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { FRIENDS } from "@/components/map/friends";
import { PingAlert } from "./PingAlert";
import { ME_ID, sendPing, type Ping } from "./ping-store";
import { usePingInbox } from "./use-ping-inbox";

export function GlobalPing() {
  const pathname = usePathname();
  const router = useRouter();
  const [active, setActive] = useState<Ping | null>(null);
  const shakeRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    shakeRef.current = document.querySelector("main");
  }, [pathname]);

  const handleIncoming = useCallback(
    (ping: Ping) => {
      if (pathname.startsWith("/map")) return;
      setActive(ping);
    },
    [pathname],
  );

  usePingInbox(ME_ID, handleIncoming);

  if (pathname.startsWith("/map")) {
    // A banner left open when leaving for /map must not replay on the way back.
    if (active !== null) setActive(null);
    return null;
  }

  const canShowSender =
    active !== null && Boolean(FRIENDS.find((f) => f.id === active.from)?.sharing);

  return (
    <PingAlert
      ping={active}
      shakeRef={shakeRef}
      onDismiss={() => setActive(null)}
      onShow={
        canShowSender
          ? (fromId) => {
              setActive(null);
              router.push(`/map?friend=${fromId}`);
            }
          : undefined
      }
      onPingBack={(fromId) => {
        sendPing(ME_ID, fromId);
        const targetName = FRIENDS.find((f) => f.id === fromId)?.name;
        if (targetName) {
          toast(`Ping trimis lui ${targetName}`);
        }
      }}
    />
  );
}
