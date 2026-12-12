import { clampPct, distanceM, MAP_CROP, MAP_HEIGHT_M, MAP_WIDTH_M } from "@/data/map";
import rawPathsFile from "@/data/map-paths.json";
import { getLocations } from "./locations";

export interface PathNode {
  id: string;
  x: number;
  y: number;
}

export interface MapPathsFile {
  version: 1;
  crop: typeof MAP_CROP;
  nodes: PathNode[];
  edges: [string, string][];
}

export function edgeKey(a: string, b: string): string {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

export function sanitizeGraph(raw: unknown): MapPathsFile {
  const nodes: PathNode[] = [];
  const nodeIds = new Set<string>();

  if (raw && typeof raw === "object" && "nodes" in raw && Array.isArray(raw.nodes)) {
    for (const n of raw.nodes) {
      if (
        n &&
        typeof n === "object" &&
        "id" in n &&
        "x" in n &&
        "y" in n &&
        typeof n.id === "string" &&
        n.id.length > 0 &&
        !nodeIds.has(n.id) &&
        typeof n.x === "number" &&
        typeof n.y === "number" &&
        Number.isFinite(n.x) &&
        Number.isFinite(n.y)
      ) {
        nodeIds.add(n.id);
        nodes.push({ id: n.id, x: clampPct(n.x), y: clampPct(n.y) });
      }
    }
  }

  const edges: [string, string][] = [];
  const seenEdges = new Set<string>();

  if (raw && typeof raw === "object" && "edges" in raw && Array.isArray(raw.edges)) {
    for (const edge of raw.edges) {
      if (!Array.isArray(edge) || edge.length < 2) continue;
      const [a, b] = edge;
      if (typeof a !== "string" || typeof b !== "string") continue;
      if (a === b || !nodeIds.has(a) || !nodeIds.has(b)) continue;
      const key = edgeKey(a, b);
      if (seenEdges.has(key)) continue;
      seenEdges.add(key);
      edges.push([a, b]);
    }
  }

  return {
    version: 1,
    crop: MAP_CROP,
    nodes,
    edges,
  };
}

const VALIDATED_FILE = sanitizeGraph(rawPathsFile);

export function getPathGraph(): MapPathsFile {
  return VALIDATED_FILE;
}

export function graphStats(file: MapPathsFile): {
  nodes: number;
  edges: number;
  components: number;
  isolated: string[];
} {
  const adj = new Map<string, string[]>();
  for (const node of file.nodes) {
    adj.set(node.id, []);
  }
  for (const [a, b] of file.edges) {
    if (a === b || !adj.has(a) || !adj.has(b)) continue;
    adj.get(a)!.push(b);
    adj.get(b)!.push(a);
  }

  const isolated: string[] = [];
  for (const node of file.nodes) {
    if ((adj.get(node.id)?.length ?? 0) === 0) {
      isolated.push(node.id);
    }
  }

  const visited = new Set<string>();
  let components = 0;

  for (const node of file.nodes) {
    if (visited.has(node.id)) continue;
    components += 1;
    const queue = [node.id];
    visited.add(node.id);
    while (queue.length > 0) {
      const curr = queue.pop()!;
      for (const next of adj.get(curr) ?? []) {
        if (!visited.has(next)) {
          visited.add(next);
          queue.push(next);
        }
      }
    }
  }

  return {
    nodes: file.nodes.length,
    edges: file.edges.length,
    components,
    isolated,
  };
}

export function distancePointToSegmentM(
  p: { x: number; y: number },
  a: { x: number; y: number },
  b: { x: number; y: number },
): number {
  const bx = ((b.x - a.x) / 100) * MAP_WIDTH_M;
  const by = ((b.y - a.y) / 100) * MAP_HEIGHT_M;
  const px = ((p.x - a.x) / 100) * MAP_WIDTH_M;
  const py = ((p.y - a.y) / 100) * MAP_HEIGHT_M;
  const lenSq = bx * bx + by * by;
  const t = lenSq > 0 ? Math.min(1, Math.max(0, (px * bx + py * by) / lenSq)) : 0;
  const projX = a.x + (b.x - a.x) * t;
  const projY = a.y + (b.y - a.y) * t;
  return distanceM(p, { x: projX, y: projY });
}

export function pinsFarFromGraph(file: MapPathsFile, maxM = 25): string[] {
  const nodeById = new Map(file.nodes.map((n) => [n.id, n]));
  const segments: [PathNode, PathNode][] = [];
  for (const [aId, bId] of file.edges) {
    const a = nodeById.get(aId);
    const b = nodeById.get(bId);
    if (a && b) segments.push([a, b]);
  }

  const far: string[] = [];
  for (const loc of getLocations()) {
    if (segments.length === 0) {
      far.push(loc.id);
      continue;
    }
    let minD = Infinity;
    for (const [a, b] of segments) {
      const d = distancePointToSegmentM(loc, a, b);
      if (d < minD) minD = d;
    }
    if (minD > maxM) {
      far.push(loc.id);
    }
  }
  return far;
}
