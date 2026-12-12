import eventJson from "../../../data/event.json";
import settingsJson from "../../../data/settings.json";
import { grantRewards } from "./rewards";
import { getState, setState } from "./store";
import type { EventData, EventProfile, GrantResult, Settings } from "./types";

const eventData = eventJson as EventData;
const settingsData = settingsJson as Settings;

export function getEvent(): EventData {
  return eventData;
}

export function getSettings(): Settings {
  return settingsData;
}

export function getProfile(): EventProfile {
  return eventData.me;
}

export function checkInTicket():
  | { ok: true; result: GrantResult }
  | { ok: false; reason: string } {
  if (getState().checkedIn) {
    return { ok: false, reason: "Biletul a fost deja scanat" };
  }

  const result = grantRewards(settingsData.ticketXp, 0, "ticket", eventData.id);
  setState((s) => ({ ...s, checkedIn: true }));

  return { ok: true, result };
}
