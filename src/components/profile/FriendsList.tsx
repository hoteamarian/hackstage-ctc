"use client";

import { useState } from "react";
import Link from "next/link";
import { UserPlus } from "lucide-react";
import { friendOnMap, friendProfile } from "@/components/nav";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { count } from "@/lib/format";
import { AddFriendDialog } from "./AddFriendDialog";
import { FriendAvatar } from "./FriendAvatar";
import { useAllFriends } from "./friends-store";

export function FriendsList() {
  const friends = useAllFriends();
  const [addOpen, setAddOpen] = useState(false);

  return (
    <section aria-labelledby="profile-friends-title" className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="profile-friends-title" className="text-section">
          Prieteni
        </h2>
        <span className="text-small tabular-nums text-muted-foreground">
          {count(friends.length, "prieten", "prieteni")}
        </span>
      </div>

      <Card className="divide-y divide-separator p-4">
        {friends.map((friend) => {
          const subtitle =
            friend.source === "map"
              ? friend.sharing
                ? "Își arată locația"
                : "Locația ascunsă"
              : friend.city
                ? `Adăugat prin bilet, din ${friend.city}`
                : "Adăugat prin bilet";

          return (
            <div
              key={friend.id}
              className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
            >
              <Link
                href={friendProfile(friend.id)}
                className="flex min-w-0 flex-1 items-center gap-3 rounded-md outline-none transition-opacity ui-hover:opacity-80 ui-focus:ring-2 ui-focus:ring-ring"
              >
                <FriendAvatar initials={friend.initials} tone={friend.tone} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{friend.name}</p>
                  <p className="text-xs text-muted-foreground">{subtitle}</p>
                </div>
              </Link>

              {friend.sharing && (
                <Link
                  href={friendOnMap(friend.id)}
                  className="shrink-0 text-xs font-semibold underline underline-offset-2 transition-colors outline-none ui-hover:text-muted-foreground ui-focus:ring-2 ui-focus:ring-ring"
                >
                  Arată pe hartă
                </Link>
              )}
            </div>
          );
        })}
      </Card>

      <div>
        <Button
          type="button"
          variant="secondary"
          size="default"
          onClick={() => setAddOpen(true)}
        >
          <UserPlus className="size-4" aria-hidden />
          Adaugă prieten
        </Button>
      </div>

      <AddFriendDialog open={addOpen} onClose={() => setAddOpen(false)} />
    </section>
  );
}
