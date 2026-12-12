import type { Metadata } from "next";
import { MapScreen } from "@/components/map/MapScreen";

export const metadata: Metadata = {
  title: "Hartă · Fan Pass · NIBIRU",
};

export default async function MapPage({
  searchParams,
}: {
  searchParams: Promise<{ friend?: string }>;
}) {
  const { friend } = await searchParams;
  return <MapScreen initialFriendId={friend} />;
}
