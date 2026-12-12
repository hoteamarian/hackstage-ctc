"use client";

import Link from "next/link";
import { toast } from "sonner";
import { buyItem, type Order } from "@/components/pass/pass-store";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { shopPrice, type ShopItem } from "@/data/shop";
import { num } from "@/lib/format";
import { FAN_ROUTES } from "@/components/nav";

interface BuyDialogProps {
  item: ShopItem | null;
  coins: number;
  level: number;
  onClose: () => void;
  onBought: (order: Order) => void;
}

export function BuyDialog({ item, coins, level, onClose, onBought }: BuyDialogProps) {
  const price = item ? shopPrice(item, level) : 0;
  const enough = item !== null && coins >= price;
  const diff = item ? Math.max(0, price - coins) : 0;

  const handleBuy = () => {
    if (!item) return;
    const res = buyItem(item.id);
    if (res.ok) {
      onClose();
      toast(`Comandă gata: ${res.order.name}`);
      onBought(res.order);
    } else {
      toast.error(res.reason);
    }
  };

  return (
    <Dialog
      open={item !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-h3">{item?.name ?? ""}</DialogTitle>
          <DialogDescription>
            {item ? `Ridici de la: ${item.pickup}` : ""}
          </DialogDescription>
        </DialogHeader>

        {item && (
          <div className="flex flex-col gap-3 text-sm">
            {enough ? (
              <div className="flex flex-col gap-1">
                <p>Plătești {num(price)} Beach, Coins!</p>
                <p>Îți rămân {num(coins - price)} Beach, Coins!</p>
              </div>
            ) : (
              <>
                <p>Îți mai trebuie {num(diff)} Beach, Coins!</p>
                <Link
                  href={FAN_ROUTES.pass}
                  className="inline-flex h-11 items-center justify-center rounded-full border border-input bg-background px-5 text-[15px] font-semibold text-foreground transition-colors ui-hover:bg-muted ui-focus:ring-2 ui-focus:ring-ring"
                >
                  Vezi pass-ul
                </Link>
              </>
            )}
          </div>
        )}

        <DialogFooter>
          <Button type="button" variant="outline" size="default" onClick={onClose}>
            Anulează
          </Button>
          <Button
            type="button"
            variant="default"
            size="default"
            disabled={!enough}
            onClick={handleBuy}
          >
            Cumpără
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
