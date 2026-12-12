"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { MAP_ASPECT } from "@/data/map";
import { clampTransform, type ViewTransform } from "./fit-view";

interface UseMapGesturesOpts {
  viewportRef: RefObject<HTMLDivElement | null>;
  base: ViewTransform;
  viewportAspect: number;
  bottomInsetPct?: number;
  onTap?: (fx: number, fy: number) => void;
}

interface TapCandidate {
  pointerId: number;
  startX: number;
  startY: number;
  startTime: number;
  moved: boolean;
}

interface PinchStart {
  dist: number;
  startView: ViewTransform;
  mx: number;
  my: number;
}

export function useMapGestures({
  viewportRef,
  base,
  viewportAspect,
  bottomInsetPct = 0,
  onTap,
}: UseMapGesturesOpts) {
  const [userView, setUserView] = useState<ViewTransform | null>(null);
  const [gesturing, setGesturing] = useState(false);

  const [prevBase, setPrevBase] = useState(base);
  const [prevInset, setPrevInset] = useState(bottomInsetPct);

  if (prevInset !== bottomInsetPct) {
    setPrevInset(bottomInsetPct);
    setPrevBase(base);
    if (userView) {
      setUserView(
        clampTransform(
          userView.scale,
          userView.left,
          userView.top,
          viewportAspect,
          bottomInsetPct,
        ),
      );
    }
  } else if (
    prevBase.scale !== base.scale ||
    prevBase.left !== base.left ||
    prevBase.top !== base.top
  ) {
    setPrevBase(base);
    setUserView(null);
  }

  const view = userView ?? base;

  const latestViewRef = useRef<ViewTransform>(view);
  const latestAspectRef = useRef(viewportAspect);
  const latestBottomInsetRef = useRef(bottomInsetPct);
  const latestOnTapRef = useRef(onTap);
  const latestBaseRef = useRef(base);

  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const modeRef = useRef<"none" | "pan" | "pinch">("none");
  const prevPointerRef = useRef<{ x: number; y: number } | null>(null);
  const tapCandidateRef = useRef<TapCandidate | null>(null);
  const pinchStartRef = useRef<PinchStart | null>(null);

  const pendingViewRef = useRef<ViewTransform | null>(null);
  const rafRef = useRef<number | null>(null);
  const wheelTimerRef = useRef<number | null>(null);

  useEffect(() => {
    latestViewRef.current = view;
    latestAspectRef.current = viewportAspect;
    latestBottomInsetRef.current = bottomInsetPct;
    latestOnTapRef.current = onTap;
    latestBaseRef.current = base;
  });

  const reset = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    pendingViewRef.current = null;
    latestViewRef.current = latestBaseRef.current;
    setUserView(null);
    setGesturing(false);
  }, []);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const scheduleView = (next: ViewTransform) => {
      latestViewRef.current = next;
      pendingViewRef.current = next;
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(() => {
          rafRef.current = null;
          const v = pendingViewRef.current;
          if (v) {
            pendingViewRef.current = null;
            setUserView(v);
          }
        });
      }
    };

    const flushPending = () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      const v = pendingViewRef.current;
      if (v) {
        pendingViewRef.current = null;
        setUserView(v);
      }
    };

    const zoomAtFraction = (
      startView: ViewTransform,
      nextScaleRaw: number,
      fx: number,
      fy: number,
      mx: number,
      my: number,
      Av: number,
    ): ViewTransform => {
      const sClamped = Math.min(8, Math.max(1, nextScaleRaw));
      const verticalRatio = Av / MAP_ASPECT;
      const nextLeft = fx * 100 - sClamped * mx;
      const nextTop = fy * 100 - sClamped * verticalRatio * my;
      return clampTransform(sClamped, nextLeft, nextTop, Av, latestBottomInsetRef.current);
    };

    const startPinch = (rect: DOMRect) => {
      const pts = Array.from(pointersRef.current.values());
      if (pts.length < 2) return;
      const [p1, p2] = pts;
      const dist = Math.max(1, Math.hypot(p2.x - p1.x, p2.y - p1.y));
      const fx = ((p1.x + p2.x) / 2 - rect.left) / rect.width;
      const fy = ((p1.y + p2.y) / 2 - rect.top) / rect.height;
      const startView = latestViewRef.current;
      const Av = latestAspectRef.current;
      const verticalRatio = Av / MAP_ASPECT;

      pinchStartRef.current = {
        dist,
        startView,
        mx: (fx * 100 - startView.left) / startView.scale,
        my: (fy * 100 - startView.top) / (startView.scale * verticalRatio),
      };
      modeRef.current = "pinch";
      tapCandidateRef.current = null;
      setGesturing(true);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.target instanceof Element && e.target.closest("[data-map-ui]")) return;
      if (e.button !== 0 && e.pointerType === "mouse") return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      el.setPointerCapture(e.pointerId);
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointersRef.current.size === 1) {
        modeRef.current = "pan";
        prevPointerRef.current = { x: e.clientX, y: e.clientY };
        tapCandidateRef.current = {
          pointerId: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          startTime: performance.now(),
          moved: false,
        };
      } else if (pointersRef.current.size === 2) {
        startPinch(rect);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!pointersRef.current.has(e.pointerId)) return;
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      if (pointersRef.current.size >= 2 && modeRef.current === "pinch" && pinchStartRef.current) {
        const [p1, p2] = Array.from(pointersRef.current.values());
        const currDist = Math.max(1, Math.hypot(p2.x - p1.x, p2.y - p1.y));
        const fx = ((p1.x + p2.x) / 2 - rect.left) / rect.width;
        const fy = ((p1.y + p2.y) / 2 - rect.top) / rect.height;
        const { dist, startView, mx, my } = pinchStartRef.current;
        const nextScale = startView.scale * (currDist / dist);
        const next = zoomAtFraction(
          startView,
          nextScale,
          fx,
          fy,
          mx,
          my,
          latestAspectRef.current,
        );
        scheduleView(next);
        return;
      }

      if (pointersRef.current.size === 1 && modeRef.current === "pan" && prevPointerRef.current) {
        const tap = tapCandidateRef.current;
        if (tap && !tap.moved) {
          if (Math.hypot(e.clientX - tap.startX, e.clientY - tap.startY) < 6) {
            return;
          }
          tap.moved = true;
          prevPointerRef.current = { x: tap.startX, y: tap.startY };
          setGesturing(true);
        }

        const dx = e.clientX - prevPointerRef.current.x;
        const dy = e.clientY - prevPointerRef.current.y;
        prevPointerRef.current = { x: e.clientX, y: e.clientY };

        const v = latestViewRef.current;
        const next = clampTransform(
          v.scale,
          v.left + (dx / rect.width) * 100,
          v.top + (dy / rect.height) * 100,
          latestAspectRef.current,
          latestBottomInsetRef.current,
        );
        scheduleView(next);
      }
    };

    const onPointerEnd = (e: PointerEvent) => {
      if (!pointersRef.current.has(e.pointerId)) return;
      const rect = el.getBoundingClientRect();

      const tap = tapCandidateRef.current;
      if (
        e.type === "pointerup" &&
        modeRef.current === "pan" &&
        tap &&
        tap.pointerId === e.pointerId &&
        !tap.moved &&
        performance.now() - tap.startTime < 300 &&
        rect.width > 0 &&
        rect.height > 0
      ) {
        const fx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        const fy = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
        latestOnTapRef.current?.(fx, fy);
      }

      pointersRef.current.delete(e.pointerId);
      if (el.hasPointerCapture(e.pointerId)) {
        el.releasePointerCapture(e.pointerId);
      }

      if (pointersRef.current.size === 0) {
        modeRef.current = "none";
        prevPointerRef.current = null;
        tapCandidateRef.current = null;
        pinchStartRef.current = null;
        flushPending();
        setGesturing(false);
      } else if (pointersRef.current.size === 1) {
        const [remaining] = Array.from(pointersRef.current.values());
        modeRef.current = "pan";
        prevPointerRef.current = { x: remaining.x, y: remaining.y };
        tapCandidateRef.current = null;
        pinchStartRef.current = null;
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (e.target instanceof Element && e.target.closest("[data-map-ui]")) return;
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const fx = (e.clientX - rect.left) / rect.width;
      const fy = (e.clientY - rect.top) / rect.height;
      const v = latestViewRef.current;
      const Av = latestAspectRef.current;
      const verticalRatio = Av / MAP_ASPECT;

      const mx = (fx * 100 - v.left) / v.scale;
      const my = (fy * 100 - v.top) / (v.scale * verticalRatio);
      const nextScale = v.scale * Math.exp(-e.deltaY * 0.01);
      const next = zoomAtFraction(v, nextScale, fx, fy, mx, my, Av);

      setGesturing(true);
      scheduleView(next);
      if (wheelTimerRef.current !== null) {
        window.clearTimeout(wheelTimerRef.current);
      }
      wheelTimerRef.current = window.setTimeout(() => {
        wheelTimerRef.current = null;
        setGesturing(false);
      }, 120);
    };

    const preventGesture = (e: Event) => {
      e.preventDefault();
    };

    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", onPointerEnd);
    el.addEventListener("pointercancel", onPointerEnd);
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("gesturestart", preventGesture, { passive: false });
    el.addEventListener("gesturechange", preventGesture, { passive: false });

    const pointers = pointersRef.current;
    return () => {
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerup", onPointerEnd);
      el.removeEventListener("pointercancel", onPointerEnd);
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("gesturestart", preventGesture);
      el.removeEventListener("gesturechange", preventGesture);
      pointers.clear();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (wheelTimerRef.current !== null) {
        window.clearTimeout(wheelTimerRef.current);
        wheelTimerRef.current = null;
      }
    };
  }, [viewportRef]);

  return {
    view,
    gesturing,
    adjusted: userView !== null,
    reset,
  };
}
