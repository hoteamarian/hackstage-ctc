import { distanceM, MAP_HEIGHT_M, MAP_WIDTH_M } from "@/data/map";
import { getPathGraph, type PathNode } from "./paths";
import type { MapPoint } from "./use-simulated-walk";

export interface RoutePath {
  points: MapPoint[];
  lengthM: number;
  onGraph: boolean;
}

interface GraphSegment {
  aIdx: number;
  bIdx: number;
  ax: number;
  ay: number;
  bx: number;
  by: number;
  lenM: number;
}

interface BuiltGraph {
  nodes: PathNode[];
  adj: { to: number; cost: number }[][];
  segments: GraphSegment[];
}

interface SnapResult {
  segIdx: number;
  aIdx: number;
  bIdx: number;
  q: MapPoint;
  distM: number;
}

let cachedGraph: BuiltGraph | null = null;

function ensureGraph(): BuiltGraph {
  if (cachedGraph) return cachedGraph;
  const file = getPathGraph();
  const nodes = file.nodes;
  const idToIdx = new Map<string, number>();
  for (let i = 0; i < nodes.length; i++) {
    idToIdx.set(nodes[i].id, i);
  }

  const adj: { to: number; cost: number }[][] = Array.from({ length: nodes.length }, () => []);
  const segments: GraphSegment[] = [];

  for (const [aId, bId] of file.edges) {
    const aIdx = idToIdx.get(aId);
    const bIdx = idToIdx.get(bId);
    if (aIdx === undefined || bIdx === undefined || aIdx === bIdx) continue;
    const a = nodes[aIdx];
    const b = nodes[bIdx];
    const cost = distanceM(a, b);
    adj[aIdx].push({ to: bIdx, cost });
    adj[bIdx].push({ to: aIdx, cost });
    segments.push({
      aIdx,
      bIdx,
      ax: a.x,
      ay: a.y,
      bx: b.x,
      by: b.y,
      lenM: cost,
    });
  }

  cachedGraph = { nodes, adj, segments };
  return cachedGraph;
}

function snap(p: MapPoint, g: BuiltGraph): SnapResult | null {
  let best: SnapResult | null = null;
  let bestDist = Infinity;

  for (let i = 0; i < g.segments.length; i++) {
    const seg = g.segments[i];
    const bxM = ((seg.bx - seg.ax) / 100) * MAP_WIDTH_M;
    const byM = ((seg.by - seg.ay) / 100) * MAP_HEIGHT_M;
    const pxM = ((p.x - seg.ax) / 100) * MAP_WIDTH_M;
    const pyM = ((p.y - seg.ay) / 100) * MAP_HEIGHT_M;
    const lenSq = bxM * bxM + byM * byM;
    const t = lenSq > 0 ? Math.min(1, Math.max(0, (pxM * bxM + pyM * byM) / lenSq)) : 0;
    const d = Math.hypot(pxM - t * bxM, pyM - t * byM);
    if (d < bestDist) {
      bestDist = d;
      best = {
        segIdx: i,
        aIdx: seg.aIdx,
        bIdx: seg.bIdx,
        q: {
          x: seg.ax + (seg.bx - seg.ax) * t,
          y: seg.ay + (seg.by - seg.ay) * t,
        },
        distM: d,
      };
    }
  }

  return best;
}

function cleanAndMeasure(raw: MapPoint[], onGraph: boolean): RoutePath {
  const first = raw[0];
  const last = raw[raw.length - 1];
  const points: MapPoint[] = [first];

  for (let i = 1; i < raw.length - 1; i++) {
    const pt = raw[i];
    if (distanceM(points[points.length - 1], pt) >= 0.5) {
      points.push(pt);
    }
  }

  if (distanceM(points[points.length - 1], last) < 0.5 && points.length > 1) {
    points[points.length - 1] = last;
  } else if (points.length === 1 || distanceM(points[points.length - 1], last) >= 0.5) {
    points.push(last);
  }

  let lengthM = 0;
  for (let i = 0; i < points.length - 1; i++) {
    lengthM += distanceM(points[i], points[i + 1]);
  }

  return { points, lengthM, onGraph };
}

class MinHeap {
  private nodes: number[] = [];
  private scores: number[] = [];

  get size(): number {
    return this.nodes.length;
  }

  push(node: number, f: number): void {
    this.nodes.push(node);
    this.scores.push(f);
    let idx = this.nodes.length - 1;
    while (idx > 0) {
      const parent = (idx - 1) >> 1;
      if (this.scores[parent] <= this.scores[idx]) break;
      [this.nodes[parent], this.nodes[idx]] = [this.nodes[idx], this.nodes[parent]];
      [this.scores[parent], this.scores[idx]] = [this.scores[idx], this.scores[parent]];
      idx = parent;
    }
  }

  pop(): number {
    const top = this.nodes[0];
    const lastNode = this.nodes.pop()!;
    const lastScore = this.scores.pop()!;
    if (this.nodes.length > 0) {
      this.nodes[0] = lastNode;
      this.scores[0] = lastScore;
      let idx = 0;
      const len = this.nodes.length;
      while (true) {
        const left = idx * 2 + 1;
        const right = left + 1;
        let smallest = idx;
        if (left < len && this.scores[left] < this.scores[smallest]) smallest = left;
        if (right < len && this.scores[right] < this.scores[smallest]) smallest = right;
        if (smallest === idx) break;
        [this.nodes[idx], this.nodes[smallest]] = [this.nodes[smallest], this.nodes[idx]];
        [this.scores[idx], this.scores[smallest]] = [this.scores[smallest], this.scores[idx]];
        idx = smallest;
      }
    }
    return top;
  }
}

export function findPath(from: MapPoint, to: MapPoint): RoutePath {
  const directDist = distanceM(from, to);
  const g = ensureGraph();

  if (g.segments.length === 0 || directDist <= 25) {
    return { points: [from, to], lengthM: directDist, onGraph: false };
  }

  const sFrom = snap(from, g);
  const sTo = snap(to, g);
  if (!sFrom || !sTo) {
    return { points: [from, to], lengthM: directDist, onGraph: false };
  }

  if (sFrom.segIdx === sTo.segIdx) {
    return cleanAndMeasure([from, sFrom.q, sTo.q, to], true);
  }

  const N = g.nodes.length;
  const S = N;
  const G = N + 1;
  const totalNodes = N + 2;

  const gScore = new Float64Array(totalNodes);
  gScore.fill(Infinity);
  const cameFrom = new Int32Array(totalNodes);
  cameFrom.fill(-1);
  const closed = new Uint8Array(totalNodes);

  const heap = new MinHeap();
  gScore[S] = 0;
  heap.push(S, distanceM(sFrom.q, sTo.q));

  const heuristic = (idx: number): number => {
    if (idx === G) return 0;
    if (idx === S) return distanceM(sFrom.q, sTo.q);
    return distanceM(g.nodes[idx], sTo.q);
  };

  let reached = false;

  while (heap.size > 0) {
    const curr = heap.pop();
    if (curr === G) {
      reached = true;
      break;
    }
    if (closed[curr]) continue;
    closed[curr] = 1;

    const currG = gScore[curr];

    if (curr === S) {
      const neighbors: { to: number; cost: number }[] = [
        { to: sFrom.aIdx, cost: distanceM(sFrom.q, g.nodes[sFrom.aIdx]) },
        { to: sFrom.bIdx, cost: distanceM(sFrom.q, g.nodes[sFrom.bIdx]) },
      ];
      for (const edge of neighbors) {
        if (closed[edge.to]) continue;
        const tentative = currG + edge.cost;
        if (tentative < gScore[edge.to]) {
          gScore[edge.to] = tentative;
          cameFrom[edge.to] = S;
          heap.push(edge.to, tentative + heuristic(edge.to));
        }
      }
      continue;
    }

    for (const edge of g.adj[curr]) {
      if (closed[edge.to]) continue;
      const tentative = currG + edge.cost;
      if (tentative < gScore[edge.to]) {
        gScore[edge.to] = tentative;
        cameFrom[edge.to] = curr;
        heap.push(edge.to, tentative + heuristic(edge.to));
      }
    }

    if (curr === sTo.aIdx || curr === sTo.bIdx) {
      const costToG = distanceM(g.nodes[curr], sTo.q);
      const tentative = currG + costToG;
      if (tentative < gScore[G]) {
        gScore[G] = tentative;
        cameFrom[G] = curr;
        heap.push(G, tentative);
      }
    }
  }

  if (!reached) {
    return { points: [from, to], lengthM: directDist, onGraph: false };
  }

  const graphNodePts: MapPoint[] = [];
  let cursor = cameFrom[G];
  while (cursor !== -1 && cursor !== S) {
    graphNodePts.push({ x: g.nodes[cursor].x, y: g.nodes[cursor].y });
    cursor = cameFrom[cursor];
  }
  graphNodePts.reverse();

  return cleanAndMeasure([from, sFrom.q, ...graphNodePts, sTo.q, to], true);
}

export function pathWalkMinutes(lengthM: number): number {
  return Math.max(1, Math.ceil(lengthM / 72));
}

export function pointAlong(path: RoutePath, distM: number): MapPoint {
  const pts = path.points;
  if (pts.length === 0) return { x: 50, y: 50 };
  if (distM <= 0 || pts.length === 1) return pts[0];
  if (distM >= path.lengthM) return pts[pts.length - 1];

  let remaining = distM;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const segLen = distanceM(a, b);
    if (remaining <= segLen && segLen > 0) {
      const t = remaining / segLen;
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
      };
    }
    remaining -= segLen;
  }

  return pts[pts.length - 1];
}
