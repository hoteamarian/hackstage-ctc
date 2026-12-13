"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { VALIDATION_LABEL, type Mission } from "@/data/missions";
import {
  deleteMission,
  setMissionPaused,
  sponsorOf,
  useCatalog,
} from "@/components/catalog/catalog-store";
import {
  PHASE_LABEL,
  phaseOf,
  scheduleLabel,
  type MissionPhase,
} from "@/components/catalog/mission-schedule";
import { getLocation } from "@/components/map/locations";
import { SponsorBadge } from "@/components/missions/SponsorBadge";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { count, num } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useFestival } from "@/store/festival";
import { MissionForm } from "./MissionForm";

const PHASE_BADGE_CLASS: Record<MissionPhase, string> = {
  active: "rounded-full bg-success/15 px-2 py-0.5 text-success-text",
  upcoming: "rounded-full bg-muted px-2 py-0.5 text-muted-foreground",
  ended: "text-muted-foreground",
  paused: "rounded-full bg-brand-gold/20 px-2 py-0.5 text-foreground",
};

export function MissionsTable() {
  const { missions, sponsors } = useCatalog();
  const minute = useFestival((s) => s.minute);
  const [sponsorFilter, setSponsorFilter] = useState("all");
  const [editing, setEditing] = useState<Mission | "new" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Mission | null>(null);


  const filtered =
    sponsorFilter === "all"
      ? missions
      : missions.filter((mission) => mission.sponsorId === sponsorFilter);

  const rows = filtered.map((mission) => {
    const sponsor = sponsorOf(mission.sponsorId);
    const placeName = getLocation(mission.placeId)?.name ?? mission.placeId;
    const phase = phaseOf(mission, minute);
    return [
      <div key="title" className="min-w-44">
        <p className="font-medium">{mission.title}</p>
        <p className="text-xs text-muted-foreground">{placeName}</p>
      </div>,
      <div key="sponsor" className="flex items-center gap-2 whitespace-nowrap">
        <SponsorBadge sponsor={sponsor} size="sm" />
        <span className="text-sm">{sponsor.name}</span>
      </div>,
      <span key="validation" className="text-sm whitespace-nowrap">
        {VALIDATION_LABEL[mission.validation]}
      </span>,
      <div key="schedule" className="flex flex-col items-start gap-1 whitespace-nowrap">
        <span className="text-sm">{scheduleLabel(mission)}</span>
        <span className={cn("inline-flex text-[11px] font-semibold", PHASE_BADGE_CLASS[phase])}>
          {PHASE_LABEL[phase]}
        </span>
      </div>,
      num(mission.coins),
      <span key="adult" className="text-sm text-muted-foreground">
        {mission.adultOnly ? "Da" : ""}
      </span>,
      <div key="actions" className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setMissionPaused(mission.id, !mission.paused);
            toast(mission.paused ? "Misiunea a pornit" : "Misiunea e pe pauză");
          }}
        >
          {mission.paused ? "Pornește" : "Pauză"}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setEditing(mission);
          }}
        >
          Editează
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-danger-text"
          onClick={() => setConfirmDelete(mission)}
        >
          Șterge
        </Button>
      </div>,
    ];
  });

  const handleConfirmDelete = () => {
    if (!confirmDelete) return;
    deleteMission(confirmDelete.id);
    toast("Misiunea a fost ștearsă");
    setConfirmDelete(null);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-section tabular-nums">
            {count(filtered.length, "misiune", "misiuni")}
          </p>
          <select
            aria-label="Filtrează după sponsor"
            value={sponsorFilter}
            onChange={(e) => setSponsorFilter(e.target.value)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors duration-150 ui-focus:border-ring ui-focus:ring-2 ui-focus:ring-ring"
          >
            <option value="all">Toți sponsorii</option>
            {sponsors.map((sponsor) => (
              <option key={sponsor.id} value={sponsor.id}>
                {sponsor.name}
              </option>
            ))}
          </select>
        </div>

        <Button
          type="button"
          variant="default"
          onClick={() => {
            setEditing("new");
          }}
        >
          <Plus className="size-4" aria-hidden />
          Adaugă misiune
        </Button>
      </div>

      {filtered.length === 0 ? (
        <p className="py-6 text-small text-muted-foreground">
          Nicio misiune pentru sponsorul ales.
        </p>
      ) : (
        <DataTable
          head={["Misiune", "Sponsor", "Validare", "Program", "Beach, Coins!", "18+", "Acțiuni"]}
          align={["left", "left", "left", "left", "right", "left", "right"]}
          rows={rows}
        />
      )}

      <MissionForm
        mission={editing}
        sponsors={sponsors}
        onClose={() => {
          setEditing(null);
        }}
      />

      <Dialog
        open={confirmDelete !== null}
        onOpenChange={(open) => {
          if (!open) setConfirmDelete(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-h3">
              Ștergi misiunea „{confirmDelete?.title}”?
            </DialogTitle>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmDelete(null)}
            >
              Anulează
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmDelete}
            >
              Șterge
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
