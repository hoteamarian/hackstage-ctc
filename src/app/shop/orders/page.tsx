import type { Metadata } from "next";
import { OrdersScreen } from "@/components/shop/OrdersScreen";

export const metadata: Metadata = {
  title: "Comenzile mele · Fan Pass · NIBIRU",
};

export default function OrdersPage() {
  return <OrdersScreen />;
}
