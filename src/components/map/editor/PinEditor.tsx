"use client";

import { useEffect, useMemo, useRef, useState, type DragEvent, type MouseEvent, type PointerEvent } from "react";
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
        </div>

        <div
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={handleMapClick}
          className={selectedId ? "cursor-crosshair" : undefined}
        >
          <MapBase overlayRef={overlayRef} className="border border-border">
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

        <p className="text-small min-h-5 tabular-nums text-muted-foreground">
          {activeCoords
            ? `x ${fmtCoord(activeCoords.x)} · y ${fmtCoord(activeCoords.y)}`
            : "\u00A0"}
        </p>
      </div>
    </div>
  );
}
