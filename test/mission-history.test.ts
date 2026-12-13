import { describe, expect, it } from "vitest";
import type { PassEntry } from "@/components/pass/pass-store";
import { missionHistory } from "@/components/profile/mission-history";

describe("missionHistory", () => {
  it("extracts entries with mission metadata and preserves sponsorId", () => {
    const entries: PassEntry[] = [
      {
        id: "c-1",
        kind: "coins",
        amount: 40,
        label: "Misiune: Gustă noua Kosmo Cola Zero",
        at: 1000,
        mission: { id: "orbit-refill", sponsorId: "orbit" },
      },
    ];

    expect(missionHistory(entries)).toEqual([
      {
        key: "c-1",
        title: "Gustă noua Kosmo Cola Zero",
        coins: 40,
        at: 1000,
        sponsorId: "orbit",
        live: false,
      },
    ]);
  });

  it("handles legacy mission entries without mission metadata and strips (×2)", () => {
    const entries: PassEntry[] = [
      {
        id: "c-legacy",
        kind: "coins",
        amount: 80,
        label: "Misiune: Gustă noua Kosmo Cola Zero (×2)",
        at: 2000,
      },
    ];

    expect(missionHistory(entries)).toEqual([
      {
        key: "c-legacy",
        title: "Gustă noua Kosmo Cola Zero",
        coins: 80,
        at: 2000,
        sponsorId: null,
        live: false,
      },
    ]);
  });

  it("marks live mission entries with live: true", () => {
    const entries: PassEntry[] = [
      {
        id: "c-live",
        kind: "coins",
        amount: 150,
        label: "Misiune live: Mergi la Arena",
        at: 3000,
        mission: { id: "live-int-1", sponsorId: "nibiru" },
      },
    ];

    expect(missionHistory(entries)).toEqual([
      {
        key: "c-live",
        title: "Mergi la Arena",
        coins: 150,
        at: 3000,
        sponsorId: "nibiru",
        live: true,
      },
    ]);
  });

  it("excludes shop, tickets, hunt, and pass reward entries", () => {
    const entries: PassEntry[] = [
      { id: "s-1", kind: "coins", amount: -100, label: "Shop: Apă plată", at: 100 },
      { id: "t-1", kind: "xp", amount: 250, label: "Bilet scanat: Beach, Please!", at: 200 },
      { id: "h-1", kind: "coins", amount: 200, label: "Treasure hunt: Comoara planetelor", at: 300 },
      { id: "c-1", kind: "coins", amount: -20, label: "Treasure hunt: indiciu extra", at: 400 },
      { id: "p-1", kind: "coins", amount: 50, label: "Nivelul 2 din pass", at: 500 },
    ];

    expect(missionHistory(entries)).toEqual([]);
  });
});
