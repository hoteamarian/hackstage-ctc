"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { findPath, pointAlong } from "./pathfinding";

export interface MapPoint {
  x: number;
  y: number;
}

interface WalkState {
  key: string;
  pos: MapPoint;
  walking: boolean;
}

function makeKey(start: MapPoint, target: MapPoint): string {
  return `${start.x},${start.y}|${target.x},${target.y}`;
}

export function useSimulatedWalk(
  start: MapPoint,
  target: MapPoint,
  durationMs = 10_000,
) {
  const currentKey = makeKey(start, target);
  const [walk, setWalk] = useState<WalkState | null>(null);
  const rafRef = useRef<number | null>(null);

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  // Cancel any in-flight animation when endpoints change or on unmount.
  useEffect(() => {
    return () => {
      stopRaf();
    };
  }, [currentKey, stopRaf]);

  const reset = useCallback(() => {
    stopRaf();
    setWalk({ key: currentKey, pos: start, walking: false });
  }, [currentKey, start, stopRaf]);

  const begin = useCallback(() => {
    stopRaf();
    const from = { x: start.x, y: start.y };
    const to = { x: target.x, y: target.y };
    const key = makeKey(from, to);
    const route = findPath(from, to);

    if (durationMs <= 0 || route.lengthM <= 0) {
      setWalk({ key, pos: to, walking: false });
      return;
    }

    setWalk({ key, pos: from, walking: true });

    let startedAt: number | null = null;
    let lastEmitAt = 0;

    const tick = (nowMs: number) => {
      if (startedAt === null) {
        startedAt = nowMs;
        lastEmitAt = nowMs;
      }
      const elapsed = nowMs - startedAt;
      const progress = Math.min(1, elapsed / durationMs);

      if (progress >= 1) {
        rafRef.current = null;
        setWalk({ key, pos: to, walking: false });
        return;
      }

      if (nowMs - lastEmitAt >= 100) {
        lastEmitAt = nowMs;
        setWalk({
          key,
          pos: pointAlong(route, progress * route.lengthM),
          walking: true,
        });
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [durationMs, start.x, start.y, stopRaf, target.x, target.y]);

  const active = walk && walk.key === currentKey ? walk : null;

  return {
    pos: active ? active.pos : start,
    walking: active ? active.walking : false,
    begin,
    reset,
  };
}
