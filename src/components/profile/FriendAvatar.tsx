import type { FriendTone } from "@/components/map/friends";
import { cn } from "@/lib/utils";

export const TONE_CLASS: Record<FriendTone, string> = {
  blue: "bg-brand-blue text-black",
  gold: "bg-brand-gold text-black",
  primary: "bg-primary text-primary-foreground",
  neutral: "bg-foreground text-background",
};

const SIZE_CLASS = {
  md: "size-10 text-sm",
  lg: "size-16 text-lg",
} as const;

interface FriendAvatarProps {
  initials: string;
  tone: FriendTone;
  size?: "md" | "lg";
  className?: string;
}

export function FriendAvatar({
  initials,
  tone,
  size = "md",
  className,
}: FriendAvatarProps) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full font-semibold",
        SIZE_CLASS[size],
        TONE_CLASS[tone],
        className,
      )}
    >
      {initials}
    </span>
  );
}
