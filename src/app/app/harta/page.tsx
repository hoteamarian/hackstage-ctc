import type { Metadata } from "next";
import { connection } from "next/server";
import { FanMap } from "@/components/fan/fan-map";

export const metadata: Metadata = { title: "Hartă · Fan Pass · NIBIRU" };

/**
 * The map reads its address: `?mod=prieteni|misiuni|comoara` opens that panel, `?friend=` opens it on a friend (a
 * ping's "Arată pe hartă"). So it renders for each request, with the address it was asked for.
 */
export default async function FanMapPage() {
  await connection();
  return <FanMap />;
}
