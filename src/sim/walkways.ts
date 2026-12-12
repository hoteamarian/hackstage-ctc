/**
 * The walkways (Sebi's src/data/map-paths.json: the alleys of the official map as nodes and edges), for the simulated
 * people: they walk along them instead of across lawns and buildings, and walking times come from them.
 *
 * Only exact arithmetic, like the rest of the simulator (sqrt, no hypot): every engine computes the same routes, so
 * the organizer's night and the fan's are the same. Shortest paths between all nodes are computed once (Dijkstra,
 * ties broken by node index), then a walk only looks up the next node.
 *
 * The graph draws the main alleys, not every small path: between places closer than LOCAL_M, or where the alleys
 * would make a detour of more than MAX_DETOUR times the straight line, people walk straight.
 */
import pathsFile from "@/data/map-paths.json";
import { distM } from "./geometry";

export const LOCAL_M = 80;
export const MAX_DETOUR = 2;
/** How many nodes near each end are tried as the way onto the alleys and off them. */
const ENDS = 3;

interface Graph {
  n: number;
  x: Float64Array;
  y: Float64Array;
  /** dist[a * n + b]: meters along the alleys. */
  dist: Float64Array;
  /** next[a * n + b]: the node after a on the way to b (a itself when a === b, -1 when unreachable). */
  next: Int16Array;
}

let graph: Graph | null = null;

function build(): Graph {
  const raw: { nodes: { id: string; x: number; y: number }[]; edges: string[][] } = pathsFile;
  const index = new Map<string, number>();
  const xs: number[] = [];
  const ys: number[] = [];
  for (const node of raw.nodes) {
    if (typeof node.id !== "string" || index.has(node.id) || !Number.isFinite(node.x) || !Number.isFinite(node.y)) continue;
    index.set(node.id, xs.length);
    xs.push(node.x);
    ys.push(node.y);
  }
  const n = xs.length;
  const adjacent: { to: number; m: number }[][] = Array.from({ length: n }, () => []);
  const seen = new Set<string>();
  for (const [a, b] of raw.edges) {
    if (a === undefined || b === undefined) continue;
    const i = index.get(a);
    const j = index.get(b);
    if (i === undefined || j === undefined || i === j) continue;
    const key = i < j ? `${i}|${j}` : `${j}|${i}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const m = distM(xs[i], ys[i], xs[j], ys[j]);
    adjacent[i].push({ to: j, m });
    adjacent[j].push({ to: i, m });
  }

  const dist = new Float64Array(n * n).fill(Infinity);
  const next = new Int16Array(n * n).fill(-1);
  // From each target t: the shortest distance of every node to t, and its first step toward t.
  for (let t = 0; t < n; t++) {
    const d = dist.subarray(t * n, t * n + n); // filled as d[v] = distance v → t, copied below
    const toward = new Int16Array(n).fill(-1);
    const done = new Uint8Array(n);
    d[t] = 0;
    toward[t] = t;
    const heap = new MinHeap();
    heap.push(0, t);
    while (heap.size > 0) {
      const v = heap.pop();
      if (done[v]) continue;
      done[v] = 1;
      for (const { to, m } of adjacent[v]) {
        const alt = d[v] + m;
        if (alt < d[to] || (alt === d[to] && v < toward[to])) {
          d[to] = alt;
          toward[to] = v;
          heap.push(alt, to);
        }
      }
    }
    for (let v = 0; v < n; v++) next[v * n + t] = toward[v];
  }
  // The rows above hold distances to each target; the graph is undirected, so the matrix is symmetric.
  return { n, x: Float64Array.from(xs), y: Float64Array.from(ys), dist, next };
}

function g(): Graph {
  if (!graph) graph = build();
  return graph;
}

/** A small binary heap of nodes by distance, ties by node index, so the order never depends on the engine. */
class MinHeap {
  private keys: number[] = [];
  private nodes: number[] = [];
  get size() {
    return this.keys.length;
  }
  private less(a: number, b: number) {
    return this.keys[a] < this.keys[b] || (this.keys[a] === this.keys[b] && this.nodes[a] < this.nodes[b]);
  }
  private swap(a: number, b: number) {
    [this.keys[a], this.keys[b]] = [this.keys[b], this.keys[a]];
    [this.nodes[a], this.nodes[b]] = [this.nodes[b], this.nodes[a]];
  }
  push(key: number, node: number) {
    this.keys.push(key);
    this.nodes.push(node);
    let i = this.keys.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (!this.less(i, parent)) break;
      this.swap(i, parent);
      i = parent;
    }
  }
  pop(): number {
    const top = this.nodes[0];
    const last = this.keys.length - 1;
    this.swap(0, last);
    this.keys.pop();
    this.nodes.pop();
    let i = 0;
    for (;;) {
      const l = 2 * i + 1;
      const r = l + 1;
      let m = i;
      if (l < this.keys.length && this.less(l, m)) m = l;
      if (r < this.keys.length && this.less(r, m)) m = r;
      if (m === i) break;
      this.swap(i, m);
      i = m;
    }
    return top;
  }
}

/** The ENDS nodes closest to a point, nearest first (ties by index). */
function nearest(px: number, py: number): number[] {
  const { n, x, y } = g();
  const best: number[] = [];
  const bestD: number[] = [];
  for (let i = 0; i < n; i++) {
    const d = distM(px, py, x[i], y[i]);
    let k = best.length;
    while (k > 0 && d < bestD[k - 1]) k--;
    if (k >= ENDS) continue;
    best.splice(k, 0, i);
    bestD.splice(k, 0, d);
    if (best.length > ENDS) {
      best.pop();
      bestD.pop();
    }
  }
  return best;
}

export interface Route {
  /** The first node to walk to, and the last one before the destination. */
  first: number;
  last: number;
  meters: number;
}

/** How to walk from a to b: along the alleys (a Route), or straight (null). */
export function planRoute(ax: number, ay: number, bx: number, by: number): Route | null {
  const straight = distM(ax, ay, bx, by);
  if (straight < LOCAL_M) return null;
  const { n, x, y, dist } = g();
  let best: Route | null = null;
  for (const i of nearest(ax, ay)) {
    for (const j of nearest(bx, by)) {
      const meters = distM(ax, ay, x[i], y[i]) + dist[i * n + j] + distM(x[j], y[j], bx, by);
      if (best === null || meters < best.meters) best = { first: i, last: j, meters };
    }
  }
  return best !== null && best.meters <= MAX_DETOUR * straight ? best : null;
}

/** The meters a person walks from a to b, by the same rule as planRoute. */
export function routeMeters(ax: number, ay: number, bx: number, by: number): number {
  return planRoute(ax, ay, bx, by)?.meters ?? distM(ax, ay, bx, by);
}

/** The node after `from` on the way to `to`. */
export function nextNode(from: number, to: number): number {
  const { n, next } = g();
  return next[from * n + to];
}

export function nodeX(i: number): number {
  return g().x[i];
}

export function nodeY(i: number): number {
  return g().y[i];
}

/** For the tests: the number of nodes, and whether every node reaches every other. */
export function graphInfo(): { nodes: number; connected: boolean } {
  const { n, dist } = g();
  let connected = true;
  for (let k = 0; k < n * n; k++) if (!Number.isFinite(dist[k])) connected = false;
  return { nodes: n, connected };
}
