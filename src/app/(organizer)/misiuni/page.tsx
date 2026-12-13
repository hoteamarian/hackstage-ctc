import type { Metadata } from "next";
import { ContentAdmin } from "@/components/organizer/content/ContentAdmin";

export const metadata: Metadata = {
  title: "Misiuni și hunt · NIBIRU",
};

export default function OrganizerMissionsPage() {
  return (
    <>
      <h1 className="text-h1">Misiuni și hunt</h1>
      <p className="mt-2 text-small text-muted-foreground">
        Ce faci aici apare imediat în aplicația de fan deschisă în același browser.
      </p>
      <ContentAdmin />
    </>
  );
}
