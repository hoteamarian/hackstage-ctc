import type { Metadata } from "next";
import { MissionsScreen } from "@/components/missions/MissionsScreen";

export const metadata: Metadata = {
  title: "Treasure hunt · MY NIBIRU",
};

export default function HuntsPage() {
  return <MissionsScreen initialMode="hunt" />;
}
