import type { Metadata } from "next";
import { FanMap } from "@/components/fan/fan-map";

export const metadata: Metadata = { title: "Hartă · Fan Pass · NIBIRU" };

/** `?friend=` opens the map on a friend (a ping's "Arată pe hartă"). */
export default async function FanMapPage({ searchParams }: PageProps<"/app/harta">) {
  const { friend } = await searchParams;
  return <FanMap initialFriendId={typeof friend === "string" ? friend : undefined} />;
}
