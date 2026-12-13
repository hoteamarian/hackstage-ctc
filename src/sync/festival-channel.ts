/**
 * The festival's summary between the windows of one browser (docs/PLAN.md, "Forma finală"). The organizer's page runs
 * the night, as the server would, and publishes what NIBIRU knows (each zone's crowd and queue, the ponts and quests);
 * the fan's app shows it. On the projector, the organizer and the fan's window see the same minute, with no server.
 */
import type { FestivalSnapshot } from "@/store/festival";

const NAME = "nibiru-festival";

export interface SnapshotMessage {
  type: "snapshot";
  /** Which organizer window sent it: a fan follows one at a time. */
  source: string;
  snapshot: FestivalSnapshot;
}

const available = () => typeof BroadcastChannel !== "undefined";

/** For the organizer's page: publish(snapshot) after every summary. */
export function createPublisher(): { publish: (snapshot: FestivalSnapshot) => void; close: () => void } {
  if (!available()) return { publish: () => {}, close: () => {} };
  const channel = new BroadcastChannel(NAME);
  // randomUUID exists only in secure contexts (HTTPS, localhost): a phone on http://192.168.x has none.
  const source = crypto.randomUUID?.() ?? Math.random().toString(36).slice(2);
  return {
    publish: (snapshot) => channel.postMessage({ type: "snapshot", source, snapshot } satisfies SnapshotMessage),
    close: () => channel.close(),
  };
}

/** For the fan's app: every summary an organizer window publishes. Returns the function that stops listening. */
export function subscribe(onMessage: (message: SnapshotMessage) => void): () => void {
  if (!available()) return () => {};
  const channel = new BroadcastChannel(NAME);
  channel.onmessage = (event: MessageEvent<SnapshotMessage>) => {
    if (event.data?.type === "snapshot") onMessage(event.data);
  };
  return () => channel.close();
}
