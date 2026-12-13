import type { Mission, MissionSchedule } from "@/data/missions";

export type MissionPhase = "active" | "upcoming" | "ended" | "paused";

export const PHASE_LABEL: Record<MissionPhase, string> = {
  active: "Activă acum",
  upcoming: "Urmează",
  ended: "S-a terminat",
  paused: "Pe pauză",
};

/** "22:00" → 1320; orele 00:00–07:59 sunt din noaptea de după miezul nopții: "01:30" → 1530. null dacă textul nu e HH:MM. */
export function timeToMinute(hhmm: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(hhmm.trim());
  if (!match) return null;
  const hh = Number(match[1]);
  const mm = Number(match[2]);
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;
  return (hh < 8 ? 1440 : 0) + hh * 60 + mm;
}

/** 1530 → "01:30" (modulo 1440, cu zero în față). */
export function minuteToTime(minute: number): string {
  const m = ((Math.round(minute) % 1440) + 1440) % 1440;
  const hh = Math.floor(m / 60);
  const mm = m % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

/** Textul vechi din localStorage: "22:00–23:00" (cu – sau -) → { from, to }; "toată ziua" sau orice altceva → null. */
export function parseWindow(text: string): MissionSchedule | null {
  const match = /^(\d{2}:\d{2})\s*[–-]\s*(\d{2}:\d{2})$/.exec(text.trim());
  if (!match) return null;
  const from = timeToMinute(match[1]!);
  const to = timeToMinute(match[2]!);
  if (from === null || to === null || from >= to) return null;
  return { from, to };
}

/** paused → "paused"; schedule null → "active"; minute < from → "upcoming"; minute >= to → "ended"; altfel "active". */
export function phaseOf(
  m: Pick<Mission, "schedule" | "paused">,
  minute: number,
): MissionPhase {
  if (m.paused) return "paused";
  if (m.schedule === null) return "active";
  if (minute < m.schedule.from) return "upcoming";
  if (minute >= m.schedule.to) return "ended";
  return "active";
}

/** "Toată seara" sau "22:00–01:00" (cu –). */
export function scheduleLabel(m: Pick<Mission, "schedule">): string {
  if (m.schedule === null) return "Toată seara";
  return `${minuteToTime(m.schedule.from)}–${minuteToTime(m.schedule.to)}`;
}
