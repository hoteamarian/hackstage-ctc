"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { resetCatalog } from "@/components/catalog/catalog-store";
import { resetHuntProgress } from "@/components/pass/pass-store";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Segmented } from "@/components/ui/segmented";
import { HuntEditor } from "./HuntEditor";
import { MissionsTable } from "./MissionsTable";
import { SponsorsTable } from "./SponsorsTable";

type AdminTab = "missions" | "sponsors" | "hunt";

const TAB_OPTIONS: { value: AdminTab; label: string }[] = [
  { value: "missions", label: "Misiuni" },
  { value: "sponsors", label: "Sponsori" },
  { value: "hunt", label: "Treasure hunt" },
];

export function ContentAdmin() {
  const [tab, setTab] = useState<AdminTab>("missions");
  const [resetOpen, setResetOpen] = useState(false);
  const handleReset = () => {
    resetCatalog();
    resetHuntProgress();
    setResetOpen(false);
    toast("Datele demo au fost puse la loc");
  };

  return (
    <div className="mt-6 flex flex-col gap-8">
      <Segmented
        label="Conținut"
        options={TAB_OPTIONS}
        value={tab}
        onChange={setTab}
      />

      {tab === "missions" && <MissionsTable />}
      {tab === "sponsors" && <SponsorsTable />}
      {tab === "hunt" && <HuntEditor />}

      <div className="border-t border-separator pt-6">
        <Button
          type="button"
          variant="secondary"
          onClick={() => setResetOpen(true)}
        >
          <RotateCcw className="size-4" aria-hidden />
          Resetează la datele demo
        </Button>
      </div>

      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-h3">Resetează la datele demo</DialogTitle>
            <DialogDescription>
              Toate misiunile, sponsorii și hunt-ul revin la datele demo. Progresul fanilor la hunt se resetează.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setResetOpen(false)}
            >
              Anulează
            </Button>
            <Button type="button" variant="destructive" onClick={handleReset}>
              Resetează
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
