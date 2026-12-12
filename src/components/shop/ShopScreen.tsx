"use client";

import { useState } from "react";
import Link from "next/link";
import { usePass, type Order } from "@/components/pass/pass-store";
import { SHOP_CATEGORIES, SHOP_ITEMS, type ShopItem } from "@/data/shop";
import { num } from "@/lib/format";
import { cn } from "@/lib/utils";
import { BuyDialog } from "./BuyDialog";
import { OrderQrDialog } from "./OrderQrDialog";
import { ShopItemCard } from "./ShopItemCard";

export function ShopScreen({ className }: { className?: string } = {}) {
  const { coins, level, orders } = usePass();
  const [selectedItem, setSelectedItem] = useState<ShopItem | null>(null);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);

  const readyCount = orders.filter((o) => o.status === "ready").length;

  return (
    <div className={cn("mx-auto w-full max-w-[480px] px-4 py-6", className)}>
      <h1 className="text-h1">Shop</h1>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-sm font-semibold tabular-nums">
          <span className="size-3 shrink-0 rounded-full bg-brand-gold" aria-hidden />
          <span>{num(coins)} Beach, Coins!</span>
        </div>

        <Link
          href="/shop/orders"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-input bg-background px-4 text-sm font-semibold text-foreground transition-colors ui-hover:bg-muted ui-focus:ring-2 ui-focus:ring-ring"
        >
          <span>Comenzile mele</span>
          {readyCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-bold tabular-nums text-primary-foreground">
              {readyCount}
            </span>
          )}
        </Link>
      </div>

      {level.level >= 10 && (
        <p className="mt-2 text-small font-medium text-muted-foreground">
          Ești Legend: −15% la tot shop-ul.
        </p>
      )}

      <div className="mt-6 flex flex-col gap-6">
        {SHOP_CATEGORIES.map((category) => {
          const items = SHOP_ITEMS.filter((i) => i.category === category);
          return (
            <section key={category} aria-labelledby={`shop-cat-${category}`} className="flex flex-col gap-3">
              <h2 id={`shop-cat-${category}`} className="text-h3">
                {category}
              </h2>
              <div className="flex flex-col gap-2.5">
                {items.map((item) => (
                  <ShopItemCard
                    key={item.id}
                    item={item}
                    level={level.level}
                    onSelect={setSelectedItem}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <BuyDialog
        item={selectedItem}
        coins={coins}
        level={level.level}
        onClose={() => setSelectedItem(null)}
        onBought={(order) => setActiveOrder(order)}
      />

      <OrderQrDialog order={activeOrder} onClose={() => setActiveOrder(null)} />
    </div>
  );
}
