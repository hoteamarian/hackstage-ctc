"use client";

import { Check, Gift } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { SponsorBadge } from "@/components/missions/SponsorBadge";
import { markPicked, usePass, type Order } from "@/components/pass/pass-store";
import { sponsorOf } from "@/components/catalog/catalog-store";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { dayTime } from "@/lib/format";
import { cn } from "@/lib/utils";

interface OrderQrDialogProps {
  order: Order | null;
  onClose: () => void;
}

export function OrderQrDialog({ order, onClose }: OrderQrDialogProps) {
  const { orders } = usePass();
  const liveOrder = order ? (orders.find((o) => o.id === order.id) ?? order) : null;
  const picked = liveOrder?.status === "picked";

  return (
    <Dialog
      open={liveOrder !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader className="items-center text-center">
          <DialogTitle className="text-h3">Arată codul la stand</DialogTitle>
        </DialogHeader>

        {liveOrder && (
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="relative flex items-center justify-center rounded-xl bg-white p-3">
              <div className={cn(picked && "opacity-30")}>
                <QRCodeSVG
                  value={`NIBIRU-FANPASS:${liveOrder.code}`}
                  size={200}
                  aria-label={`Cod QR pentru ${liveOrder.name}`}
                />
              </div>
              {picked && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-success px-3.5 py-1.5 text-sm font-semibold text-black shadow-sm">
                    <Check className="size-4 stroke-[2.5]" aria-hidden />
                    Ridicat
                  </span>
                </div>
              )}
            </div>

            <div>
              {liveOrder.kind === "voucher" && (
                <div className="mb-1.5 flex items-center justify-center gap-1.5">
                  {liveOrder.sponsorId && (
                    <SponsorBadge sponsor={sponsorOf(liveOrder.sponsorId)} size="sm" />
                  )}
                  <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-0.5 text-xs font-semibold text-foreground">
                    <Gift className="size-3.5" aria-hidden />
                    Voucher
                  </span>
                </div>
              )}
              <p className="text-h2 tracking-widest tabular-nums">{liveOrder.code}</p>
              <p className="mt-1 font-semibold">{liveOrder.name}</p>
              <p className="text-small text-muted-foreground">
                Ridici de la: {liveOrder.pickup}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">{dayTime(liveOrder.at)}</p>
            </div>
          </div>
        )}

        <DialogFooter>
          {liveOrder?.status === "ready" && (
            <Button
              type="button"
              variant="outline"
              size="default"
              onClick={() => markPicked(liveOrder.id)}
            >
              Marchează ridicat
            </Button>
          )}
          <Button type="button" variant="default" size="default" onClick={onClose}>
            Închide
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
