import type { Metadata } from "next";
import { ShopScreen } from "@/components/shop/ShopScreen";

export const metadata: Metadata = {
  title: "Shop · Fan Pass · NIBIRU",
};

export default function ShopPage() {
  return <ShopScreen />;
}
