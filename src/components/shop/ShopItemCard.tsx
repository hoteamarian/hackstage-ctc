"use client";

import {
  BadgePercent,
  BatteryCharging,
  Cap,
  Citrus,
  Coffee,
  CupSoda,
  Droplet,
  IceCreamCone,
  Lock,
  MicVocal,
  Pizza,
  Popcorn,
  Ribbon,
  Shirt,
  Sofa,
  type LucideIcon,
} from "lucide-react";
import { shopPrice, type ShopIcon, type ShopItem } from "@/data/shop";
import { IconCircle } from "@/components/icon-circle";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { num } from "@/lib/format";
import { cn } from "@/lib/utils";

interface ShopItemCardProps {
  item: ShopItem;
  level: number;
  onSelect: (item: ShopItem) => void;
}

const ITEM_ICON: Record<ShopIcon, LucideIcon> = {
  water: Droplet,
  soda: CupSoda,
  coffee: Coffee,
  lemonade: Citrus,
  chips: Popcorn,
  icecream: IceCreamCone,
  pizza: Pizza,
  discount: BadgePercent,
  powerbank: BatteryCharging,
  wristband: Ribbon,
  cap: Cap,
  tshirt: Shirt,
  stage: MicVocal,
  lounge: Sofa,
};

export function ShopItemCard({ item, level, onSelect }: ShopItemCardProps) {
  const locked = item.minLevel !== null && item.minLevel > level;
  const finalPrice = shopPrice(item, level);
  const discounted = finalPrice < item.price;

  return (
    <Card className={cn("flex flex-col p-5", locked && "opacity-60")}>
      <IconCircle
        icon={locked ? Lock : ITEM_ICON[item.icon]}
        tone={locked ? "dark" : "pink"}
        size="md"
      />

      <div className="mt-3 flex-1">
        <p className="text-h3">{item.name}</p>
        <p className="mt-1 text-small text-muted-foreground">{item.description}</p>
        <p className="mt-1.5 text-xs text-muted-foreground">Ridici de la: {item.pickup}</p>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 pt-1">
        <div className="flex flex-col">
          {discounted && (
            <span className="text-xs tabular-nums text-muted-foreground line-through">
              {num(item.price)}
            </span>
          )}
          <span className="text-sm font-bold tabular-nums">
            {num(finalPrice)} Beach, Coins!
          </span>
        </div>

        {locked ? (
          <span className="text-xs font-medium text-muted-foreground">
            De la nivelul {item.minLevel}
          </span>
        ) : (
          <Button type="button" variant="default" size="default" onClick={() => onSelect(item)}>
            Cumpără
          </Button>
        )}
      </div>
    </Card>
  );
}
