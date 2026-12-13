/** The walkways (src/sim/walkways.ts): the simulated people walk along Sebi's alleys, with the same routes everywhere. */
import { describe, expect, it } from "vitest";
import pathsFile from "@/data/map-paths.json";
import { hm, ZONE_BY_ID, type ZoneId } from "@/data/zones";
import { createSim, WALK } from "@/sim/engine";
import { distM } from "@/sim/geometry";
import { graphInfo, LOCAL_M, MAX_DETOUR, nextNode, nodeX, nodeY, planRoute, routeMeters } from "@/sim/walkways";

const at = (id: ZoneId) => ZONE_BY_ID[id];

describe("the walkway graph", () => {
  it("is Sebi's graph, every node reaching every other", () => {
    expect(graphInfo()).toEqual({ nodes: pathsFile.nodes.length, connected: true });
  });

  it("walks from the Arena to Food Corner along the alleys, node after node to the last one", () => {
    const a = at("arena");
    const b = at("food-corner");
    const route = planRoute(a.x, a.y, b.x, b.y)!;
    expect(route).not.toBeNull();
    // Following the next nodes adds up to the route's length.
    let node = route.first;
    let meters = distM(a.x, a.y, nodeX(node), nodeY(node));
    for (let k = 0; node !== route.last && k < 500; k++) {
      const next = nextNode(node, route.last);
      meters += distM(nodeX(node), nodeY(node), nodeX(next), nodeY(next));
      node = next;
    }
    meters += distM(nodeX(route.last), nodeY(route.last), b.x, b.y);
    expect(node).toBe(route.last);
    expect(meters).toBeCloseTo(route.meters, 6);
    expect(route.meters).toBeGreaterThan(distM(a.x, a.y, b.x, b.y));
  });

  it("walks straight between neighbors, and where the alleys would go far around", () => {
    const beraria = at("beraria");
    const bar = at("bar-1");
    expect(distM(beraria.x, beraria.y, bar.x, bar.y)).toBeLessThan(LOCAL_M);
    expect(planRoute(beraria.x, beraria.y, bar.x, bar.y)).toBeNull();
    for (const [p, q] of [["arena", "central-stage"], ["intrare-nord", "arena"], ["food-corner", "beraria"]] as const) {
      const a = at(p);
      const b = at(q);
      expect(routeMeters(a.x, a.y, b.x, b.y)).toBeLessThanOrEqual(MAX_DETOUR * distM(a.x, a.y, b.x, b.y));
    }
  });
});

describe("the simulated people", () => {
  it("walk along the alleys: nearly all of those walking are within 15 m of one", () => {
    const sim = createSim();
    // Before the concert at the Arena, while its crowd walks there (4.200 simulated people).
    sim.runUntil(hm(21, 55));
    const p = sim.positions();
    const nodes = new Map(pathsFile.nodes.map((n) => [n.id, n]));
    const segments = pathsFile.edges.map(([a, b]) => [nodes.get(a)!, nodes.get(b)!] as const);
    const toAlley = (px: number, py: number) => {
      let best = Infinity;
      for (const [a, b] of segments)
        for (let k = 0; k <= 20; k++) best = Math.min(best, distM(px, py, a.x + ((b.x - a.x) * k) / 20, a.y + ((b.y - a.y) * k) / 20));
      return best;
    };
    let walking = 0;
    let near = 0;
    for (let i = 0; i < p.count; i++) {
      if (p.state[i] !== WALK) continue;
      walking++;
      if (toAlley(p.x[i], p.y[i]) <= 15) near++;
    }
    expect(walking).toBeGreaterThan(150);
    expect(near / walking).toBeGreaterThan(0.9);
  });
});
