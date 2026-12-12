"use client";

import { Card } from "@/components/ui/card";
import { count } from "@/lib/format";
import { useFestival } from "@/store/festival";

/** Wallet, „cum intru, cum plec”: for now the Fan Pass card with its points. */
export function FanWallet() {
  const points = useFestival((s) => s.points.total);
  return (
    <div className="mx-auto max-w-md px-4 pt-6 pb-8">
      <h1 className="text-h2">Wallet</h1>
      <Card className="mt-4 p-4">
        <p className="font-semibold">Fan Pass</p>
        <p className="mt-1 text-2xl font-bold tabular-nums">{count(points, "punct", "puncte")}</p>
      </Card>
    </div>
  );
}
