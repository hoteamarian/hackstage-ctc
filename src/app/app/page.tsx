import type { Metadata } from "next";
import { HomeScreen } from "@/components/home/HomeScreen";

export const metadata: Metadata = {
  title: "Fan Pass · NIBIRU",
};

/** /app opens on Acasă: the level, the missions, the hunt, the trophies, the orders. */
export default function FanHome() {
  return <HomeScreen />;
}
