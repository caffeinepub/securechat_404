import type { Principal } from "@icp-sdk/core/principal";
import { useState } from "react";
import type { Profile } from "../backend";
import BottomNav from "./BottomNav";
import ChatView from "./ChatView";
import ChatsTab from "./ChatsTab";
import ContactsTab from "./ContactsTab";
import ProfileTab from "./ProfileTab";

type Tab = "chats" | "contacts" | "profile";

interface Props {
  profile: Profile;
}

export interface ContactInfo {
  principal: Principal;
  displayName: string;
}

export default function ChatApp({ profile }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>("chats");
  const [chatContact, setChatContact] = useState<ContactInfo | null>(null);

  const openChat = (contact: ContactInfo) => {
    setChatContact(contact);
  };

  const closeChat = () => {
    setChatContact(null);
  };

  if (chatContact) {
    return <ChatView contact={chatContact} onBack={closeChat} />;
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Content area */}
      <div className="flex-1 overflow-hidden">
        {activeTab === "chats" && <ChatsTab onOpenChat={openChat} />}
        {activeTab === "contacts" && <ContactsTab onOpenChat={openChat} />}
        {activeTab === "profile" && <ProfileTab profile={profile} />}
      </div>

      {/* Bottom nav */}
      <BottomNav
        activeTab={activeTab}
        onTabChange={(tab) => setActiveTab(tab as Tab)}
      />
    </div>
  );
}
