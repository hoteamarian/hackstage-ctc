"use client";

import { useEffect, useMemo, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { toast } from "sonner";
import { clampPct } from "@/data/map";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { copyText } from "@/lib/copy";
import { cn } from "@/lib/utils";
import { getLocation, getLocations } from "../locations";
import { MapBase } from "../MapBase";
import { graphStats, pinsFarFromGraph, type PathNode } from "../paths";
import { PinMarker } from "../PinMarker";
import { useEditorPaths } from "./use-editor-paths";

type EditorMode = "draw" | "delete";
type ZoomLevel = 1 | 2 | 3;

interface DragState {
  id: string;
  offsetPctX: number;
  offsetPctY: number;
  startClientX: number;
  startClientY: number;
  moved: boolean;
}

const MODE_OPTIONS: { value: EditorMode; label: string }[] = [
  { value: "draw", label: "Desenează" },
  { value: "delete", label: "Șterge" },
];

const ZOOM_OPTIONS: { value: ZoomLevel; label: string }[] = [
  { value: 1, label: "1×" },
  { value: 2, label: "2×" },
  { value: 3, label: "3×" },
];

function pointToSegmentDistPx(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
): { distPx: number; qx: number; qy: number } {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  const t = lenSq > 0 ? Math.min(1, Math.max(0, ((px - ax) * dx + (py - ay) * dy) / lenSq)) : 0;
  const qx = ax + dx * t;
  const qy = ay + dy * t;
  return { distPx: Math.hypot(px - qx, py - qy), qx, qy };
}

export function PathEditor() {
  const {
    graph,
    canUndo,
    addNode,
    moveNode,
    removeNode,
    addEdge,
    removeEdge,
    splitEdge,
    undo,
    resetToFile,
    exportFile,
  } = useEditorPaths();

  const [mode, setMode] = useState<EditorMode>("draw");
  const [zoom, setZoom] = useState<ZoomLevel>(1);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [dragPreview, setDragPreview] = useState<{ id: string; x: number; y: number } | null>(
    null,
  );

  const scrollRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const suppressClickRef = useRef(false);

  const locations = useMemo(() => getLocations(), []);

  // Ensure selectedNodeId stays valid after undo/delete.
  const activeSelectedId =
    selectedNodeId && graph.nodes.some((n) => n.id === selectedNodeId) ? selectedNodeId : null;

  const nodeMap = useMemo(() => {
    const map = new Map<string, PathNode>();
    for (const node of graph.nodes) {
      if (dragPreview && dragPreview.id === node.id) {
        map.set(node.id, { id: node.id, x: dragPreview.x, y: dragPreview.y });
      } else {
        map.set(node.id, node);
      }
    }
    return map;
  }, [dragPreview, graph.nodes]);

  const stats = useMemo(() => graphStats(graph), [graph]);
  const farPins = useMemo(() => pinsFarFromGraph(graph), [graph]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === "Escape") {
        setSelectedNodeId(null);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        undo();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [undo]);

  function getPctFromClient(clientX: number, clientY: number): { x: number; y: number } | null {
    const el = overlayRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return {
      x: ((clientX - rect.left) / rect.width) * 100,
      y: ((clientY - rect.top) / rect.height) * 100,
    };
  }

  function handleCanvasClick(e: MouseEvent<HTMLDivElement>) {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    if (mode !== "draw") return;

    const el = overlayRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const clickPxX = e.clientX - rect.left;
    const clickPxY = e.clientY - rect.top;

    // 1. Existing node within 12 px
    let closestNode: PathNode | null = null;
    let closestNodeDist = 12;
    for (const node of graph.nodes) {
      const nx = (node.x / 100) * rect.width;
      const ny = (node.y / 100) * rect.height;
      const d = Math.hypot(clickPxX - nx, clickPxY - ny);
      if (d < closestNodeDist) {
        closestNodeDist = d;
        closestNode = node;
      }
    }

    if (closestNode) {
      if (activeSelectedId && activeSelectedId !== closestNode.id) {
        addEdge(activeSelectedId, closestNode.id);
      }
      setSelectedNodeId(closestNode.id);
      return;
    }

    // 2. Existing edge within 8 px (T-intersection split)
    let closestEdge: { a: string; b: string; qx: number; qy: number } | null = null;
    let closestEdgeDist = 8;
    for (const [aId, bId] of graph.edges) {
      const a = nodeMap.get(aId);
      const b = nodeMap.get(bId);
      if (!a || !b) continue;
      const ax = (a.x / 100) * rect.width;
      const ay = (a.y / 100) * rect.height;
      const bx = (b.x / 100) * rect.width;
      const by = (b.y / 100) * rect.height;
      const res = pointToSegmentDistPx(clickPxX, clickPxY, ax, ay, bx, by);
      if (res.distPx < closestEdgeDist) {
        closestEdgeDist = res.distPx;
        closestEdge = { a: aId, b: bId, qx: res.qx, qy: res.qy };
      }
    }

    if (closestEdge) {
      const pctX = (closestEdge.qx / rect.width) * 100;
      const pctY = (closestEdge.qy / rect.height) * 100;
      const newId = splitEdge(
        closestEdge.a,
        closestEdge.b,
        pctX,
        pctY,
        activeSelectedId,
      );
      if (newId) setSelectedNodeId(newId);
      return;
    }

    // 3. Empty area → new node connected to activeSelectedId
    const pctX = (clickPxX / rect.width) * 100;
    const pctY = (clickPxY / rect.height) * 100;
    const newId = addNode(pctX, pctY, activeSelectedId);
    if (newId) setSelectedNodeId(newId);
  }

  function handleNodePointerDown(node: PathNode, e: PointerEvent<HTMLButtonElement>) {
    e.stopPropagation();
    if (mode !== "draw") return;
    e.preventDefault();

    const pct = getPctFromClient(e.clientX, e.clientY);
    if (!pct) return;

    dragRef.current = {
      id: node.id,
      offsetPctX: node.x - pct.x,
      offsetPctY: node.y - pct.y,
      startClientX: e.clientX,
      startClientY: e.clientY,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handleNodePointerMove(nodeId: string, e: PointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current;
    if (!drag || drag.id !== nodeId) return;

    if (
      !drag.moved &&
      Math.hypot(e.clientX - drag.startClientX, e.clientY - drag.startClientY) < 4
    ) {
      return;
    }
    drag.moved = true;

    const pct = getPctFromClient(e.clientX, e.clientY);
    if (!pct) return;

    setDragPreview({
      id: nodeId,
      x: clampPct(pct.x + drag.offsetPctX),
      y: clampPct(pct.y + drag.offsetPctY),
    });
  }

  function finishNodePointer(node: PathNode, e: PointerEvent<HTMLButtonElement>, commit: boolean) {
    const drag = dragRef.current;
    if (!drag || drag.id !== node.id) return;

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (commit) {
      if (drag.moved) {
        const pct = getPctFromClient(e.clientX, e.clientY);
        if (pct) {
          moveNode(node.id, pct.x + drag.offsetPctX, pct.y + drag.offsetPctY);
        }
        suppressClickRef.current = true;
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 0);
      } else {
        // Click without drag selects node (and connects from activeSelectedId if different).
        if (activeSelectedId && activeSelectedId !== node.id) {
          addEdge(activeSelectedId, node.id);
        }
        setSelectedNodeId(node.id);
        suppressClickRef.current = true;
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 0);
      }
    }

    dragRef.current = null;
    setDragPreview(null);
  }

  function scrollToPoint(xPct: number, yPct: number) {
    const container = scrollRef.current;
    const overlay = overlayRef.current;
    if (!container || !overlay) return;
    const targetX = (xPct / 100) * overlay.offsetWidth;
    const targetY = (yPct / 100) * overlay.offsetHeight;
    container.scrollTo({
      left: Math.max(0, targetX - container.clientWidth / 2),
      top: Math.max(0, targetY - container.clientHeight / 2),
      behavior: "smooth",
    });
  }

  async function handleExport() {
    const json = JSON.stringify(exportFile(), null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "map-paths.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    const copied = await copyText(json);
    toast(copied ? "JSON descărcat și copiat" : "JSON descărcat");
  }

  function handleReset() {
    if (!window.confirm("Ștergi modificările nesalvate?")) return;
    resetToFile();
    setSelectedNodeId(null);
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Segmented
            label="Mod editor"
            options={MODE_OPTIONS}
            value={mode}
            onChange={(m) => {
              setMode(m);
              if (m === "delete") setSelectedNodeId(null);
            }}
          />
          <Segmented label="Zoom hartă" options={ZOOM_OPTIONS} value={zoom} onChange={setZoom} />
          <Button
            type="button"
            variant="outline"
            disabled={!activeSelectedId}
            onClick={() => setSelectedNodeId(null)}
          >
            Termină aleea
          </Button>
          <Button type="button" variant="ghost" disabled={!canUndo} onClick={undo}>
            Anulează
          </Button>
        </div>

        <div
          ref={scrollRef}
          className="max-h-[75vh] overflow-auto rounded-xl border border-border bg-surface"
        >
          <div
            onClick={handleCanvasClick}
            className={cn(mode === "draw" ? "cursor-crosshair" : "cursor-default")}
            style={{ width: `${zoom * 100}%` }}
          >
            <MapBase overlayRef={overlayRef} className="rounded-none">
              <div className="pointer-events-none opacity-60">
                {locations.map((loc) => (
                  <PinMarker key={loc.id} item={loc} x={loc.x} y={loc.y} />
                ))}
              </div>

              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className={cn(
                  "absolute inset-0 z-20 size-full",
                  mode === "delete" ? "pointer-events-auto" : "pointer-events-none",
                )}
              >
                {graph.edges.map(([aId, bId]) => {
                  const a = nodeMap.get(aId);
                  const b = nodeMap.get(bId);
                  if (!a || !b) return null;
                  return (
                    <g key={`${aId}-${bId}`}>
                      <line
                        x1={a.x}
                        y1={a.y}
                        x2={b.x}
                        y2={b.y}
                        stroke="var(--primary)"
                        strokeWidth={3}
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                        className="pointer-events-none"
                      />
                      {mode === "delete" && (
                        <line
                          x1={a.x}
                          y1={a.y}
                          x2={b.x}
                          y2={b.y}
                          stroke="transparent"
                          strokeWidth={12}
                          strokeLinecap="round"
                          vectorEffect="non-scaling-stroke"
                          className="cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeEdge(aId, bId);
                          }}
                        />
                      )}
                    </g>
                  );
                })}
              </svg>

              {graph.nodes.map((node) => {
                const pos = nodeMap.get(node.id) ?? node;
                const isSelected = activeSelectedId === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    aria-label={`Nod ${node.id}`}
                    aria-pressed={isSelected || undefined}
                    onPointerDown={(e) => handleNodePointerDown(node, e)}
                    onPointerMove={(e) => handleNodePointerMove(node.id, e)}
                    onPointerUp={(e) => finishNodePointer(node, e, true)}
                    onPointerCancel={(e) => finishNodePointer(node, e, false)}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (mode === "delete") {
                        removeNode(node.id);
                        if (activeSelectedId === node.id) setSelectedNodeId(null);
                      }
                    }}
                    style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                    className={cn(
                      "absolute z-30 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary bg-background transition-transform duration-100 outline-none",
                      isSelected ? "size-4 ring-2 ring-foreground" : "size-3",
                      mode === "delete" ? "cursor-pointer ui-hover:border-danger" : "cursor-grab",
                    )}
                  />
                );
              })}
            </MapBase>
          </div>
        </div>
      </div>

      <aside className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-h2">Graf alei</h2>
          <p className="text-small tabular-nums text-muted-foreground">
            {stats.nodes} noduri · {stats.edges} muchii
          </p>
          <p
            className={cn(
              "text-small font-semibold tabular-nums",
              stats.components > 1 ? "text-danger" : "text-foreground",
            )}
          >
            Bucăți nelegate: {stats.components}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <Button type="button" variant="default" onClick={handleExport}>
            Exportă JSON
          </Button>
          <Button type="button" variant="ghost" onClick={handleReset}>
            Resetează la fișier
          </Button>
        </div>

        <div className="border-t border-separator pt-3">
          <h3 className="text-h3">Noduri izolate ({stats.isolated.length})</h3>
          {stats.isolated.length === 0 ? (
            <p className="text-small mt-1 text-muted-foreground">Niciunul</p>
          ) : (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {stats.isolated.map((id) => {
                const n = nodeMap.get(id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      if (n) {
                        setSelectedNodeId(n.id);
                        scrollToPoint(n.x, n.y);
                      }
                    }}
                    className="rounded-full border border-input bg-surface px-2.5 py-1 text-xs font-semibold ui-hover:bg-muted"
                  >
                    {id}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="border-t border-separator pt-3">
          <h3 className="text-h3">Pini departe de alei ({farPins.length})</h3>
          {farPins.length === 0 ? (
            <p className="text-small mt-1 text-muted-foreground">Toți pinii sunt lângă alei.</p>
          ) : (
            <div className="mt-2 flex max-h-60 flex-col divide-y divide-separator overflow-y-auto">
              {farPins.map((id) => {
                const loc = getLocation(id);
                if (!loc) return null;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => scrollToPoint(loc.x, loc.y)}
                    className="flex min-h-10 items-center justify-between gap-2 px-1 py-1.5 text-left text-sm ui-hover:bg-muted/60"
                  >
                    <span className="truncate font-medium">{loc.name}</span>
                    <span className="shrink-0 text-xs font-semibold text-muted-foreground">
                      {loc.label}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
