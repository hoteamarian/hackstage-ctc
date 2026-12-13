"use client";

import { useState } from "react";
import Link from "next/link";
import { PageShell } from "@/components/page-shell";
import { PageTitle } from "@/components/page-title";
import { usePass, type Order } from "@/components/pass/pass-store";
import { SHOP_CATEGORIES, SHOP_ITEMS, type ShopItem } from "@/data/shop";
import { num } from "@/lib/format";
import { BuyDialog } from "./BuyDialog";
import { OrderQrDialog } from "./OrderQrDialog";
import { ShopItemCard } from "./ShopItemCard";
import { FAN_ROUTES } from "@/components/nav";

export function ShopScreen({ className }: { className?: string } = {}) {
  const { coins, level, orders } = usePass();
  const [selectedItem, setSelectedItem] = useState<ShopItem | null>(null);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);

  const readyCount = orders.filter((o) => o.status === "ready").length;

  return (
    <PageShell className={className}>
      <PageTitle title="Shop" />

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-sm font-semibold tabular-nums">
          <span className="size-3 shrink-0 rounded-full bg-brand-gold" aria-hidden />
          <span>{num(coins)} Beach, Coins!</span>
        </div>

        <Link
          href={FAN_ROUTES.orders}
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
          Reducere Legend: −15%
        </p>
      )}

      <div className="mt-6 flex flex-col gap-10 lg:gap-12">
        {SHOP_CATEGORIES.map((category) => {
          const items = SHOP_ITEMS.filter((i) => i.category === category);
          return (
            <section key={category} aria-labelledby={`shop-cat-${category}`} className="flex flex-col gap-3">
              <h2 id={`shop-cat-${category}`} className="text-section">
                {category}
              </h2>
              <div className="grid gap-2.5 md:grid-cols-2 lg:grid-cols-3">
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
    </PageShell>
  );
}
