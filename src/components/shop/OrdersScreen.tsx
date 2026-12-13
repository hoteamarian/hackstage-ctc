"use client";

import { useState } from "react";
import Link from "next/link";
import { Gift } from "lucide-react";
import { SponsorBadge } from "@/components/missions/SponsorBadge";
import { PageShell } from "@/components/page-shell";
import { PageTitle } from "@/components/page-title";
import { usePass, type Order } from "@/components/pass/pass-store";
import { Card } from "@/components/ui/card";
import { sponsorOf } from "@/components/catalog/catalog-store";
import { dayTime, num } from "@/lib/format";
import { OrderQrDialog } from "./OrderQrDialog";
import { FAN_ROUTES } from "@/components/nav";

export function OrdersScreen() {
  const { orders } = usePass();
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);

  const readyOrders = orders.filter((o) => o.status === "ready");
  const pickedOrders = orders.filter((o) => o.status === "picked");

  const renderList = (list: Order[]) => (
    <Card className="divide-y divide-separator overflow-hidden">
      {list.map((order) => (
        <button
          key={order.id}
          type="button"
          onClick={() => setActiveOrder(order)}
          className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors ui-hover:bg-muted outline-none ui-focus:ring-2 ui-focus:ring-ring"
        >
          {order.kind === "voucher" && order.sponsorId && (
            <SponsorBadge sponsor={sponsorOf(order.sponsorId)} size="sm" />
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{order.name}</p>
            <p className="mt-0.5 text-xs tabular-nums text-muted-foreground">
              {dayTime(order.at)}, cod {order.code}
            </p>
          </div>
          {order.kind === "voucher" ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-xs font-semibold text-foreground">
              <Gift className="size-3.5" aria-hidden />
              Voucher
            </span>
          ) : (
            <span className="shrink-0 text-sm font-semibold tabular-nums">
              −{num(order.price)} Beach, Coins!
            </span>
          )}
        </button>
      ))}
    </Card>
  );

  return (
    <PageShell>
      <Link
        href={FAN_ROUTES.shop}
        className="inline-flex min-h-11 items-center text-sm font-semibold text-muted-foreground transition-colors ui-hover:text-foreground"
      >
        ← Shop
      </Link>
      <PageTitle title="Comenzile mele" className="mt-1" />

      {orders.length === 0 ? (
        <Card className="mt-6 p-5 text-center lg:max-w-[480px]">
          <p className="text-small text-muted-foreground">Nu ai încă nicio comandă.</p>
          <Link
            href={FAN_ROUTES.shop}
            className="mt-4 inline-flex h-11 items-center justify-center rounded-full bg-primary px-5 text-[15px] font-semibold text-primary-foreground transition-colors ui-hover:bg-primary/85 ui-focus:ring-2 ui-focus:ring-ring"
          >
            Vezi shop-ul
          </Link>
        </Card>
      ) : (
        <div className="mt-6 flex flex-col gap-10 lg:grid lg:grid-cols-2 lg:items-start lg:gap-12">
          {readyOrders.length > 0 && (
            <section aria-labelledby="orders-ready-title" className="flex flex-col gap-3">
              <h2 id="orders-ready-title" className="text-section">
                De ridicat
              </h2>
              {renderList(readyOrders)}
            </section>
          )}

          {pickedOrders.length > 0 && (
            <section aria-labelledby="orders-picked-title" className="flex flex-col gap-3">
              <h2 id="orders-picked-title" className="text-section">
                Ridicate
              </h2>
              {renderList(pickedOrders)}
            </section>
          )}
        </div>
      )}

      <OrderQrDialog order={activeOrder} onClose={() => setActiveOrder(null)} />
    </PageShell>
  );
}
