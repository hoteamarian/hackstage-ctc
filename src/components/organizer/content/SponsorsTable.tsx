"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import type { Sponsor } from "@/data/missions";
import {
  deleteSponsor,
  useCatalog,
} from "@/components/catalog/catalog-store";
import { getLocation } from "@/components/map/locations";
import { SponsorBadge } from "@/components/missions/SponsorBadge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { count, num } from "@/lib/format";
import { SponsorForm } from "./SponsorForm";

export function SponsorsTable() {
  const { sponsors, missions } = useCatalog();
  const [editing, setEditing] = useState<Sponsor | "new" | null>(null);

  const handleDelete = (sponsor: Sponsor) => {
    const res = deleteSponsor(sponsor.id);
    if (!res.ok) {
      toast.error(res.reason);
      return;
    }
    toast("Sponsorul a fost șters");
  };

  const rows = sponsors.map((sponsor) => {
    const missionCount = missions.filter((m) => m.sponsorId === sponsor.id).length;
    const standName = sponsor.standPlaceId
      ? (getLocation(sponsor.standPlaceId)?.name ?? sponsor.standPlaceId)
      : "Fără stand";

    return [
      <SponsorBadge key="badge" sponsor={sponsor} size="md" />,
      <span key="name" className="font-medium whitespace-nowrap">
        {sponsor.name}
      </span>,
      <span key="tagline" className="text-small text-muted-foreground">
        {sponsor.tagline || "—"}
      </span>,
      <span key="stand" className="text-sm whitespace-nowrap">
        {standName}
      </span>,
      num(missionCount),
      <div key="actions" className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setEditing(sponsor)}
        >
          Editează
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-danger-text"
          onClick={() => handleDelete(sponsor)}
        >
          Șterge
        </Button>
      </div>,
    ];
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-section tabular-nums">
          {count(sponsors.length, "sponsor", "sponsori")}
        </p>

        <Button
          type="button"
          variant="default"
          onClick={() => setEditing("new")}
        >
          <Plus className="size-4" aria-hidden />
          Adaugă sponsor
        </Button>
      </div>

      <DataTable
        head={["Insignă", "Nume", "Descriere scurtă", "Stand", "Misiuni", "Acțiuni"]}
        align={["left", "left", "left", "left", "right", "right"]}
        rows={rows}
      />

      <SponsorForm
        sponsor={editing}
        sponsors={sponsors}
        onClose={() => setEditing(null)}
      />
    </div>
  );
}
