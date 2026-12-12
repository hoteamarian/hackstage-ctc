"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { distanceM } from "@/data/map";
import { DEMO_SPEED_MPS } from "./friends";
import { findPath, pointAlong, type RoutePath } from "./pathfinding";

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
const DIRECT_M = 40;
const SWITCH_HYSTERESIS_M = 15;

export function useChaseWalk(start: MapPoint, target: MapPoint | null) {
  const startKey = `${start.x},${start.y}`;
  const [chase, setChase] = useState<ChaseState>(() => ({
    startKey,
    pos: start,
    walking: false,
  }));

  const targetRef = useRef<MapPoint | null>(target);
  const posRef = useRef<MapPoint>(start);
  const routeRef = useRef<{ path: RoutePath; traveledM: number } | null>(null);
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

  // Stop any active chase and clear cached route when start changes or on unmount.
  useEffect(() => {
    routeRef.current = null;
    return () => {
      clearTimer();
      routeRef.current = null;
    };
  }, [startKey, clearTimer]);

  const stop = useCallback(() => {
    clearTimer();
    routeRef.current = null;
    setChase((prev) => ({
      startKey,
      pos: prev.startKey === startKey ? prev.pos : posRef.current,
      walking: false,
    }));
  }, [clearTimer, startKey]);

  const reset = useCallback(() => {
    clearTimer();
    routeRef.current = null;
    const initial = { x: start.x, y: start.y };
    posRef.current = initial;
    setChase({ startKey, pos: initial, walking: false });
  }, [clearTimer, start.x, start.y, startKey]);

  const begin = useCallback(() => {
    clearTimer();
    routeRef.current = null;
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
        routeRef.current = null;
        setChase({ startKey, pos: currPos, walking: false });
        return;
      }

      const straightDist = distanceM(currPos, currTarget);
      if (straightDist < 10) {
        clearTimer();
        routeRef.current = null;
        setChase({ startKey, pos: currPos, walking: false });
        return;
      }

      if (straightDist <= DIRECT_M) {
        routeRef.current = null;
        const ratio = Math.min(1, stepM / straightDist);
        const nextPos: MapPoint = {
          x: currPos.x + (currTarget.x - currPos.x) * ratio,
          y: currPos.y + (currTarget.y - currPos.y) * ratio,
        };
        posRef.current = nextPos;

        if (distanceM(nextPos, currTarget) < 10) {
          clearTimer();
          setChase({ startKey, pos: nextPos, walking: false });
          return;
        }

        setChase({ startKey, pos: nextPos, walking: true });
        return;
      }

      const candidate = findPath(currPos, currTarget);
      const active = routeRef.current;

      let shouldSwitch = false;
      if (!active || active.traveledM >= active.path.lengthM) {
        shouldSwitch = true;
      } else {
        const lastPt = active.path.points[active.path.points.length - 1];
        const currentCost = active.path.lengthM - active.traveledM + distanceM(lastPt, currTarget);
        if (candidate.lengthM < currentCost - SWITCH_HYSTERESIS_M) {
          shouldSwitch = true;
        }
      }

      if (shouldSwitch) {
        routeRef.current = { path: candidate, traveledM: 0 };
      }

      const routeState = routeRef.current!;
      const nextTraveled = Math.min(routeState.path.lengthM, routeState.traveledM + stepM);
      routeState.traveledM = nextTraveled;

      const nextPos = pointAlong(routeState.path, nextTraveled);
      posRef.current = nextPos;

      if (distanceM(nextPos, currTarget) < 10) {
        clearTimer();
        routeRef.current = null;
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
