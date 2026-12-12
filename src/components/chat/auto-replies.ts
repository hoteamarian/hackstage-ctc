"use client";

import { FRIENDS } from "@/components/map/friends";
import { getLocation, nearestLocation } from "@/components/map/locations";
import {
  getChatMessages,
  isManualActive,
  sendMessage,
  type ChatMessage,
} from "./chat-store";

const REPLIES: Record<string, string[]> = {
  andrei: ["Sunt la concert, se aude super!", "Vin în 5 minute."],
  ioana: ["Stau la coadă la bar, tu?", "Ne vedem la Arena?"],
  vlad: ["Sunt la Roată, urcă și tu!", "Acum nu pot, revin."],
  maria: ["Nu-mi arăt locația pe hartă, dar îți zic aici.", "Ok, vin."],
};

function stripDiacritics(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function scheduleAutoReply(
  msg: ChatMessage,
  getFriendPoint: (id: string) => { x: number; y: number } | null,
): void {
  if (typeof window === "undefined" || msg.from !== "me") return;
  const friend = FRIENDS.find((f) => f.id === msg.threadId);
  if (!friend) return;

  window.setTimeout(() => {
    if (isManualActive()) return;

    const asksLocation = msg.kind === "ping" || stripDiacritics(msg.text).includes("unde");
    if (asksLocation) {
      const hypePlay = getLocation("hype-play");
      const fallbackPt = hypePlay ? { x: hypePlay.x, y: hypePlay.y } : { x: 50, y: 50 };
      const pt = friend.sharing ? (getFriendPoint(friend.id) ?? fallbackPt) : fallbackPt;
      const near = nearestLocation(pt);
      const label = near ? `lângă ${near.name}` : "pe hartă";
      sendMessage({
        threadId: friend.id,
        from: friend.id,
        kind: "location",
        text: `Aici sunt, ${label}.`,
        loc: { x: pt.x, y: pt.y, label },
      });
      return;
    }

    const lines = REPLIES[friend.id] ?? ["Vin acum."];
    const sentByFriend = getChatMessages().filter(
      (m) => m.threadId === friend.id && m.from === friend.id,
    ).length;
    const reply = lines[sentByFriend % lines.length];
    sendMessage({
      threadId: friend.id,
      from: friend.id,
      kind: "text",
      text: reply,
    });
  }, 2500);
}
