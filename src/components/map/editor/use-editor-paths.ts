"use client";

import { useCallback, useSyncExternalStore } from "react";
import { clampPct, MAP_CROP } from "@/data/map";
import { edgeKey, getPathGraph, sanitizeGraph, type MapPathsFile, type PathNode } from "../paths";

const STORAGE_KEY = "map-editor:paths:v1";
const MAX_UNDO = 50;

interface EditorStoreState {
  graph: MapPathsFile;
  history: MapPathsFile[];
}

function nextNodeId(nodes: PathNode[]): string {
  let maxNum = 0;
  for (const node of nodes) {
    const match = /^n(\d+)$/.exec(node.id);
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return `n${maxNum + 1}`;
}

function readFromStorage(): MapPathsFile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return null;
    return sanitizeGraph(parsed);
  } catch {
    return null;
  }
}

function saveToStorage(graph: MapPathsFile): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(graph));
  } catch {
    // Ignore storage quota or private-mode errors.
  }
}

const SERVER_STATE: EditorStoreState = {
  graph: getPathGraph(),
  history: [],
};

let currentState: EditorStoreState = SERVER_STATE;
let loaded = false;
let storageBound = false;
const listeners = new Set<() => void>();

function notify(): void {
  for (const listener of listeners) {
    listener();
  }
}

function getSnapshot(): EditorStoreState {
  if (typeof window === "undefined") return SERVER_STATE;
  if (!loaded) {
    currentState = {
      graph: readFromStorage() ?? getPathGraph(),
      history: [],
    };
    loaded = true;
  }
  return currentState;
}

function subscribe(listener: () => void): () => void {
  if (!storageBound && typeof window !== "undefined") {
    storageBound = true;
    window.addEventListener("storage", (event) => {
      if (event.key !== null && event.key !== STORAGE_KEY) return;
      currentState = {
        graph: readFromStorage() ?? getPathGraph(),
        history: [],
      };
      loaded = true;
      notify();
    });
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function commitGraph(updater: (prev: MapPathsFile) => MapPathsFile | null): void {
  const prevState = getSnapshot();
  const nextGraph = updater(prevState.graph);
  if (!nextGraph || nextGraph === prevState.graph) return;
  const nextHistory = [...prevState.history, prevState.graph].slice(-MAX_UNDO);
  currentState = { graph: nextGraph, history: nextHistory };
  loaded = true;
  saveToStorage(nextGraph);
  notify();
}

export function useEditorPaths() {
  const { graph, history } = useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => SERVER_STATE,
  );

  const addNode = useCallback(
    (x: number, y: number, connectFromId?: string | null): string => {
      let createdId = "";
      commitGraph((prev) => {
        createdId = nextNodeId(prev.nodes);
        const node: PathNode = { id: createdId, x: clampPct(x), y: clampPct(y) };
        const canConnect =
          Boolean(connectFromId) &&
          prev.nodes.some((n) => n.id === connectFromId);
        const nextEdges: [string, string][] = canConnect
          ? [...prev.edges, [connectFromId!, createdId]]
          : prev.edges;
        return {
          ...prev,
          nodes: [...prev.nodes, node],
          edges: nextEdges,
        };
      });
      return createdId;
    },
    [],
  );

  const moveNode = useCallback((id: string, x: number, y: number) => {
    const nx = clampPct(x);
    const ny = clampPct(y);
    commitGraph((prev) => {
      const idx = prev.nodes.findIndex((n) => n.id === id);
      if (idx < 0) return null;
      const existing = prev.nodes[idx];
      if (existing.x === nx && existing.y === ny) return null;
      const nextNodes = prev.nodes.map((n) => (n.id === id ? { ...n, x: nx, y: ny } : n));
      return { ...prev, nodes: nextNodes };
    });
  }, []);

  const removeNode = useCallback((id: string) => {
    commitGraph((prev) => {
      if (!prev.nodes.some((n) => n.id === id)) return null;
      return {
        ...prev,
        nodes: prev.nodes.filter((n) => n.id !== id),
        edges: prev.edges.filter(([a, b]) => a !== id && b !== id),
      };
    });
  }, []);

  const addEdge = useCallback((a: string, b: string) => {
    if (a === b) return;
    commitGraph((prev) => {
      const hasA = prev.nodes.some((n) => n.id === a);
      const hasB = prev.nodes.some((n) => n.id === b);
      if (!hasA || !hasB) return null;
      const key = edgeKey(a, b);
      if (prev.edges.some(([ea, eb]) => edgeKey(ea, eb) === key)) return null;
      return {
        ...prev,
        edges: [...prev.edges, [a, b]],
      };
    });
  }, []);

  const removeEdge = useCallback((a: string, b: string) => {
    const key = edgeKey(a, b);
    commitGraph((prev) => {
      const nextEdges = prev.edges.filter(([ea, eb]) => edgeKey(ea, eb) !== key);
      if (nextEdges.length === prev.edges.length) return null;
      return { ...prev, edges: nextEdges };
    });
  }, []);

  const splitEdge = useCallback(
    (
      a: string,
      b: string,
      x: number,
      y: number,
      connectFromId?: string | null,
    ): string | null => {
      let createdId: string | null = null;
      const targetKey = edgeKey(a, b);

      commitGraph((prev) => {
        const edgeIdx = prev.edges.findIndex(([ea, eb]) => edgeKey(ea, eb) === targetKey);
        if (edgeIdx < 0) return null;

        const id = nextNodeId(prev.nodes);
        createdId = id;
        const node: PathNode = { id, x: clampPct(x), y: clampPct(y) };

        const [origA, origB] = prev.edges[edgeIdx];
        const nextEdges = prev.edges.filter((_, i) => i !== edgeIdx);
        nextEdges.push([origA, id], [id, origB]);

        if (
          connectFromId &&
          connectFromId !== id &&
          connectFromId !== origA &&
          connectFromId !== origB &&
          prev.nodes.some((n) => n.id === connectFromId)
        ) {
          nextEdges.push([connectFromId, id]);
        }

        return {
          ...prev,
          nodes: [...prev.nodes, node],
          edges: nextEdges,
        };
      });

      return createdId;
    },
    [],
  );

  const undo = useCallback(() => {
    const prevState = getSnapshot();
    if (prevState.history.length === 0) return;
    const restored = prevState.history[prevState.history.length - 1];
    const nextHistory = prevState.history.slice(0, -1);
    currentState = { graph: restored, history: nextHistory };
    loaded = true;
    saveToStorage(restored);
    notify();
  }, []);

  const resetToFile = useCallback(() => {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage errors.
      }
    }
    currentState = { graph: getPathGraph(), history: [] };
    loaded = true;
    notify();
  }, []);

  const exportFile = useCallback((): MapPathsFile => {
    return {
      version: 1,
      crop: MAP_CROP,
      nodes: graph.nodes.map((n) => ({
        id: n.id,
        x: clampPct(n.x),
        y: clampPct(n.y),
      })),
      edges: graph.edges.map(([a, b]) => [a, b]),
    };
  }, [graph]);

  return {
    graph,
    canUndo: history.length > 0,
    addNode,
    moveNode,
    removeNode,
    addEdge,
    removeEdge,
    splitEdge,
    undo,
    resetToFile,
    exportFile,
  };
}
