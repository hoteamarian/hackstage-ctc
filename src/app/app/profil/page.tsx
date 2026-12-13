import type { Metadata } from "next";
import { ProfileScreen } from "@/components/profile/ProfileScreen";

export const metadata: Metadata = {
  title: "Profil · MY NIBIRU",
};

export default function ProfilePage() {
  return <ProfileScreen />;
}
