import type { Metadata } from "next";
import { FanWallet } from "@/components/fan/wallet";

export const metadata: Metadata = { title: "Wallet · NIBIRU" };

export default function FanWalletPage() {
  return <FanWallet />;
}
