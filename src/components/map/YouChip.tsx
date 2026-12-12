"use client";

import { useCallback, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const DRAG_THRESHOLD_PX = 4;
const GHOST_OFFSET_Y = 28;

interface DragSession {
  pointerId: number;
  startX: number;
  startY: number;
  dragging: boolean;
}

export function useYouDrag({
  onDrop,
  onTap,
}: {
  onDrop: (clientX: number, clientY: number) => void;
  onTap?: () => void;
}) {
  const dragRef = useRef<DragSession | null>(null);
  const handledPointerRef = useRef(false);
  const [ghost, setGhost] = useState<{ x: number; y: number } | null>(null);

  const onPointerDown = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      dragging: false,
    };
  }, []);

  const onPointerMove = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    if (!d.dragging) {
      if (Math.hypot(e.clientX - d.startX, e.clientY - d.startY) < DRAG_THRESHOLD_PX) {
        return;
      }
      d.dragging = true;
    }
    setGhost({ x: e.clientX, y: e.clientY - GHOST_OFFSET_Y });
  }, []);

  const onPointerEnd = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      const d = dragRef.current;
      if (!d || d.pointerId !== e.pointerId) return;
      dragRef.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      setGhost(null);

      if (e.type !== "pointerup") return;

      if (d.dragging) {
        onDrop(e.clientX, e.clientY - GHOST_OFFSET_Y);
      } else {
        handledPointerRef.current = true;
        onTap?.();
      }
    },
    [onDrop, onTap],
  );

  const onClick = useCallback(() => {
    if (handledPointerRef.current) {
      handledPointerRef.current = false;
      return;
    }
    onTap?.();
  }, [onTap]);

  return {
    ghost,
    pointerProps: {
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd,
      onClick,
    },
  };
}

export function YouGhost({ pos }: { pos: { x: number; y: number } | null }) {
  if (!pos) return null;
  return (
    <span
      aria-hidden
      style={{ left: pos.x, top: pos.y }}
      className="pointer-events-none fixed z-[60] flex size-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[3px] border-background bg-foreground ring-2 ring-primary"
    />
  );
}

export function YouChip({
  active = false,
  onTap,
  onDrop,
}: {
  active?: boolean;
  onTap: () => void;
  onDrop: (clientX: number, clientY: number) => void;
}) {
  const { ghost, pointerProps } = useYouDrag({ onDrop, onTap });

  return (
    <>
      <button
        type="button"
        data-map-ui
        aria-label="Mută poziția ta"
        aria-pressed={active}
        {...pointerProps}
        className={cn(
          buttonVariants({ variant: "secondary", size: "sm" }),
          "size-11 touch-none px-0 select-none md:h-9 md:w-auto md:px-3.5",
          active && "bg-muted ring-2 ring-foreground",
        )}
      >
        <span
          aria-hidden
          className="size-4 shrink-0 rounded-full border-[3px] border-background bg-foreground ring-1 ring-foreground/25"
        />
        <span className="hidden md:inline">Tu</span>
      </button>
      <YouGhost pos={ghost} />
    </>
  );
}
