import { getState, setState } from "./store";

export function now(): number {
  return Date.now() + getState().demoClockOffsetMs;
}

export function advanceDemoClock(ms: number): void {
  setState((s) => ({
    ...s,
    demoClockOffsetMs: s.demoClockOffsetMs + ms,
  }));
}
