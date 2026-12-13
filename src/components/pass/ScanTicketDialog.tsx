"use client";

import { toast } from "sonner";
import { FESTIVALS } from "@/data/festivals";
import type { PassLevel } from "@/data/pass";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { num } from "@/lib/format";
import { ScanViewfinder } from "./ScanViewfinder";
import { scanNextTicket, usePass } from "./pass-store";

interface ScanTicketDialogProps {
  open: boolean;
  onClose: () => void;
  onLevelUp: (level: PassLevel) => void;
}

export function ScanTicketDialog({ open, onClose, onLevelUp }: ScanTicketDialogProps) {
  const { tickets } = usePass();
  const allScanned = FESTIVALS.every((f) =>
    tickets.some((t) => t.festivalId === f.id && t.scannedAt !== null),
  );

  const handleSimulate = () => {
    const res = scanNextTicket();
    if (!res) return;
    toast(`${res.festival.name} a fost adăugat la evenimentele tale: +${num(res.xp)} XP`);
    onClose();
    if (res.levelUp) {
      onLevelUp(res.levelUp);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader className="items-center text-center">
          <DialogTitle className="text-h3">Scanează biletul</DialogTitle>
          <DialogDescription>Îndreaptă camera spre codul QR de pe bilet.</DialogDescription>
        </DialogHeader>

        <ScanViewfinder />

        {allScanned && (
          <p className="text-center text-small text-muted-foreground">
            Ai scanat toate biletele din demo
          </p>
        )}

        <DialogFooter className="sm:justify-center">
          <Button
            type="button"
            variant="default"
            size="default"
            className="w-full"
            disabled={allScanned}
            onClick={handleSimulate}
          >
            Simulează scanarea
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
