"use client";

import { useEffect, useState } from "react";

/** The current time, refreshed every `ms`: a render reads the clock from state, never from `Date.now()` directly. */
export function useNow(ms = 1_000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}
