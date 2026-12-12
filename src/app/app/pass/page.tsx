import type { Metadata } from "next";
import { PassScreen } from "@/components/pass/PassScreen";

export const metadata: Metadata = {
  title: "Pass · Fan Pass · NIBIRU",
};

export default function PassPage() {
  return <PassScreen />;
}
