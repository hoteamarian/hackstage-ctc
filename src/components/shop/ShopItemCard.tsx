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
import { count, num } from "@/lib/format";
import { cn } from "@/lib/utils";
import { levelGate } from "./level-gate";

interface ShopItemCardProps {
  item: ShopItem;
  level: number;
  xp: number;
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

export function ShopItemCard({ item, level, xp, onSelect }: ShopItemCardProps) {
  const locked = item.minLevel !== null && item.minLevel > level;
  const gate = levelGate(item.minLevel, xp);
  const finalPrice = shopPrice(item, level);
  const discounted = finalPrice < item.price;

  return (
    <Card className="flex flex-col p-5">
      <IconCircle
        icon={locked ? Lock : ITEM_ICON[item.icon]}
        tone={locked ? "dark" : "pink"}
        size="md"
        className={locked ? "opacity-60" : undefined}
      />

      <div className="mt-3 flex-1">
        <p className="text-h3">{item.name}</p>
        <p className="mt-1 text-small text-muted-foreground">{item.description}</p>
        <p className="mt-1.5 text-xs text-muted-foreground">Ridici de la: {item.pickup}</p>

        {locked && gate && (
          <div className="mt-3 flex flex-col gap-1.5">
            <div
              role="progressbar"
              aria-label={`Progres spre nivelul ${gate.minLevel}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={gate.pct}
              className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
            >
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${gate.pct}%` }}
              />
            </div>
            <p className="text-xs tabular-nums text-muted-foreground">
              Mai ai {num(gate.xpNeeded)} XP: încă{" "}
              {count(gate.festivalsNeeded, "festival", "festivaluri")}
            </p>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 pt-1">
        <div className={cn("flex flex-col", locked && "opacity-60")}>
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
