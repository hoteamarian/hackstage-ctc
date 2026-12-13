"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { MAP_ASPECT } from "@/data/map";
import { centerOnView, clampTransform, pinScaleFor, type ViewTransform } from "./fit-view";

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

  const [prevBase, setPrevBase] = useState(base);
  const [prevInset, setPrevInset] = useState({ bottom: bottomInsetPct, left: leftInsetPct });
  const centerTargetRef = useRef<{ x: number; y: number } | null>(null);

  // A card or panel that opens, closes or changes size keeps the fan's own view: the layout effect below fits it to
  // the new frame (centred again on the point "Centrează" chose, or only clamped).
  if (prevInset.bottom !== bottomInsetPct || prevInset.left !== leftInsetPct) {
    setPrevInset({ bottom: bottomInsetPct, left: leftInsetPct });
    setPrevBase(base);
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
  const layoutRef = useRef<ViewTransform>(view);
  const latestAspectRef = useRef(viewportAspect);
  const latestBottomInsetRef = useRef(bottomInsetPct);
  const latestLeftInsetRef = useRef(leftInsetPct);
  const latestOnTapRef = useRef(onTap);
  const latestBaseRef = useRef(base);
  const activeRef = useRef(false);
  const rectRef = useRef<DOMRect | null>(null);

  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const modeRef = useRef<"none" | "pan" | "pinch">("none");
  const hadPinchRef = useRef(false);
  const prevPointerRef = useRef<{ x: number; y: number } | null>(null);
  const tapCandidateRef = useRef<TapCandidate | null>(null);
  const pinchStartRef = useRef<PinchStart | null>(null);
  const panSamplesRef = useRef<PanSample[]>([]);

  const rafRef = useRef<number | null>(null);
  const animRef = useRef<AnimState>({ kind: "none" });

  const writeLayout = useCallback(
    (v: ViewTransform) => {
      layoutRef.current = v;
      latestViewRef.current = v;
      const layer = layerRef.current;
      if (layer) {
        layer.style.width = `${v.scale * 100}%`;
        layer.style.left = `${v.left}%`;
        layer.style.top = `${v.top}%`;
        const vw = rectRef.current?.width || viewportRef.current?.clientWidth || 0;
        if (vw > 0) {
          layer.style.setProperty("--pin-scale", String(pinScaleFor(v.scale, vw)));
        }
        layer.style.transform = "";
      }
    },
    [layerRef, viewportRef],
  );

  const applyFrame = useCallback(
    (v: ViewTransform) => {
      const layer = layerRef.current;
      if (layer) {
        layer.style.transition = "none";
        const L = layoutRef.current;
        const rect = rectRef.current;
        if (Math.abs(v.scale - L.scale) < 1e-6 && rect && rect.width > 0 && rect.height > 0) {
          const dx = ((v.left - L.left) / 100) * rect.width;
          const dy = ((v.top - L.top) / 100) * rect.height;
          layer.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
        } else {
          writeLayout(v);
        }
      }
      latestViewRef.current = v;
    },
    [layerRef, writeLayout],
  );

  const settle = useCallback(() => {
    const layer = layerRef.current;
    if (!layer) return;
    if (layer.style.transform || layer.style.transition) {
      layer.style.transition = "none";
      writeLayout(latestViewRef.current);
      void layer.offsetWidth;
      layer.style.transition = "";
    }
  }, [layerRef, writeLayout]);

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
    if (!activeRef.current) {
      latestViewRef.current = view;
      layoutRef.current = view;
    }
  });

  const appliedInsetRef = useRef({ bottom: bottomInsetPct, left: leftInsetPct });
  useLayoutEffect(() => {
    const applied = appliedInsetRef.current;
    if (applied.bottom === bottomInsetPct && applied.left === leftInsetPct) return;
    appliedInsetRef.current = { bottom: bottomInsetPct, left: leftInsetPct };
    if (activeRef.current) return;
    const tgt = centerTargetRef.current;
    setUserView((prev) => {
      if (!prev) return null;
      return tgt
        ? centerOnView(tgt.x, tgt.y, prev.scale, viewportAspect, bottomInsetPct, leftInsetPct)
        : clampTransform(prev.scale, prev.left, prev.top, viewportAspect, bottomInsetPct, leftInsetPct);
    });
  }, [bottomInsetPct, leftInsetPct, viewportAspect]);

  useLayoutEffect(() => {
    if (!activeRef.current) return;
    const layer = layerRef.current;
    if (!layer) return;
    const L = layoutRef.current;
    if (
      Math.abs(parseFloat(layer.style.left) - L.left) > 0.01 ||
      Math.abs(parseFloat(layer.style.top) - L.top) > 0.01 ||
      Math.abs(parseFloat(layer.style.width) - L.scale * 100) > 0.01
    ) {
      layer.style.transition = "none";
      writeLayout(latestViewRef.current);
    }
  });

  const reset = useCallback(() => {
    stopAnim();
    settle();
    activeRef.current = false;
    centerTargetRef.current = null;
    writeLayout(latestBaseRef.current);
    setUserView(null);
  }, [settle, stopAnim, writeLayout]);

  const centerOn = useCallback(
    (x: number, y: number, minScale = 1) => {
      stopAnim();
      settle();
      const s = Math.max(latestViewRef.current.scale, minScale);
      const v = centerOnView(
        x,
        y,
        s,
        latestAspectRef.current,
        latestBottomInsetRef.current,
        latestLeftInsetRef.current,
      );
      activeRef.current = false;
      centerTargetRef.current = { x, y };
      writeLayout(v);
      setUserView(v);
    },
    [settle, stopAnim, writeLayout],
  );

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const commitView = (v: ViewTransform) => {
      const layer = layerRef.current;
      if (layer) {
        layer.style.transition = "none";
        writeLayout(v);
        void layer.offsetWidth;
        layer.style.transition = "";
      } else {
        layoutRef.current = v;
        latestViewRef.current = v;
      }
      activeRef.current = false;
      setUserView(v);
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

        applyFrame(next);
        rafRef.current = requestAnimationFrame(stepAnim);
        return;
      }

      if (anim.kind === "inertia") {
        const dt = Math.min(48, Math.max(1, now - anim.lastTime));
        anim.lastTime = now;
        const rect = rectRef.current;
        if (!rect || !rect.width || !rect.height) {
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

        applyFrame(clamped);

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

    const startPinch = () => {
      const rect = rectRef.current;
      if (!rect || !rect.width || !rect.height) return;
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
      activeRef.current = true;
      centerTargetRef.current = null;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.target instanceof Element && e.target.closest("[data-map-ui]")) return;
      if (e.button !== 0 && e.pointerType === "mouse") return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      rectRef.current = rect;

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
        startPinch();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!pointersRef.current.has(e.pointerId)) return;
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

      const rect = rectRef.current;
      if (!rect || !rect.width || !rect.height) return;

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
        applyFrame(next);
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
          activeRef.current = true;
          centerTargetRef.current = null;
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
        applyFrame(next);
      }
    };

    const onPointerEnd = (e: PointerEvent) => {
      if (!pointersRef.current.has(e.pointerId)) return;
      const rect = rectRef.current;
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
        rect &&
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
                activeRef.current = true;
                centerTargetRef.current = null;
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
          activeRef.current = false;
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
      rectRef.current = rect;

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
        centerTargetRef.current = null;
        commitView(target);
        return;
      }

      animRef.current = { kind: "wheel", target, lastTime: performance.now() };
      activeRef.current = true;
      centerTargetRef.current = null;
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
  }, [applyFrame, layerRef, stopAnim, viewportRef, writeLayout]);

  return {
    view,
    adjusted: userView !== null,
    reset,
    centerOn,
  };
}
