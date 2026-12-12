"use client";

import { useEffect, useMemo, useState } from "react";
import { FRIENDS, friendPosition, type FriendPosition } from "./friends";

export function useFriends({ paused }: { paused: boolean }) {
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setElapsedMs((prev) => prev + 500);
    }, 500);
    return () => window.clearInterval(id);
  }, [paused]);

  const positions = useMemo(() => {
    const map: Record<string, FriendPosition | null> = {};
    for (const friend of FRIENDS) {
      map[friend.id] = friend.sharing ? friendPosition(friend, elapsedMs) : null;
    }
    return map;
  }, [elapsedMs]);

  return { positions, elapsedMs };
}
