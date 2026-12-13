"use client";

import { toast } from "sonner";
import friendPresets from "@/data/friend-presets.json";
import { ScanViewfinder } from "@/components/pass/ScanViewfinder";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { addRandomFriend, useAllFriends } from "./friends-store";

interface AddFriendDialogProps {
  open: boolean;
  onClose: () => void;
}

export function AddFriendDialog({ open, onClose }: AddFriendDialogProps) {
  const friends = useAllFriends();
  const addedCount = friends.filter((friend) => friend.source === "ticket").length;
  const allAdded = addedCount >= friendPresets.length;

  const handleSimulate = () => {
    const friend = addRandomFriend();
    if (!friend) return;
    toast(`${friend.name} e acum prietenul tău`);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader className="items-center text-center">
          <DialogTitle className="text-h3">Adaugă un prieten</DialogTitle>
          <DialogDescription>
            Scanează codul QR de pe biletul prietenului tău.
          </DialogDescription>
        </DialogHeader>

        <ScanViewfinder />

        {allAdded && (
          <p className="text-center text-small text-muted-foreground">
            Ai adăugat toți prietenii din demo
          </p>
        )}

        <DialogFooter className="sm:justify-center">
          <Button
            type="button"
            variant="default"
            size="default"
            className="w-full"
            disabled={allAdded}
            onClick={handleSimulate}
          >
            Simulează scanarea
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
