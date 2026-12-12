"use client";

import { cn } from "@/lib/utils";
import type { Friend, FriendTone } from "./friends";

export const FRIEND_TONE_CLASS: Record<FriendTone, string> = {
  blue: "bg-brand-blue text-black",
  gold: "bg-brand-gold text-black",
  primary: "bg-primary text-primary-foreground",
  neutral: "bg-foreground text-background",
};

interface FriendMarkerProps {
  friend: Friend;
  x: number;
  y: number;
  selected?: boolean;
  walking?: boolean;
  onClick?: () => void;
}

export function FriendMarker({
  friend,
  x,
  y,
  selected = false,
  walking = false,
  onClick,
}: FriendMarkerProps) {
  const classes = cn(
    "absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full border-2 border-background text-xs font-semibold select-none transition-transform duration-150",
    FRIEND_TONE_CLASS[friend.tone],
    selected
      ? "z-20 size-10 ring-2 ring-foreground"
      : "z-10 size-8 opacity-70",
    onClick ? "cursor-pointer ui-hover:opacity-100" : "cursor-default",
  );

  const content = (
    <>
      <span>{friend.initials}</span>
      {walking && (
        <span
          aria-hidden
          className="absolute -top-0.5 -right-0.5 size-2.5 animate-pulse rounded-full border border-background bg-success motion-reduce:animate-none"
        />
      )}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        data-map-ui
        aria-label={friend.name}
        aria-pressed={selected || undefined}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        style={{ left: `${x}%`, top: `${y}%` }}
        className={classes}
      >
        {content}
      </button>
    );
  }

  return (
    <span
      role="img"
      data-map-ui
      aria-label={friend.name}
      style={{ left: `${x}%`, top: `${y}%` }}
      className={classes}
    >
      {content}
    </span>
  );
}
