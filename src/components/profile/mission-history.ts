import type { PassEntry } from "@/components/pass/pass-store";

export interface MissionHistoryItem {
  key: string;
  title: string;
  coins: number;
  at: number;
  sponsorId: string | null;
  live: boolean;
}

const PREFIX_LIVE = "Misiune live: ";
const PREFIX_NORMAL = "Misiune: ";
const SUFFIX_DOUBLE = " (×2)";

function cleanMissionTitle(label: string): string {
  let title = label;
  if (title.startsWith(PREFIX_LIVE)) {
    title = title.slice(PREFIX_LIVE.length);
  } else if (title.startsWith(PREFIX_NORMAL)) {
    title = title.slice(PREFIX_NORMAL.length);
  }
  if (title.endsWith(SUFFIX_DOUBLE)) {
    title = title.slice(0, -SUFFIX_DOUBLE.length);
  }
  return title;
}

/** Extracts completed missions from Pass entries, newest first. */
export function missionHistory(entries: PassEntry[]): MissionHistoryItem[] {
  const items: { item: MissionHistoryItem; index: number }[] = [];

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i]!;
    if (entry.kind !== "coins") continue;

    const isLegacyLive = entry.label.startsWith(PREFIX_LIVE);
    const isLegacyNormal = entry.label.startsWith(PREFIX_NORMAL);
    if (!entry.mission && !isLegacyLive && !isLegacyNormal) continue;

    const live = isLegacyLive || Boolean(entry.mission?.id.startsWith("live-"));
    items.push({
      index: i,
      item: {
        key: entry.id,
        title: cleanMissionTitle(entry.label),
        coins: entry.amount,
        at: entry.at,
        sponsorId: entry.mission?.sponsorId ?? null,
        live,
      },
    });
  }

  return items
    .sort((a, b) => b.item.at - a.item.at || b.index - a.index)
    .map((entry) => entry.item);
}
