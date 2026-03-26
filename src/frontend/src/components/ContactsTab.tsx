import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Users } from "lucide-react";
import { useState } from "react";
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

export default function ContactsTab({ onOpenChat }: Props) {
  const [search, setSearch] = useState("");
  const { data: contacts, isLoading } = useContacts();

  const filtered = (contacts ?? []).filter((c) =>
    c.displayName.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="flex flex-col h-full">
      <div className="bg-wa-primary px-4 py-4 flex-shrink-0">
        <h1 className="text-white text-xl font-bold">Contacts</h1>
      </div>

      <div className="px-4 py-3 bg-card border-b border-border flex-shrink-0">
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            data-ocid="contacts.search_input"
            placeholder="Search contacts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-muted border-none rounded-full"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex flex-col">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="flex items-center gap-3 px-4 py-3 border-b border-border"
              >
                <Skeleton className="w-12 h-12 rounded-full" />
                <Skeleton className="w-32 h-4" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div
            data-ocid="contacts.empty_state"
            className="flex flex-col items-center justify-center h-full gap-4 px-8 text-center"
          >
            <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center">
              <Users className="w-10 h-10 text-muted-foreground" />
            </div>
            <div>
              <p className="font-semibold text-foreground">
                {search ? "No contacts found" : "No other users yet"}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                {search
                  ? "Try a different search"
                  : "Invite friends to SecureChat!"}
              </p>
            </div>
          </div>
        ) : (
          filtered.map((contact, idx) => (
            <button
              key={contact.principal.toString()}
              type="button"
              data-ocid={`contacts.item.${idx + 1}`}
              onClick={() => onOpenChat(contact)}
              className="w-full flex items-center gap-3 px-4 py-3 border-b border-border hover:bg-muted/50 transition-colors text-left"
            >
              <Avatar className="w-12 h-12 flex-shrink-0">
                <AvatarFallback className="bg-wa-secondary text-white font-semibold">
                  {getInitials(contact.displayName)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="font-semibold text-foreground">
                  {contact.displayName}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Tap to message
                </p>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
