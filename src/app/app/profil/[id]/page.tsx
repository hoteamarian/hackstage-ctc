import type { Metadata } from "next";
import { FriendProfileScreen } from "@/components/profile/FriendProfileScreen";

export const metadata: Metadata = {
  title: "Prieten · Fan Pass · NIBIRU",
};

export default async function FriendPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <FriendProfileScreen id={decodeURIComponent(id)} />;
}
