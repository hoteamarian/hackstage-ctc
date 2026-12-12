import type { Metadata } from "next";
import { FanMap } from "@/components/fan/fan-map";

export const metadata: Metadata = { title: "Hartă · NIBIRU" };

export default function FanMapPage() {
  return <FanMap />;
}
