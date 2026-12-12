"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { distanceM } from "@/data/map";
import { DEMO_SPEED_MPS } from "./friends";

export interface MapPoint {
  x: number;
  y: number;
}

interface ChaseState {
  startKey: string;
  pos: MapPoint;
  walking: boolean;
}

const TICK_MS = 100;
const CHASE_SPEED_MPS = DEMO_SPEED_MPS * 1.5;

export function useChaseWalk(start: MapPoint, target: MapPoint | null) {
  const startKey = `${start.x},${start.y}`;
  const [chase, setChase] = useState<ChaseState>(() => ({
    startKey,
    pos: start,
    walking: false,
  }));

  const targetRef = useRef<MapPoint | null>(target);
  const posRef = useRef<MapPoint>(start);
  const intervalRef = useRef<number | null>(null);

  if (chase.startKey !== startKey) {
    setChase({ startKey, pos: start, walking: false });
  }

  useEffect(() => {
    targetRef.current = target;
  }, [target]);

  const currentPos = chase.startKey === startKey ? chase.pos : start;
  const isWalking = chase.startKey === startKey ? chase.walking : false;

  useEffect(() => {
    posRef.current = currentPos;
  }, [currentPos]);

  const clearTimer = useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // Stop any active chase when start changes or on unmount.
  useEffect(() => {
    return () => {
      clearTimer();
    };
  }, [startKey, clearTimer]);

  const stop = useCallback(() => {
    clearTimer();
    setChase((prev) => ({
      startKey,
      pos: prev.startKey === startKey ? prev.pos : posRef.current,
      walking: false,
    }));
  }, [clearTimer, startKey]);

  const reset = useCallback(() => {
    clearTimer();
    const initial = { x: start.x, y: start.y };
    posRef.current = initial;
    setChase({ startKey, pos: initial, walking: false });
  }, [clearTimer, start.x, start.y, startKey]);

  const begin = useCallback(() => {
    clearTimer();
    if (!targetRef.current) return;

    const stepM = CHASE_SPEED_MPS * (TICK_MS / 1000);
    setChase((prev) => ({
      startKey,
      pos: prev.startKey === startKey ? prev.pos : posRef.current,
      walking: true,
    }));

    intervalRef.current = window.setInterval(() => {
      const currTarget = targetRef.current;
      const currPos = posRef.current;
      if (!currTarget) {
        clearTimer();
        setChase({ startKey, pos: currPos, walking: false });
        return;
      }

      const dist = distanceM(currPos, currTarget);
      if (dist < 10) {
        clearTimer();
        setChase({ startKey, pos: currPos, walking: false });
        return;
      }

      const ratio = Math.min(1, stepM / dist);
      const nextPos: MapPoint = {
        x: currPos.x + (currTarget.x - currPos.x) * ratio,
        y: currPos.y + (currTarget.y - currPos.y) * ratio,
      };
      posRef.current = nextPos;

      const nextDist = distanceM(nextPos, currTarget);
      if (nextDist < 10) {
        clearTimer();
        setChase({ startKey, pos: nextPos, walking: false });
        return;
      }

      setChase({ startKey, pos: nextPos, walking: true });
    }, TICK_MS);
  }, [clearTimer, startKey]);

  return {
    pos: currentPos,
    walking: isWalking,
    begin,
    stop,
    reset,
  };
}
