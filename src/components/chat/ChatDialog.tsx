"use client";

import { Sheet, SheetContent, SheetHeader } from "@/components/ui/sheet";
import { ChatThread } from "./ChatThread";
import { ME, type ChatMessage } from "./chat-store";

interface ChatDialogProps {
  friendId: string | null;
  onOpenChange: (open: boolean) => void;
  onShowLocation?: (loc: NonNullable<ChatMessage["loc"]>, msg: ChatMessage) => void;
  getFriendPoint?: (id: string) => { x: number; y: number } | null;
}

export function ChatDialog({
  friendId,
  onOpenChange,
  onShowLocation,
  getFriendPoint,
}: ChatDialogProps) {
  return (
    <Sheet open={friendId !== null} onOpenChange={onOpenChange}>
      <SheetContent
        data-map-ui
        className="h-[min(80dvh,640px)] overflow-hidden p-0"
      >
        <SheetHeader title="Mesaje" className="shrink-0 border-b border-separator pb-3" />
        <div className="min-h-0 flex-1">
          {friendId && (
            <ChatThread
              threadId={friendId}
              viewer={ME.id}
              onShowLocation={onShowLocation}
              getFriendPoint={getFriendPoint}
            />
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
