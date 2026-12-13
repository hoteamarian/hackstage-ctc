"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { MAP_ASPECT } from "@/data/map";
import { clampTransform, type ViewTransform } from "./fit-view";

interface UseMapGesturesOpts {
  viewportRef: RefObject<HTMLDivElement | null>;
  layerRef: RefObject<HTMLDivElement | null>;
  base: ViewTransform;
  viewportAspect: number;
  bottomInsetPct?: number;
  /** The part of the width under a side panel on the left (clampTransform). */
  leftInsetPct?: number;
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

interface PanSample {
  t: number;
  x: number;
  y: number;
}

type AnimState =
  | { kind: "none" }
  | { kind: "wheel"; target: ViewTransform; lastTime: number }
  | { kind: "inertia"; vx: number; vy: number; lastTime: number };

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function useMapGestures({
  viewportRef,
  layerRef,
  base,
  viewportAspect,
  bottomInsetPct = 0,
  leftInsetPct = 0,
  onTap,
}: UseMapGesturesOpts) {
  const [userView, setUserView] = useState<ViewTransform | null>(null);
  const [gesturing, setGesturing] = useState(false);

  const [prevBase, setPrevBase] = useState(base);
  const [prevInset, setPrevInset] = useState({ bottom: bottomInsetPct, left: leftInsetPct });

  // A card or panel that opens, closes or changes size keeps the fan's own view, only clamped to the new frame.
  if (prevInset.bottom !== bottomInsetPct || prevInset.left !== leftInsetPct) {
    setPrevInset({ bottom: bottomInsetPct, left: leftInsetPct });
    setPrevBase(base);
    if (userView) {
      setUserView(
        clampTransform(
          userView.scale,
          userView.left,
          userView.top,
          viewportAspect,
          bottomInsetPct,
          leftInsetPct,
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
  const latestLeftInsetRef = useRef(leftInsetPct);
  const latestOnTapRef = useRef(onTap);
  const latestBaseRef = useRef(base);
  const gesturingRef = useRef(gesturing);

  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const modeRef = useRef<"none" | "pan" | "pinch">("none");
  const hadPinchRef = useRef(false);
  const prevPointerRef = useRef<{ x: number; y: number } | null>(null);
  const tapCandidateRef = useRef<TapCandidate | null>(null);
  const pinchStartRef = useRef<PinchStart | null>(null);
  const panSamplesRef = useRef<PanSample[]>([]);

  const rafRef = useRef<number | null>(null);
  const animRef = useRef<AnimState>({ kind: "none" });

  const applyView = useCallback(
    (v: ViewTransform) => {
      latestViewRef.current = v;
      const layer = layerRef.current;
      if (layer) {
        layer.style.width = `${v.scale * 100}%`;
        layer.style.left = `${v.left}%`;
        layer.style.top = `${v.top}%`;
      }
    },
    [layerRef],
  );

  const stopAnim = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    animRef.current = { kind: "none" };
  }, []);

  useEffect(() => {
    latestAspectRef.current = viewportAspect;
    latestBottomInsetRef.current = bottomInsetPct;
    latestLeftInsetRef.current = leftInsetPct;
    latestOnTapRef.current = onTap;
    latestBaseRef.current = base;
    gesturingRef.current = gesturing;
    if (!gesturing) {
      latestViewRef.current = view;
    }
  });

  useLayoutEffect(() => {
    if (gesturing) {
      applyView(latestViewRef.current);
    }
  });

  const reset = useCallback(() => {
    stopAnim();
    // The layer may hold an uncommitted frame from an animation; React alone would not overwrite it.
    applyView(latestBaseRef.current);
    setUserView(null);
    setGesturing(false);
  }, [applyView, stopAnim]);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const commitView = (v: ViewTransform) => {
      applyView(v);
      setUserView(v);
      setGesturing(false);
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
      return clampTransform(
        sClamped,
        nextLeft,
        nextTop,
        Av,
        latestBottomInsetRef.current,
        latestLeftInsetRef.current,
      );
    };

    const stepAnim = (now: number) => {
      rafRef.current = null;
      const anim = animRef.current;

      if (anim.kind === "wheel") {
        const dt = Math.min(48, Math.max(1, now - anim.lastTime));
        anim.lastTime = now;
        const curr = latestViewRef.current;
        const tgt = anim.target;
        const alpha = 1 - Math.exp(-dt / 90);

        const next = clampTransform(
          curr.scale + (tgt.scale - curr.scale) * alpha,
          curr.left + (tgt.left - curr.left) * alpha,
          curr.top + (tgt.top - curr.top) * alpha,
          latestAspectRef.current,
          latestBottomInsetRef.current,
          latestLeftInsetRef.current,
        );

        if (
          Math.abs(tgt.scale - next.scale) < 0.001 &&
          Math.abs(tgt.left - next.left) < 0.05 &&
          Math.abs(tgt.top - next.top) < 0.05
        ) {
          animRef.current = { kind: "none" };
          commitView(tgt);
          return;
        }

        applyView(next);
        rafRef.current = requestAnimationFrame(stepAnim);
        return;
      }

      if (anim.kind === "inertia") {
        const dt = Math.min(48, Math.max(1, now - anim.lastTime));
        anim.lastTime = now;
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) {
          animRef.current = { kind: "none" };
          commitView(latestViewRef.current);
          return;
        }

        const v = latestViewRef.current;
        const rawLeft = v.left + ((anim.vx * dt) / rect.width) * 100;
        const rawTop = v.top + ((anim.vy * dt) / rect.height) * 100;
        const clamped = clampTransform(
          v.scale,
          rawLeft,
          rawTop,
          latestAspectRef.current,
          latestBottomInsetRef.current,
          latestLeftInsetRef.current,
        );

        if (Math.abs(clamped.left - rawLeft) > 0.001) {
          anim.vx = 0;
        }
        if (Math.abs(clamped.top - rawTop) > 0.001) {
          anim.vy = 0;
        }

        applyView(clamped);

        const decay = Math.exp(-dt / 325);
        anim.vx *= decay;
        anim.vy *= decay;

        if (Math.hypot(anim.vx, anim.vy) < 0.02) {
          animRef.current = { kind: "none" };
          commitView(clamped);
          return;
        }

        rafRef.current = requestAnimationFrame(stepAnim);
      }
    };

    const ensureAnimLoop = () => {
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(stepAnim);
      }
    };

    const pushPanSample = (x: number, y: number, now: number) => {
      const samples = panSamplesRef.current;
      samples.push({ t: now, x, y });
      while (samples.length > 0 && now - samples[0].t > 100) {
        samples.shift();
      }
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
      hadPinchRef.current = true;
      tapCandidateRef.current = null;
      panSamplesRef.current = [];
      setGesturing(true);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.target instanceof Element && e.target.closest("[data-map-ui]")) return;
      if (e.button !== 0 && e.pointerType === "mouse") return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      if (animRef.current.kind !== "none") {
        // A touch that stops inertia or wheel zoom keeps the map where it is now.
        stopAnim();
        commitView(latestViewRef.current);
      }
      el.setPointerCapture(e.pointerId);
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointersRef.current.size === 1) {
        const now = performance.now();
        modeRef.current = "pan";
        hadPinchRef.current = false;
        prevPointerRef.current = { x: e.clientX, y: e.clientY };
        panSamplesRef.current = [{ t: now, x: e.clientX, y: e.clientY }];
        tapCandidateRef.current = {
          pointerId: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          startTime: now,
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
        applyView(next);
        return;
      }

      if (pointersRef.current.size === 1 && modeRef.current === "pan" && prevPointerRef.current) {
        const now = performance.now();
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
        pushPanSample(e.clientX, e.clientY, now);

        const v = latestViewRef.current;
        const next = clampTransform(
          v.scale,
          v.left + (dx / rect.width) * 100,
          v.top + (dy / rect.height) * 100,
          latestAspectRef.current,
          latestBottomInsetRef.current,
          latestLeftInsetRef.current,
        );
        applyView(next);
      }
    };

    const onPointerEnd = (e: PointerEvent) => {
      if (!pointersRef.current.has(e.pointerId)) return;
      const rect = el.getBoundingClientRect();
      const now = performance.now();

      const tap = tapCandidateRef.current;
      const wasMovedPan =
        modeRef.current === "pan" && Boolean(tap?.moved) && !hadPinchRef.current;

      if (
        e.type === "pointerup" &&
        modeRef.current === "pan" &&
        tap &&
        tap.pointerId === e.pointerId &&
        !tap.moved &&
        now - tap.startTime < 300 &&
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
        if (e.type === "pointerup" && wasMovedPan && !prefersReducedMotion()) {
          pushPanSample(e.clientX, e.clientY, now);
          const samples = panSamplesRef.current;
          if (samples.length >= 2) {
            const first = samples[0];
            const last = samples[samples.length - 1];
            const dtMs = last.t - first.t;
            if (dtMs > 0) {
              const vx = (last.x - first.x) / dtMs;
              const vy = (last.y - first.y) / dtMs;
              if (Math.hypot(vx, vy) > 0.25) {
                modeRef.current = "none";
                hadPinchRef.current = false;
                prevPointerRef.current = null;
                tapCandidateRef.current = null;
                pinchStartRef.current = null;
                panSamplesRef.current = [];
                animRef.current = { kind: "inertia", vx, vy, lastTime: now };
                setGesturing(true);
                ensureAnimLoop();
                return;
              }
            }
          }
        }

        const didMove =
          hadPinchRef.current || Boolean(tap?.moved) || animRef.current.kind !== "none";
        modeRef.current = "none";
        hadPinchRef.current = false;
        prevPointerRef.current = null;
        tapCandidateRef.current = null;
        pinchStartRef.current = null;
        panSamplesRef.current = [];

        if (didMove) {
          commitView(latestViewRef.current);
        } else {
          setGesturing(false);
        }
      } else if (pointersRef.current.size === 1) {
        const [remaining] = Array.from(pointersRef.current.values());
        modeRef.current = "pan";
        prevPointerRef.current = { x: remaining.x, y: remaining.y };
        tapCandidateRef.current = null;
        pinchStartRef.current = null;
        panSamplesRef.current = [];
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (e.target instanceof Element && e.target.closest("[data-map-ui]")) return;
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      if (animRef.current.kind === "inertia") {
        stopAnim();
      }

      const fx = (e.clientX - rect.left) / rect.width;
      const fy = (e.clientY - rect.top) / rect.height;
      const baseTarget =
        animRef.current.kind === "wheel" ? animRef.current.target : latestViewRef.current;
      const Av = latestAspectRef.current;
      const verticalRatio = Av / MAP_ASPECT;

      const mx = (fx * 100 - baseTarget.left) / baseTarget.scale;
      const my = (fy * 100 - baseTarget.top) / (baseTarget.scale * verticalRatio);

      const factor = e.ctrlKey
        ? Math.exp(-e.deltaY * 0.012)
        : Math.exp(-(e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY) * 0.0022);

      const target = zoomAtFraction(baseTarget, baseTarget.scale * factor, fx, fy, mx, my, Av);

      if (prefersReducedMotion()) {
        stopAnim();
        commitView(target);
        return;
      }

      animRef.current = { kind: "wheel", target, lastTime: performance.now() };
      setGesturing(true);
      ensureAnimLoop();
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
      stopAnim();
    };
  }, [applyView, stopAnim, viewportRef]);

  return {
    view,
    gesturing,
    adjusted: userView !== null,
    reset,
  };
}
