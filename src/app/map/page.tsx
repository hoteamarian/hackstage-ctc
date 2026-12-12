import type { Metadata } from "next";
import { MapScreen } from "@/components/map/MapScreen";

export const metadata: Metadata = {
  title: "Hartă · Fan Pass · NIBIRU",
};

export default function MapPage() {
  return <MapScreen />;
}
