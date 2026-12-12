"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { addPoints, resetPass } from "./pass-store";

export function PassDemoTools() {
  return (
    <Card className="border-0 bg-sand p-4">
      <h2 className="text-section">Demo</h2>
      <p className="mt-1 text-small text-muted-foreground">
        XP-ul vine din biletele scanate. Quest-urile dau Beach, Coins!.
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          type="button"
          variant="secondary"
          size="default"
          onClick={() => {
            addPoints("mission", 50, "Quest de test");
            toast("+50 Beach, Coins!");
          }}
        >
          +50 Beach, Coins!
        </Button>
        <Button
          type="button"
          variant="outline"
          size="default"
          onClick={() => {
            resetPass();
            toast("Pass resetat");
          }}
        >
          Resetează
        </Button>
      </div>
    </Card>
  );
}
