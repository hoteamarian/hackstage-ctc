"use client";

import { Lock } from "lucide-react";
import { shopPrice, type ShopItem } from "@/data/shop";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { num } from "@/lib/format";
import { cn } from "@/lib/utils";

interface ShopItemCardProps {
  item: ShopItem;
  level: number;
  onSelect: (item: ShopItem) => void;
}

export function ShopItemCard({ item, level, onSelect }: ShopItemCardProps) {
  const locked = item.minLevel !== null && item.minLevel > level;
  const finalPrice = shopPrice(item, level);
  const discounted = finalPrice < item.price;

  return (
    <Card className={cn("p-4", locked && "opacity-60")}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{item.name}</p>
          <p className="mt-0.5 text-small text-muted-foreground">{item.description}</p>
          <p className="mt-1.5 text-xs text-muted-foreground">Ridici la: {item.pickup}</p>
        </div>

        <div className="flex shrink-0 flex-col items-end text-right">
          {discounted && (
            <span className="text-xs tabular-nums text-muted-foreground line-through">
              {num(item.price)}
            </span>
          )}
          <span className="text-sm font-semibold tabular-nums">
            {num(finalPrice)} Beach, Coins!
          </span>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-end">
        {locked ? (
          <div className="flex min-h-11 items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Lock className="size-3.5" aria-hidden />
            <span>De la nivelul {item.minLevel}</span>
          </div>
        ) : (
          <Button type="button" variant="default" size="default" onClick={() => onSelect(item)}>
            Cumpără
          </Button>
        )}
      </div>
    </Card>
  );
}
