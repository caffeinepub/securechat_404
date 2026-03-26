import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueries } from "@tanstack/react-query";
import { MessageSquare } from "lucide-react";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useContacts } from "../hooks/useQueries";
import type { ContactInfo } from "./ChatApp";

interface Props {
  onOpenChat: (contact: ContactInfo) => void;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function formatTime(timestamp: bigint) {
  const ms = Number(timestamp / 1_000_000n);
  const date = new Date(ms);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  if (isToday) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}

export default function ChatsTab({ onOpenChat }: Props) {
  const { data: contacts, isLoading } = useContacts();
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  const messageQueries = useQueries({
    queries: (contacts ?? []).map((contact) => ({
      queryKey: ["messages", contact.principal.toString()],
      queryFn: async () => {
        if (!actor) return [];
        return actor.getMessages(contact.principal);
      },
      enabled: !!actor && !isFetching,
      refetchInterval: 3000,
      staleTime: 0,
    })),
  });

  if (isLoading) {
    return (
      <div className="flex flex-col h-full">
        <div className="bg-wa-primary px-4 py-4">
          <h1 className="text-white text-xl font-bold">Chats</h1>
        </div>
        <div className="flex-1 overflow-y-auto">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex items-center gap-3 px-4 py-3 border-b border-border"
            >
              <Skeleton className="w-12 h-12 rounded-full" />
              <div className="flex-1">
                <Skeleton className="w-24 h-3 mb-2" />
                <Skeleton className="w-40 h-3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const conversations = (contacts ?? [])
    .map((contact, i) => {
      const msgs = messageQueries[i]?.data ?? [];
      const lastMsg = msgs.length > 0 ? msgs[msgs.length - 1] : null;
      return { contact, lastMsg, msgCount: msgs.length };
    })
    .filter(({ msgCount }) => msgCount > 0)
    .sort((a, b) => {
      if (!a.lastMsg || !b.lastMsg) return 0;
      return Number(b.lastMsg.timestamp - a.lastMsg.timestamp);
    });

  const myPrincipal = identity?.getPrincipal().toString();

  return (
    <div className="flex flex-col h-full">
      <div className="bg-wa-primary px-4 py-4 flex-shrink-0">
        <h1 className="text-white text-xl font-bold">Chats</h1>
      </div>

      <div className="flex-1 overflow-y-auto">
        {conversations.length === 0 ? (
          <div
            data-ocid="chats.empty_state"
            className="flex flex-col items-center justify-center h-full gap-4 px-8 text-center"
          >
            <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center">
              <MessageSquare className="w-10 h-10 text-muted-foreground" />
            </div>
            <div>
              <p className="font-semibold text-foreground">
                No conversations yet
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Go to Contacts to start chatting
              </p>
            </div>
          </div>
        ) : (
          conversations.map(({ contact, lastMsg }, idx) => (
            <button
              key={contact.principal.toString()}
              type="button"
              data-ocid={`chats.item.${idx + 1}`}
              onClick={() => onOpenChat(contact)}
              className="w-full flex items-center gap-3 px-4 py-3 border-b border-border hover:bg-muted/50 transition-colors text-left"
            >
              <Avatar className="w-12 h-12 flex-shrink-0">
                <AvatarFallback className="bg-wa-secondary text-white font-semibold">
                  {getInitials(contact.displayName)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-foreground truncate">
                    {contact.displayName}
                  </span>
                  {lastMsg && (
                    <span className="text-xs text-muted-foreground flex-shrink-0 ml-2">
                      {formatTime(lastMsg.timestamp)}
                    </span>
                  )}
                </div>
                {lastMsg && (
                  <p className="text-sm text-muted-foreground truncate mt-0.5">
                    {lastMsg.sender.toString() === myPrincipal ? "You: " : ""}
                    {lastMsg.isMediaLocked
                      ? "🔒 Locked media"
                      : lastMsg.media
                        ? "📎 Media"
                        : (lastMsg.content ?? "")}
                  </p>
                )}
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
