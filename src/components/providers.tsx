"use client";

import { MotionConfig } from "motion/react";
import { Toaster } from "sonner";
import { GlobalPing } from "@/components/ping/GlobalPing";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    // Every animation respects prefers-reduced-motion.
    <MotionConfig reducedMotion="user">
      {children}
      <GlobalPing />
      {/* Below the sticky header (demo band + 64 px), not on top of the navigation. */}
      <Toaster theme="light" position="top-center" offset={{ top: 96 }} mobileOffset={{ top: 88 }} richColors={false} toastOptions={{ className: "!rounded-lg !border-card-border !bg-card !text-foreground" }} />
    </MotionConfig>
  );
}
