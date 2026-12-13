"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type DragEvent, type MouseEvent, type PointerEvent } from "react";
import { Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { clampPct } from "@/data/map";
import { MAP_CATALOG } from "@/data/map-catalog";
import { Button } from "@/components/ui/button";
import { copyText } from "@/lib/copy";
import { MapBase } from "../MapBase";
import { PinMarker } from "../PinMarker";
import { PinList } from "./PinList";
import { useEditorPins } from "./use-editor-pins";

interface DragState {
  id: string;
  offsetPctX: number;
  offsetPctY: number;
  startClientX: number;
  startClientY: number;
  moved: boolean;
}

/** The editor's zoom: from the whole map (1) to six times larger. */
const ZOOM_MIN = 1;
const ZOOM_MAX = 6;
const ZOOM_STEP = 1.5;

function clampZoom(z: number): number {
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z));
}

function fmtCoord(n: number): string {
  return n.toFixed(1).replace(".", ",");
}

export function PinEditor() {
  const { pins, place, remove, resetToFile, exportFile } = useEditorPins();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragPreview, setDragPreview] = useState<{ id: string; x: number; y: number } | null>(null);

  const overlayRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const suppressClickRef = useRef(false);

  // Zoom: the map grows inside a scrolling box; the point under the cursor (or the box's center) stays in place.
  const [zoom, setZoom] = useState(1);
  const zoomRef = useRef(1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<{ fx: number; fy: number; px: number; py: number } | null>(null);

  const zoomTo = useCallback((next: number, clientX?: number, clientY?: number) => {
    const z = clampZoom(next);
    if (z === zoomRef.current) return;
    const box = scrollRef.current;
    if (box) {
      const r = box.getBoundingClientRect();
      const px = clientX === undefined ? box.clientWidth / 2 : clientX - r.left;
      const py = clientY === undefined ? box.clientHeight / 2 : clientY - r.top;
      anchorRef.current = { fx: (box.scrollLeft + px) / box.scrollWidth, fy: (box.scrollTop + py) / box.scrollHeight, px, py };
    }
    zoomRef.current = z;
    setZoom(z);
  }, []);

  useLayoutEffect(() => {
    const box = scrollRef.current;
    const a = anchorRef.current;
    anchorRef.current = null;
    if (!box || !a) return;
    box.scrollLeft = a.fx * box.scrollWidth - a.px;
    box.scrollTop = a.fy * box.scrollHeight - a.py;
  }, [zoom]);

  // Ctrl (or Cmd) + wheel, and a trackpad pinch, zoom around the cursor; a plain wheel scrolls the map.
  useEffect(() => {
    const box = scrollRef.current;
    if (!box) return;
    function onWheel(e: WheelEvent) {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      zoomTo(zoomRef.current * Math.exp(-e.deltaY * 0.0025), e.clientX, e.clientY);
    }
    box.addEventListener("wheel", onWheel, { passive: false });
    return () => box.removeEventListener("wheel", onWheel);
  }, [zoomTo]);

  const catalogById = useMemo(
    () => new Map(MAP_CATALOG.map((item) => [item.id, item])),
    [],
  );

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === "Escape") {
        setSelectedId(null);
        return;
      }
      if ((e.key === "Delete" || e.key === "Backspace") && selectedId && selectedId in pins) {
        e.preventDefault();
        remove(selectedId);
        setSelectedId(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pins, remove, selectedId]);

  function getPctFromPointer(clientX: number, clientY: number): { x: number; y: number } | null {
    const el = overlayRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return {
      x: ((clientX - rect.left) / rect.width) * 100,
      y: ((clientY - rect.top) / rect.height) * 100,
    };
  }

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    const id = e.dataTransfer.getData("text/plain");
    if (!id || !catalogById.has(id)) return;
    const pct = getPctFromPointer(e.clientX, e.clientY);
    if (!pct) return;
    place(id, pct.x, pct.y);
    setSelectedId(id);
  }

  function handleMapClick(e: MouseEvent<HTMLDivElement>) {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    if (!selectedId) return;
    const pct = getPctFromPointer(e.clientX, e.clientY);
    if (!pct) return;
    place(selectedId, pct.x, pct.y);
    setSelectedId(null);
  }

  function handlePinPointerDown(id: string, e: PointerEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();
    setSelectedId(id);

    const pos = pins[id];
    const pct = getPctFromPointer(e.clientX, e.clientY);
    if (!pos || !pct) return;

    dragRef.current = {
      id,
      offsetPctX: pos.x - pct.x,
      offsetPctY: pos.y - pct.y,
      startClientX: e.clientX,
      startClientY: e.clientY,
      moved: false,
    };
    setDraggingId(id);
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePinPointerMove(id: string, e: PointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current;
    if (!drag || drag.id !== id) return;
    const pct = getPctFromPointer(e.clientX, e.clientY);
    if (!pct) return;

    if (
      !drag.moved &&
      (Math.abs(e.clientX - drag.startClientX) > 2 || Math.abs(e.clientY - drag.startClientY) > 2)
    ) {
      drag.moved = true;
    }

    const nextX = clampPct(pct.x + drag.offsetPctX);
    const nextY = clampPct(pct.y + drag.offsetPctY);
    setDragPreview({ id, x: nextX, y: nextY });
  }

  function finishPinDrag(id: string, e: PointerEvent<HTMLButtonElement>, save: boolean) {
    const drag = dragRef.current;
    if (!drag || drag.id !== id) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (save && drag.moved) {
      const pct = getPctFromPointer(e.clientX, e.clientY);
      if (pct) {
        place(id, pct.x + drag.offsetPctX, pct.y + drag.offsetPctY);
      }
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
    }

    dragRef.current = null;
    setDraggingId(null);
    setDragPreview(null);
  }

  function handleExport() {
    const json = JSON.stringify(exportFile(), null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "map-pins.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  async function handleCopy() {
    const json = JSON.stringify(exportFile(), null, 2);
    const ok = await copyText(json);
    if (ok) {
      toast("JSON copiat");
    } else {
      toast.error("Nu am putut copia JSON-ul");
    }
  }

  function handleReset() {
    if (!window.confirm("Ștergi pozițiile nesalvate?")) return;
    resetToFile();
    setSelectedId(null);
  }

  const activeCoords =
    dragPreview ?? (selectedId && pins[selectedId] ? { id: selectedId, ...pins[selectedId] } : null);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr]">
      <PinList
        pins={pins}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onRemove={(id) => {
          remove(id);
          if (selectedId === id) setSelectedId(null);
        }}
        className="order-2 lg:order-1"
      />

      <div className="order-1 flex flex-col gap-3 lg:order-2">
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="default" onClick={handleExport}>
            Exportă
          </Button>
          <Button type="button" variant="outline" onClick={handleCopy}>
            Copiază JSON
          </Button>
          <Button type="button" variant="ghost" onClick={handleReset}>
            Resetează
          </Button>
          <div className="ml-auto flex items-center gap-2">
            <Button type="button" variant="outline" size="icon" aria-label="Micșorează" disabled={zoom <= ZOOM_MIN} onClick={() => zoomTo(zoom / ZOOM_STEP)}>
              <Minus aria-hidden />
            </Button>
            <button
              type="button"
              className="min-w-14 rounded-md px-2 py-1 text-sm tabular-nums text-muted-foreground hover:text-foreground"
              aria-label="Toată harta"
              onClick={() => zoomTo(1)}
            >
              {Math.round(zoom * 100)}%
            </button>
            <Button type="button" variant="outline" size="icon" aria-label="Mărește" disabled={zoom >= ZOOM_MAX} onClick={() => zoomTo(zoom * ZOOM_STEP)}>
              <Plus aria-hidden />
            </Button>
          </div>
        </div>

        <div ref={scrollRef} className="max-h-[75vh] overflow-auto overscroll-contain rounded-xl border border-border">
        <div
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={handleMapClick}
          className={selectedId ? "cursor-crosshair" : undefined}
          style={{ width: `${zoom * 100}%` }}
        >
          <MapBase overlayRef={overlayRef} className="rounded-none">
            {MAP_CATALOG.map((item) => {
              const saved = pins[item.id];
              if (!saved) return null;
              const pos = dragPreview?.id === item.id ? dragPreview : saved;
              return (
                <PinMarker
                  key={item.id}
                  item={item}
                  x={pos.x}
                  y={pos.y}
                  selected={selectedId === item.id}
                  dragging={draggingId === item.id}
                  onPointerDown={(e) => handlePinPointerDown(item.id, e)}
                  onPointerMove={(e) => handlePinPointerMove(item.id, e)}
                  onPointerUp={(e) => finishPinDrag(item.id, e, true)}
                  onPointerCancel={(e) => finishPinDrag(item.id, e, false)}
                  onClick={(e) => e.stopPropagation()}
                />
              );
            })}
          </MapBase>
        </div>
        </div>

        <p className="text-small min-h-5 tabular-nums text-muted-foreground">
          {activeCoords
            ? `x ${fmtCoord(activeCoords.x)} · y ${fmtCoord(activeCoords.y)}`
            : "Ctrl + rotița mărește în jurul cursorului"}
        </p>
      </div>
    </div>
  );
}
