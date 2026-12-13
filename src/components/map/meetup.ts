export type InviteStatus = "pending" | "accepted" | "declined";

export interface Meetup {
  x: number;
  y: number;
  placeName: string;
  time: string;
  invites: Record<string, InviteStatus>;
  sentAt: number;
}

export const MEETUP_REPLIES: Record<
  string,
  { afterMs: number; status: "accepted" | "declined"; note: string }
> = {
  andrei: { afterMs: 3000, status: "accepted", note: "Vin!" },
  ioana: { afterMs: 6000, status: "accepted", note: "Ajung în câteva minute." },
  vlad: { afterMs: 5000, status: "declined", note: "Nu pot, sunt la Roată." },
  maria: { afterMs: 8000, status: "accepted", note: "Ok, ne vedem acolo." },
};

/** Next 4 half-hour slots at least 15 minutes from `now`, formatted "HH:mm". */
export function meetupTimeSlots(now: Date): string[] {
  const minTimeMs = now.getTime() + 15 * 60_000;
  const stepMs = 30 * 60_000;
  const d = new Date(minTimeMs);
  d.setSeconds(0, 0);
  const mins = d.getMinutes();
  const rem = mins % 30;
  if (rem !== 0) {
    d.setMinutes(mins + (30 - rem));
  }
  if (d.getTime() < minTimeMs) {
    d.setTime(d.getTime() + stepMs);
  }

  const fmt = new Intl.DateTimeFormat("ro-RO", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  const slots: string[] = [];
  for (let i = 0; i < 4; i++) {
    slots.push(fmt.format(new Date(d.getTime() + i * stepMs)));
  }
  return slots;
}
