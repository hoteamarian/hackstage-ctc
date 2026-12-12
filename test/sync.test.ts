/** The night shared between the organizer's window and the fan's (src/sync): the same summary, one source at a time. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createPublisher, subscribe, type SnapshotMessage } from "@/sync/festival-channel";
import { startFanFeed } from "@/sync/fan-feed";
import { organizerView } from "@/sim/instance";
import type { FestivalSnapshot } from "@/store/festival";

describe("the channel between windows", () => {
  it("brings the organizer's summary to a fan's window unchanged", async () => {
    const snapshot = organizerView();
    const received = new Promise<SnapshotMessage>((resolve) => {
      const stop = subscribe((m) => {
        stop();
        resolve(m);
      });
    });
    const publisher = createPublisher();
    publisher.publish(snapshot);
    const message = await received;
    publisher.close();
    expect(message.snapshot).toEqual(snapshot);
    expect(message.source).toMatch(/^[0-9a-f-]{36}$/);
  });
});

describe("the fan's feed", () => {
  let listener: (m: SnapshotMessage) => void = () => {};
  let now = 0;
  const applied: number[] = [];
  const local = { started: 0, stopped: 0 };
  const send = (source: string, minute: number) => listener({ type: "snapshot", source, snapshot: { minute } as FestivalSnapshot });
  let stop: () => void;

  beforeEach(() => {
    vi.useFakeTimers();
    now = 0;
    applied.length = 0;
    local.started = local.stopped = 0;
    stop = startFanFeed({
      subscribe: (onMessage) => {
        listener = onMessage;
        return () => {};
      },
      apply: (s) => applied.push(s.minute),
      startLocal: () => {
        local.started++;
        return () => local.stopped++;
      },
      waitMs: 1_500,
      silentMs: 4_000,
      now: () => now,
    });
  });
  afterEach(() => {
    stop();
    vi.useRealTimers();
  });

  it("follows the organizer's window and never runs the night itself while it speaks", () => {
    send("panel", 1380);
    vi.advanceTimersByTime(2_000);
    expect(applied).toEqual([1380]);
    expect(local.started).toBe(0);
  });

  it("runs the night itself when no organizer window speaks, and hands over when one does", () => {
    vi.advanceTimersByTime(1_500);
    expect(local.started).toBe(1);
    send("panel", 1381);
    expect(local.stopped).toBe(1);
    expect(applied).toEqual([1381]);
  });

  it("follows one window at a time, and another only after the first went silent", () => {
    send("first", 1380);
    now = 1_000;
    send("second", 1400);
    expect(applied).toEqual([1380]);
    now = 6_000;
    send("second", 1401);
    expect(applied).toEqual([1380, 1401]);
  });
});
