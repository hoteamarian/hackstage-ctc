import type { Metadata } from "next";
import { HomeScreen } from "@/components/home/HomeScreen";

export const metadata: Metadata = {
  title: "Fan Pass · NIBIRU",
};

export default function Home() {
  return <HomeScreen />;
}
