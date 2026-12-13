"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { LocateFixed, Maximize2, Navigation, Route, X, ZoomIn, ZoomOut } from "lucide-react";
import { MAP_ASPECT, MAP_CROP, MAP_CROP_V1, MAP_HEIGHT_M, MAP_WIDTH_M } from "@/data/map";
import { Button } from "@/components/ui/button";
import { num } from "@/lib/format";
import { useMediaQuery } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";
import {
  coverView,
  fitInFrame,
  fullMapView,
  insetPct,
  pinScaleFor,
  type FitPoint,
  type ViewReserve,
  type ViewTransform,
} from "./fit-view";
import { HotColdMeter } from "./HotColdMeter";
import { MapBase } from "./MapBase";
import { useYouDrag, YouChip, YouGhost } from "./YouChip";
import { findPath, pathWalkMinutes } from "./pathfinding";
import { useMapGestures } from "./use-map-gestures";
import type { MapPoint } from "./use-simulated-walk";

export interface RouteTarget {
  key: string;
  name: string;
  x: number;
  y: number;
  detail?: string;
  marker: ReactNode;
}

interface RouteMapProps {
  from: { x: number; y: number };
  target: RouteTarget | null;
  viewportAspect?: number;
  fill?: boolean;
  initialView?: "route" | "map";
  collapsible?: boolean;
  bodyCollapsible?: boolean;
  collapsedLabel?: string;
  focus?: { key: string | number; x: number; y: number; radiusM?: number } | null;
  onViewScale?: (scale: number) => void;
  onPrimaryAction?: () => void;
  primaryActionLabel?: string;
  primaryActionActive?: boolean;
  primaryActionDisabled?: boolean;
  topLeftExtra?: ReactNode;
  /** A second row under the top left controls, where the first is full on a phone (the fan's "Aglomerație"). */
  topLeftBelow?: ReactNode;
  topRightExtra?: ReactNode;
  extraMarkers?: ReactNode;
  cardTop?: ReactNode;
  cardBody?: ReactNode;
  cardActions?: ReactNode;
  cardClassName?: string;
  /** Shows the card (default). Without it the map has the whole viewport. */
  cardOpen?: boolean;
  /** What the card shows (a friend, the missions, a place): a new one opens the card again, expanded. */
  cardKey?: string | null;
  /** A close button in the card's top row. */
  onCardClose?: () => void;
  cardCloseLabel?: string;
  /**
   * On a wide screen (md and up) the card becomes a panel on the left, under the controls at the top left: always
   * open, scrolling inside, and the map fits beside it. On a phone it stays a sheet at the bottom.
   */
  sidePanel?: boolean;
  arrivedLabel?: string;
  onArrive?: () => void;
  onMoveFrom?: (p: { x: number; y: number }) => void;
  onMapClick?: (p: { x: number; y: number }) => void;
  className?: string;
  /** Shows the map without its details (the fan's "Aglomerație"). */
  quietMap?: boolean;
}

const FULL_MAP_POINTS: FitPoint[] = [
  { x: 0, y: 0 },
  { x: 100, y: 100 },
];

const POINT_FOCUS_RADIUS_M = 50;
const SHEET_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const SHEET_OPEN_MS = 320;
const SHEET_CLOSE_MS = 240;
const SHEET_PULL_MAX = 96;

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const FESTIVAL_CENTER = {
  x: ((MAP_CROP_V1.x + MAP_CROP_V1.width / 2) / MAP_CROP.width) * 100,
  y: ((MAP_CROP_V1.y + MAP_CROP_V1.height / 2) / MAP_CROP.height) * 100,
};

const COLLAPSED_BADGES = [
  { label: "Rece", badgeClass: "bg-brand-blue text-black" },
  { label: "Călduț", badgeClass: "bg-brand-gold text-black" },
  { label: "Cald", badgeClass: "bg-primary text-primary-foreground" },
  { label: "Fierbinte", badgeClass: "bg-danger text-danger-foreground" },
] as const;

function hotColdBadgeFor(distanceM: number) {
  if (distanceM > 200) return COLLAPSED_BADGES[0];
  if (distanceM >= 50) return COLLAPSED_BADGES[1];
  if (distanceM >= 15) return COLLAPSED_BADGES[2];
  return COLLAPSED_BADGES[3];
}

function isPointVisible(
  p: { x: number; y: number },
  view: ViewTransform,
  Av: number,
  W: number,
  H: number,
  reserve: ViewReserve,
): boolean {
  const fx = (view.left + view.scale * p.x) / 100;
  const fy = (view.top + view.scale * (Av / MAP_ASPECT) * p.y) / 100;
  const minFx = W > 0 ? Math.min(0.95, 0.03 + reserve.left / W) : 0.03;
  const maxFy = H > 0 ? Math.max(0.05, (H - reserve.bottom) / H) : 0.97;
  const minFy = H > 0 ? Math.min(maxFy, 0.03 + reserve.top / H) : 0.03;
  return fx >= minFx && fx <= 0.97 && fy >= minFy && fy <= maxFy;
}

const NO_RESERVE: ViewReserve = { bottom: 0, left: 0, top: 0 };
/** Where the side panel starts before the controls above it are measured (two rows of 36 px buttons). */
const PANEL_TOP_FALLBACK = 104;

export function RouteMap({
  from,
  target,
  viewportAspect = 4 / 5,
  fill = false,
  initialView = "route",
  collapsible = false,
  bodyCollapsible = false,
  collapsedLabel = "Alege un prieten sau un loc",
  focus = null,
  onViewScale,
  onPrimaryAction,
  primaryActionLabel,
  primaryActionActive = false,
  primaryActionDisabled = false,
  topLeftExtra,
  topLeftBelow,
  topRightExtra,
  extraMarkers,
  cardTop,
  cardBody,
  cardActions,
  cardClassName,
  cardOpen = true,
  cardKey = null,
  onCardClose,
  cardCloseLabel = "Închide panoul",
  sidePanel = false,
  arrivedLabel = "Ai ajuns",
  onArrive,
  onMoveFrom,
  onMapClick,
  className,
  quietMap = false,
}: RouteMapProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const wide = useMediaQuery("(min-width: 768px)");
  const asPanel = sidePanel && wide;
  const [pickingYou, setPickingYou] = useState(false);
  const isPickingYou = pickingYou && Boolean(onMoveFrom);

  const path = useMemo(
    () => (target ? findPath(from, { x: target.x, y: target.y }) : null),
    [from, target],
  );

  const coverMode = fill && initialView === "map";
  const [viewMode, setViewMode] = useState<"route" | "map">(initialView);
  const [overview, setOverview] = useState(false);
  // A card asked for by name (a panel the fan opened, or a link to it) opens expanded.
  const [expanded, setExpanded] = useState(!collapsible || (cardOpen && cardKey !== null));
  const isExpanded = asPanel || !collapsible || expanded || (!bodyCollapsible && Boolean(cardBody));
  const [prevCardKey, setPrevCardKey] = useState<string | null>(cardOpen ? cardKey : null);
  const openKey = cardOpen ? cardKey : null;
  if (openKey !== prevCardKey) {
    setPrevCardKey(openKey);
    if (openKey !== null) {
      setExpanded(true);
    }
  }
  const [prevTargetKey, setPrevTargetKey] = useState<string | null>(target?.key ?? null);
  const focusKey = focus?.key ?? null;
  const [prevFocusKey, setPrevFocusKey] = useState<string | number | null>(focusKey);
  const [focusPoint, setFocusPoint] = useState<{ x: number; y: number; radiusM: number } | null>(
    () =>
      focus
        ? { x: focus.x, y: focus.y, radiusM: focus.radiusM ?? POINT_FOCUS_RADIUS_M }
        : null,
  );
  const [zoomAnchor, setZoomAnchor] = useState<{
    key: string;
    points: MapPoint[];
  } | null>(() => (target && path ? { key: target.key, points: path.points } : null));

  const [viewportSize, setViewportSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });
  const [reserve, setReserve] = useState<ViewReserve>(() =>
    cardOpen ? { bottom: collapsible ? 88 : 132, left: 0, top: 0 } : NO_RESERVE,
  );
  const [panelTop, setPanelTop] = useState(PANEL_TOP_FALLBACK);

  if (focusKey !== prevFocusKey) {
    setPrevFocusKey(focusKey);
    if (focus && focusKey !== null) {
      setFocusPoint({
        x: focus.x,
        y: focus.y,
        radiusM: focus.radiusM ?? POINT_FOCUS_RADIUS_M,
      });
      setOverview(false);
    } else {
      setFocusPoint(null);
    }
  }

  if ((target?.key ?? null) !== prevTargetKey) {
    setPrevTargetKey(target?.key ?? null);
    if (target?.key && bodyCollapsible) {
      setExpanded(true);
    }
    if (!target?.key && !focus) {
      setFocusPoint(null);
    }
  }

  if (target && path && zoomAnchor?.key !== target.key) {
    setZoomAnchor({ key: target.key, points: path.points });
    if (initialView === "route") {
      setViewMode("route");
    }
  } else if (!target && zoomAnchor !== null) {
    setZoomAnchor(null);
    if (initialView === "route") {
      setViewMode("route");
    }
  }

  const hasTarget = target !== null;
  useEffect(() => {
    const vp = viewportRef.current;
    const card = cardRef.current;
    if (!vp) return;

    const measure = () => {
      const vpRect = vp.getBoundingClientRect();
      const w = Math.round(vpRect.width);
      const h = Math.round(vpRect.height);
      if (w > 0 && h > 0) {
        setViewportSize((prev) =>
          prev.width === w && prev.height === h ? prev : { width: w, height: h },
        );
      }
      const controls = controlsRef.current;
      let top = 0;
      if (controls) {
        const controlsBottom = Math.round(controls.getBoundingClientRect().bottom - vpRect.top);
        if (controlsBottom > 0) {
          top = controlsBottom + 8;
          setPanelTop((prev) => (prev === controlsBottom + 12 ? prev : controlsBottom + 12));
        }
      }
      if (w <= 0 || h <= 0) return;
      let next: ViewReserve = { bottom: 0, left: 0, top };
      if (card) {
        const cardRect = card.getBoundingClientRect();
        if (cardRect.width > 0 && cardRect.height > 0) {
          const bottom = Math.max(0, Math.round(vpRect.bottom - cardRect.top + 12));
          const left = Math.max(0, Math.round(cardRect.right - vpRect.left + 12));
          // Keep free the side that costs the map less: above a sheet at the bottom, beside a panel on the left.
          next = left / w < bottom / h ? { bottom: 0, left, top } : { bottom, left: 0, top };
        }
      }
      setReserve((prev) =>
        prev.bottom === next.bottom && prev.left === next.left && prev.top === next.top ? prev : next,
      );
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(vp);
    if (card) ro.observe(card);
    if (controlsRef.current) ro.observe(controlsRef.current);
    return () => ro.disconnect();
  }, [fill, hasTarget, cardOpen, asPanel]);

  const effectiveAspect =
    fill && viewportSize.width > 0 && viewportSize.height > 0
      ? viewportSize.width / viewportSize.height
      : viewportAspect;

  const viewportHeightPx =
    viewportSize.height > 0
      ? viewportSize.height
      : viewportSize.width > 0
        ? viewportSize.width / effectiveAspect
        : 600;
  const viewportWidthPx = viewportSize.width > 0 ? viewportSize.width : viewportHeightPx * effectiveAspect;

  const targetKey = target?.key ?? null;
  const dist = path ? path.lengthM : Infinity;
  const arrived = target !== null && dist < 15;

  const arrivedForRef = useRef<string | null>(null);
  const onArriveRef = useRef(onArrive);
  const onMoveFromRef = useRef(onMoveFrom);
  const onMapClickRef = useRef(onMapClick);
  const isPickingYouRef = useRef(isPickingYou);

  useEffect(() => {
    onArriveRef.current = onArrive;
    onMoveFromRef.current = onMoveFrom;
    onMapClickRef.current = onMapClick;
    isPickingYouRef.current = isPickingYou;
  }, [isPickingYou, onArrive, onMapClick, onMoveFrom]);

  useEffect(() => {
    if (!isPickingYou) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPickingYou(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isPickingYou]);

  useEffect(() => {
    if (!targetKey) {
      arrivedForRef.current = null;
      return;
    }
    if (arrivedForRef.current !== null && arrivedForRef.current !== targetKey) {
      arrivedForRef.current = null;
    }
    if (dist > 30 && arrivedForRef.current === targetKey) {
      arrivedForRef.current = null;
      return;
    }
    if (arrived && arrivedForRef.current !== targetKey) {
      arrivedForRef.current = targetKey;
      onArriveRef.current?.();
    }
  }, [arrived, dist, targetKey]);

  const bottomInsetPct = insetPct(reserve.bottom, viewportHeightPx);
  const leftInsetPct = insetPct(reserve.left, viewportWidthPx);

  const focusView = useMemo(() => {
    if (!focusPoint) return null;
    const dx = (focusPoint.radiusM / MAP_WIDTH_M) * 100;
    const dy = (focusPoint.radiusM / MAP_HEIGHT_M) * 100;
    return fitInFrame(
      [
        { x: focusPoint.x - dx, y: focusPoint.y - dy },
        { x: focusPoint.x + dx, y: focusPoint.y + dy },
      ],
      effectiveAspect,
      viewportWidthPx,
      viewportHeightPx,
      reserve,
      { padding: 0.05, maxScale: 6 },
    );
  }, [effectiveAspect, focusPoint, reserve, viewportHeightPx, viewportWidthPx]);

  const baseView = useMemo(() => {
    if (focusView) {
      return focusView;
    }
    if (viewMode === "map" || !zoomAnchor) {
      if (initialView === "map") {
        if (coverMode && !overview) {
          return coverView(
            effectiveAspect,
            FESTIVAL_CENTER.x,
            FESTIVAL_CENTER.y,
            bottomInsetPct,
            leftInsetPct,
          );
        }
        return fitInFrame(
          FULL_MAP_POINTS,
          effectiveAspect,
          viewportWidthPx,
          viewportHeightPx,
          reserve,
          { padding: 0 },
        );
      }
      return fullMapView(effectiveAspect, bottomInsetPct, leftInsetPct);
    }

    return fitInFrame(
      zoomAnchor.points,
      effectiveAspect,
      viewportWidthPx,
      viewportHeightPx,
      reserve,
    );
  }, [
    bottomInsetPct,
    coverMode,
    effectiveAspect,
    focusView,
    initialView,
    leftInsetPct,
    overview,
    reserve,
    viewMode,
    viewportHeightPx,
    viewportWidthPx,
    zoomAnchor,
  ]);

  const viewRef = useRef(baseView);
  const onViewScaleRef = useRef(onViewScale);
  const dragRef = useRef<{
    pointerId: number;
    startY: number;
    startTime: number;
    startExpanded: boolean;
  } | null>(null);
  const handledPointerTapRef = useRef(false);
  const snapTimerRef = useRef<number | null>(null);
  const closeRafRef = useRef<number | null>(null);
  const fromTopRef = useRef<number | null>(null);
  const collapsedHeightRef = useRef<number | null>(null);

  const clearSnapTimers = useCallback(() => {
    if (snapTimerRef.current !== null) {
      window.clearTimeout(snapTimerRef.current);
      snapTimerRef.current = null;
    }
    if (closeRafRef.current !== null) {
      window.cancelAnimationFrame(closeRafRef.current);
      closeRafRef.current = null;
    }
  }, []);

  useEffect(() => {
    onViewScaleRef.current = onViewScale;
  }, [onViewScale]);

  useEffect(() => clearSnapTimers, [clearSnapTimers]);

  const openSmoothly = useCallback(() => {
    fromTopRef.current = cardRef.current?.getBoundingClientRect().top ?? null;
    setExpanded(true);
  }, []);

  const collapseSmoothly = useCallback(() => {
    const card = cardRef.current;
    if (!card || prefersReducedMotion()) {
      if (card) {
        card.style.transition = "";
        card.style.transform = "";
      }
      setExpanded(false);
      return;
    }
    clearSnapTimers();
    const peek = collapsedHeightRef.current ?? 76;
    card.style.transition = `transform ${SHEET_CLOSE_MS}ms ${SHEET_EASE}`;
    card.style.transform = `translateY(${Math.max(0, card.offsetHeight - peek)}px)`;
    snapTimerRef.current = window.setTimeout(() => {
      snapTimerRef.current = null;
      if (cardRef.current) {
        cardRef.current.style.transition = "none";
        cardRef.current.style.transform = "";
      }
      setExpanded(false);
      closeRafRef.current = window.requestAnimationFrame(() => {
        closeRafRef.current = null;
        if (cardRef.current) {
          cardRef.current.style.transition = "";
        }
      });
    }, SHEET_CLOSE_MS);
  }, [clearSnapTimers]);

  useLayoutEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    if (!isExpanded) {
      collapsedHeightRef.current = card.offsetHeight;
      fromTopRef.current = null;
      return;
    }

    const fromTop = fromTopRef.current;
    fromTopRef.current = null;
    if (fromTop === null) return;

    if (prefersReducedMotion()) {
      card.style.transition = "";
      card.style.transform = "";
      return;
    }

    card.style.transition = "none";
    card.style.transform = "";
    const newTop = card.getBoundingClientRect().top;
    const delta = fromTop - newTop;
    if (delta <= 1) {
      card.style.transition = "";
      return;
    }

    card.style.transform = `translateY(${delta}px)`;
    void card.offsetHeight;
    card.style.transition = `transform ${SHEET_OPEN_MS}ms ${SHEET_EASE}`;
    card.style.transform = "translateY(0px)";
    clearSnapTimers();
    snapTimerRef.current = window.setTimeout(() => {
      snapTimerRef.current = null;
      if (cardRef.current) {
        cardRef.current.style.transition = "";
        cardRef.current.style.transform = "";
      }
    }, SHEET_OPEN_MS + 20);
  }, [clearSnapTimers, isExpanded]);

  const handleDragPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (asPanel || !collapsible || (!bodyCollapsible && Boolean(cardBody))) return;
      if (e.button !== 0 && e.pointerType === "mouse") return;
      clearSnapTimers();
      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = {
        pointerId: e.pointerId,
        startY: e.clientY,
        startTime: performance.now(),
        startExpanded: isExpanded,
      };
      if (cardRef.current) {
        cardRef.current.style.transition = "none";
      }
    },
    [asPanel, bodyCollapsible, cardBody, clearSnapTimers, collapsible, isExpanded],
  );

  const handleDragPointerMove = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const card = cardRef.current;
    if (!card) return;

    const rawDy = e.clientY - d.startY;
    const dy = d.startExpanded
      ? Math.min(Math.max(0, card.offsetHeight - 56), Math.max(0, rawDy))
      : rawDy >= 0
        ? 0
        : -(Math.min(-rawDy, SHEET_PULL_MAX) + Math.max(0, -rawDy - SHEET_PULL_MAX) * 0.25);
    card.style.transform = `translateY(${dy}px)`;
  }, []);

  const handleDragPointerEnd = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      const d = dragRef.current;
      if (!d || d.pointerId !== e.pointerId) return;
      dragRef.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }

      const rawDy = e.clientY - d.startY;
      const dt = Math.max(1, performance.now() - d.startTime);
      const vy = rawDy / dt;

      if (e.type === "pointerup") {
        handledPointerTapRef.current = true;
        if (Math.abs(rawDy) < 6) {
          if (d.startExpanded) {
            collapseSmoothly();
          } else {
            openSmoothly();
          }
          return;
        }
        if (d.startExpanded && (rawDy > 60 || vy > 0.5)) {
          collapseSmoothly();
          return;
        }
        if (!d.startExpanded && (rawDy < -24 || -vy > 0.5)) {
          openSmoothly();
          return;
        }
      }

      const card = cardRef.current;
      if (card) {
        const reduced = prefersReducedMotion();
        card.style.transition = reduced ? "" : "transform 200ms ease-out";
        card.style.transform = reduced ? "" : "translateY(0px)";
        if (!reduced) {
          clearSnapTimers();
          snapTimerRef.current = window.setTimeout(() => {
            snapTimerRef.current = null;
            if (cardRef.current) {
              cardRef.current.style.transition = "";
              cardRef.current.style.transform = "";
            }
          }, 210);
        }
      }
    },
    [clearSnapTimers, collapseSmoothly, openSmoothly],
  );

  const handleDragClick = useCallback(() => {
    if (handledPointerTapRef.current) {
      handledPointerTapRef.current = false;
      return;
    }
    if (isExpanded) {
      collapseSmoothly();
    } else {
      openSmoothly();
    }
  }, [collapseSmoothly, isExpanded, openSmoothly]);

  const clientFracToMap = useCallback(
    (fx: number, fy: number) => {
      const v = viewRef.current;
      const verticalRatio = effectiveAspect / MAP_ASPECT;
      const mx = Math.min(100, Math.max(0, (fx * 100 - v.left) / v.scale));
      const my = Math.min(100, Math.max(0, (fy * 100 - v.top) / (v.scale * verticalRatio)));
      return { x: mx, y: my };
    },
    [effectiveAspect],
  );

  const handleYouDrop = useCallback(
    (ghostX: number, ghostY: number) => {
      const vp = viewportRef.current;
      const cb = onMoveFromRef.current;
      if (!vp || !cb) return;
      const rect = vp.getBoundingClientRect();
      if (
        rect.width <= 0 ||
        rect.height <= 0 ||
        ghostX < rect.left ||
        ghostX > rect.right ||
        ghostY < rect.top ||
        ghostY > rect.bottom
      ) {
        return;
      }
      const fx = (ghostX - rect.left) / rect.width;
      const fy = (ghostY - rect.top) / rect.height;
      setPickingYou(false);
      cb(clientFracToMap(fx, fy));
    },
    [clientFracToMap],
  );

  const markerDrag = useYouDrag({ onDrop: handleYouDrop });

  const handleTap = useCallback(
    (fx: number, fy: number) => {
      if (isPickingYouRef.current && onMoveFromRef.current) {
        setPickingYou(false);
        onMoveFromRef.current(clientFracToMap(fx, fy));
        return;
      }
      const cb = onMapClickRef.current;
      if (!cb) return;
      cb(clientFracToMap(fx, fy));
    },
    [clientFracToMap],
  );

  const { view, adjusted, reset, centerOn } = useMapGestures({
    viewportRef,
    layerRef,
    base: baseView,
    viewportAspect: effectiveAspect,
    bottomInsetPct,
    leftInsetPct,
    onTap: handleTap,
  });

  const handledFocusKeyRef = useRef<string | number | null>(null);
  useLayoutEffect(() => {
    if (focusKey === null) {
      handledFocusKeyRef.current = null;
      return;
    }
    if (handledFocusKeyRef.current === focusKey) return;
    handledFocusKeyRef.current = focusKey;
    if (focus && focus.radiusM === undefined && focusView) {
      centerOn(focus.x, focus.y, focusView.scale);
    } else {
      reset();
    }
  }, [centerOn, focus, focusKey, focusView, reset]);

  useEffect(() => {
    viewRef.current = view;
  }, [view]);

  const roundedScale = Math.round(view.scale * 10) / 10;
  useEffect(() => {
    onViewScaleRef.current?.(roundedScale);
  }, [roundedScale]);

  const outOfView =
    target !== null &&
    (!isPointVisible(from, view, effectiveAspect, viewportWidthPx, viewportHeightPx, reserve) ||
      !isPointVisible(target, view, effectiveAspect, viewportWidthPx, viewportHeightPx, reserve));

  const showCenter = adjusted || focusPoint !== null || (viewMode === "route" && outOfView);

  const roundedDist = path ? Math.round(dist / 10) * 10 : 0;
  const minutes = path ? pathWalkMinutes(dist) : 0;
  const collapsedBadge = hotColdBadgeFor(dist);

  const showingOverview = overview && focusPoint === null && !adjusted;
  const showHandle = collapsible && (bodyCollapsible || !cardBody) && !asPanel;
  // A place has no row of its own at the top: its name goes there, beside the close button.
  const titleInHeader = !cardTop && !cardBody && target !== null;
  const headerContent =
    cardTop ?? (titleInHeader && target ? <p className="truncate text-h3">{target.name}</p> : null);
  const targetToggleLabel = coverMode
    ? viewMode === "map"
      ? "Vezi drumul"
      : "Vezi toată harta"
    : viewMode === "map"
      ? "Drumul"
      : "Toată harta";

  return (
    <div
      ref={viewportRef}
      className={cn(
        "relative w-full touch-none overflow-hidden bg-surface select-none",
        fill ? "h-full" : "rounded-xl border border-card-border",
        "cursor-grab active:cursor-grabbing",
        className,
      )}
      style={fill ? undefined : { aspectRatio: viewportAspect }}
    >
      <div
        ref={layerRef}
        className="absolute will-change-transform transition-[left,top,width] duration-500 ease-out-quart"
        style={
          {
            width: `${view.scale * 100}%`,
            left: `${view.left}%`,
            top: `${view.top}%`,
            "--pin-scale": pinScaleFor(view.scale, viewportSize.width),
          } as CSSProperties
        }
      >
        <MapBase className="rounded-none" quiet={quietMap}>
          {path && path.points.length >= 2 && (
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden
              className="pointer-events-none absolute inset-0 z-[5] size-full"
            >
              <polyline
                points={path.points.map((p) => `${p.x},${p.y}`).join(" ")}
                fill="none"
                stroke="var(--primary)"
                strokeWidth={3}
                strokeDasharray="6 6"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          )}

          {extraMarkers}

          {target?.marker}

          <span
            role="img"
            aria-label="Tu ești aici"
            data-map-ui={onMoveFrom ? "" : undefined}
            {...(onMoveFrom ? markerDrag.pointerProps : {})}
            style={{ left: `${from.x}%`, top: `${from.y}%` }}
            className={cn(
              "absolute z-30 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center",
              onMoveFrom
                ? "pointer-events-auto size-11 touch-none cursor-grab active:cursor-grabbing"
                : "pointer-events-none size-4",
            )}
          >
            <span className="pointer-events-none relative flex size-4 items-center justify-center">
              <span className="absolute -inset-1.5 animate-ping rounded-full bg-foreground/30 motion-reduce:animate-none" />
              <span className="relative size-4 rounded-full border-[3px] border-background bg-foreground" />
            </span>
          </span>
        </MapBase>
      </div>

      <YouGhost pos={markerDrag.ghost} />

      {(topLeftExtra || onMoveFrom || topLeftBelow) && (
        <div
          ref={controlsRef}
          data-map-ui
          className="absolute top-3 left-3 z-40 flex max-w-[calc(100%_-_1.5rem)] flex-col items-start gap-2"
        >
          <div className="flex items-center gap-2">
            {topLeftExtra}
            {onMoveFrom && (
              <YouChip
                active={isPickingYou}
                onTap={() => setPickingYou((prev) => !prev)}
                onDrop={handleYouDrop}
              />
            )}
          </div>
          {topLeftBelow}
        </div>
      )}

      {isPickingYou && (
        <div
          data-map-ui
          className="absolute inset-x-3 top-3 z-50 flex items-center justify-between gap-3 rounded-xl bg-foreground p-3 text-background"
        >
          <span className="text-sm font-semibold">Atinge harta unde ești</span>
          <Button type="button" variant="secondary" size="sm" onClick={() => setPickingYou(false)}>
            Anulează
          </Button>
        </div>
      )}

      <div data-map-ui className="absolute top-3 right-3 z-40 flex items-center gap-2">
        {topRightExtra}
        {coverMode && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            aria-label="Centrează"
            onClick={(e) => {
              e.stopPropagation();
              centerOn(from.x, from.y, Math.max(1, MAP_ASPECT / effectiveAspect));
            }}
            className="size-11 px-0 md:h-9 md:w-auto md:px-4"
          >
            <LocateFixed className="size-4" aria-hidden />
            <span className="hidden md:inline">Centrează</span>
          </Button>
        )}
        {(!coverMode || viewMode === "route") && showCenter && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            aria-label={coverMode ? "Centrează drumul" : "Centrează"}
            onClick={(e) => {
              e.stopPropagation();
              setFocusPoint(null);
              if (viewMode === "route" && target && path) {
                setZoomAnchor({ key: target.key, points: path.points });
              }
              reset();
            }}
            className="size-11 px-0 md:h-9 md:w-auto md:px-4"
          >
            <LocateFixed className="size-4" aria-hidden />
            <span className="hidden md:inline">{coverMode ? "Centrează drumul" : "Centrează"}</span>
          </Button>
        )}
        {coverMode && viewMode === "map" && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            aria-label={showingOverview ? "Mărește harta" : "Vezi toată harta"}
            onClick={(e) => {
              e.stopPropagation();
              setFocusPoint(null);
              setOverview(!showingOverview);
              reset();
            }}
            className="size-11 px-0 md:h-9 md:w-auto md:px-4"
          >
            {showingOverview ? (
              <ZoomIn className="size-4" aria-hidden />
            ) : (
              <ZoomOut className="size-4" aria-hidden />
            )}
            <span className="hidden md:inline">
              {showingOverview ? "Mărește harta" : "Vezi toată harta"}
            </span>
          </Button>
        )}
        {target && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            aria-label={targetToggleLabel}
            onClick={(e) => {
              e.stopPropagation();
              setFocusPoint(null);
              reset();
              if (viewMode === "map") {
                if (target && path) {
                  setZoomAnchor({ key: target.key, points: path.points });
                }
                setViewMode("route");
              } else {
                setOverview(true);
                setViewMode("map");
              }
            }}
            className="size-11 px-0 md:h-9 md:w-auto md:px-4"
          >
            {viewMode === "map" ? (
              <Route className="size-4" aria-hidden />
            ) : (
              <Maximize2 className="size-4" aria-hidden />
            )}
            <span className="hidden md:inline">{targetToggleLabel}</span>
          </Button>
        )}
      </div>

      {cardOpen && (
      <div
        ref={cardRef}
        data-map-ui
        className={cn(
          "absolute inset-x-3 bottom-3 z-40 flex flex-col gap-2 rounded-xl border border-card-border bg-card/95 p-4 backdrop-blur-md md:bottom-6",
          collapsible && !isExpanded && "pt-1 pb-3",
          showHandle && isExpanded && "pt-1",
          // Never over the controls at the top left, and on a phone at most 60% of the map, so some of it shows
          // above: past that the sheet scrolls inside. The side panel: the CSS takes it there at md, before the
          // script knows the width, so it never jumps.
          sidePanel &&
            "max-h-[min(calc(100%_-_var(--panel-top)_-_0.75rem),60%)] overflow-y-auto overscroll-contain md:inset-x-auto md:max-h-[calc(100%_-_var(--panel-top)_-_0.75rem)] md:bottom-auto md:left-3 md:top-[var(--panel-top)] md:w-[380px] md:pt-3",
          cardClassName,
        )}
        style={sidePanel ? ({ "--panel-top": `${panelTop}px` } as CSSProperties) : undefined}
      >
        {showHandle && (
          <button
            type="button"
            aria-expanded={isExpanded}
            aria-label={isExpanded ? "Restrânge panoul" : "Extinde panoul"}
            onPointerDown={handleDragPointerDown}
            onPointerMove={handleDragPointerMove}
            onPointerUp={handleDragPointerEnd}
            onPointerCancel={handleDragPointerEnd}
            onClick={handleDragClick}
            className={cn(
              "flex h-7 w-full shrink-0 touch-none items-center justify-center outline-none ui-focus:ring-2 ui-focus:ring-ring",
              sidePanel && "md:hidden",
            )}
          >
            <span className="h-1 w-10 rounded-full bg-separator" aria-hidden />
          </button>
        )}
        {!isExpanded ? (
          target ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onPointerDown={handleDragPointerDown}
                onPointerMove={handleDragPointerMove}
                onPointerUp={handleDragPointerEnd}
                onPointerCancel={handleDragPointerEnd}
                onClick={handleDragClick}
                className="flex min-w-0 flex-1 touch-none items-center gap-2 text-left outline-none ui-focus:ring-2 ui-focus:ring-ring"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{target.name}</p>
                  <p className="text-small tabular-nums text-muted-foreground">
                    {arrived ? arrivedLabel : `${num(roundedDist)} m (${minutes} min)`}
                  </p>
                </div>
                <span
                  className={cn(
                    "inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-semibold",
                    collapsedBadge.badgeClass,
                  )}
                >
                  {collapsedBadge.label}
                </span>
              </button>
              {onPrimaryAction && (
                <Button
                  type="button"
                  variant={primaryActionActive ? "secondary" : "default"}
                  size="icon"
                  aria-label={primaryActionLabel ?? "Mergi spre destinație"}
                  disabled={primaryActionDisabled}
                  onClick={onPrimaryAction}
                  className="size-11 shrink-0 rounded-full"
                >
                  <Navigation className="size-4" aria-hidden />
                </Button>
              )}
            </div>
          ) : (
            <button
              type="button"
              onPointerDown={handleDragPointerDown}
              onPointerMove={handleDragPointerMove}
              onPointerUp={handleDragPointerEnd}
              onPointerCancel={handleDragPointerEnd}
              onClick={handleDragClick}
              className="flex min-h-11 touch-none items-center text-left text-small text-muted-foreground outline-none ui-focus:ring-2 ui-focus:ring-ring"
            >
              {collapsedLabel}
            </button>
          )
        ) : (
          <>
            {(headerContent || onCardClose) && (
              <div className="flex min-w-0 shrink-0 items-center gap-2">
                <div className="min-w-0 flex-1">{headerContent}</div>
                {onCardClose && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={cardCloseLabel}
                    onClick={onCardClose}
                    className="-mr-2 size-11 shrink-0 rounded-full"
                  >
                    <X className="size-4" aria-hidden />
                  </Button>
                )}
              </div>
            )}
            {cardBody ? (
              cardBody
            ) : target ? (
              <>
                <div className={cn(titleInHeader && "-mt-2")}>
                  {!titleInHeader && <p className="text-h3">{target.name}</p>}
                  {target.detail && (
                    <p className="text-small text-muted-foreground">{target.detail}</p>
                  )}
                  <p className="text-small tabular-nums text-muted-foreground">
                    {arrived ? arrivedLabel : `${num(roundedDist)} m (${minutes} min pe jos)`}
                  </p>
                </div>
                <HotColdMeter distanceM={dist} />
                {cardActions}
              </>
            ) : (
              <p className="text-small text-muted-foreground">Alege un prieten sau un loc</p>
            )}
          </>
        )}
      </div>
      )}
    </div>
  );
}
