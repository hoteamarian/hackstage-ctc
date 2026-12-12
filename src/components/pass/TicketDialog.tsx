"use client";

import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import type { Festival } from "@/data/festivals";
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
import { dateRange, dayTime, num } from "@/lib/format";
import { TrophyTicket } from "./TrophyTicket";
import { buyTicket, scanTicket, usePass } from "./pass-store";

interface TicketDialogProps {
  festival: Festival | null;
  onClose: () => void;
  onLevelUp: (level: PassLevel) => void;
}

export function TicketDialog({ festival, onClose, onLevelUp }: TicketDialogProps) {
  const { tickets } = usePass();
  const ticket = festival
    ? (tickets.find((t) => t.festivalId === festival.id) ?? null)
    : null;

  const isScanned = ticket !== null && ticket.scannedAt !== null;
  const isBought = ticket !== null && ticket.scannedAt === null;

  const handleScan = () => {
    if (!festival) return;
    const res = scanTicket(festival.id);
    if (!res) return;
    toast(`Trofeu ${festival.name}: +${num(res.xp)} XP`);
    if (res.levelUp) {
      onClose();
      onLevelUp(res.levelUp);
    }
  };

  return (
    <Dialog
      open={festival !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader className="items-center text-center">
          <DialogTitle className="text-h3">{festival?.name ?? ""}</DialogTitle>
          <DialogDescription>
            {festival ? (
              <>
                <span className="block">{dateRange(festival.startDate, festival.endDate)}</span>
                <span className="block">+{num(festival.xp)} XP la scanarea biletului</span>
              </>
            ) : (
              ""
            )}
          </DialogDescription>
        </DialogHeader>

        {festival && !ticket && (
          <div className="flex flex-col items-center gap-3 text-center">
            <TrophyTicket festival={festival} state="locked" size="lg" />
            <p className="text-sm font-medium">
              {festival.priceLei !== null
                ? `${festival.ticketName}: ${num(festival.priceLei)} lei`
                : festival.ticketName}
            </p>
            <Button
              type="button"
              variant="default"
              size="default"
              className="w-full"
              onClick={() => buyTicket(festival.id)}
            >
              Cumpără bilet
            </Button>
          </div>
        )}

        {festival && isBought && ticket && (
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="rounded-xl bg-white p-3">
              <QRCodeSVG
                value={`NIBIRU-TICKET:${ticket.code}`}
                size={200}
                aria-label={`Cod QR bilet ${festival.name}`}
              />
            </div>
            <p className="text-h2 tracking-widest tabular-nums">{ticket.code}</p>
            <Button
              type="button"
              variant="default"
              size="default"
              className="w-full"
              onClick={handleScan}
            >
              Scanează biletul
            </Button>
          </div>
        )}

        {festival && isScanned && ticket && (
          <>
            <div className="flex flex-col items-center gap-2 text-center">
              <TrophyTicket festival={festival} state="earned" size="lg" />
              <p className="mt-1 text-sm font-semibold tabular-nums">
                Bilet scanat: +{num(festival.xp)} XP
              </p>
              {ticket.scannedAt !== null && ticket.scannedAt > 0 && (
                <p className="text-xs text-muted-foreground">{dayTime(ticket.scannedAt)}</p>
              )}
            </div>
            <DialogFooter className="sm:justify-center">
              <Button
                type="button"
                variant="default"
                size="default"
                className="w-full"
                onClick={onClose}
              >
                Închide
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
