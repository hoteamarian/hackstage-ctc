"use client";

import { useEffect, useRef } from "react";
import { usePings, type Ping } from "./ping-store";

export function usePingInbox(me: string, onPing: (p: Ping) => void): void {
  const pings = usePings();
  const onPingRef = useRef(onPing);
  const seenIdsRef = useRef<Set<string> | null>(null);
  const prevMeRef = useRef(me);
  const mountedAtRef = useRef(0);

  useEffect(() => {
    mountedAtRef.current = Date.now();
  }, []);

  useEffect(() => {
    onPingRef.current = onPing;
  }, [onPing]);

  useEffect(() => {
    if (mountedAtRef.current === 0) {
      mountedAtRef.current = Date.now();
    }

    if (seenIdsRef.current === null || prevMeRef.current !== me) {
      prevMeRef.current = me;
      mountedAtRef.current = Date.now();
      seenIdsRef.current = new Set(pings.map((p) => p.id));
      return;
    }

    const seen = seenIdsRef.current;
    const incoming: Ping[] = [];
    for (const p of pings) {
      if (seen.has(p.id)) continue;
      seen.add(p.id);
      if (p.at < mountedAtRef.current) continue;
      if (p.to === me) {
        incoming.push(p);
      }
    }

    for (const p of incoming) {
      onPingRef.current(p);
    }
  }, [me, pings]);
}
