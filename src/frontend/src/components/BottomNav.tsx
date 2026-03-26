import { MessageSquare, User, Users } from "lucide-react";

interface Props {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const tabs = [
  { id: "chats", label: "Chats", icon: MessageSquare },
  { id: "contacts", label: "Contacts", icon: Users },
  { id: "profile", label: "Profile", icon: User },
];

export default function BottomNav({ activeTab, onTabChange }: Props) {
  return (
    <nav className="bg-wa-primary border-t border-white/10 flex-shrink-0">
      <div className="flex">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            data-ocid={`nav.${id}.tab`}
            onClick={() => onTabChange(id)}
            className={`flex-1 flex flex-col items-center py-3 gap-1 transition-colors ${
              activeTab === id
                ? "text-white"
                : "text-white/50 hover:text-white/80"
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-xs font-medium">{label}</span>
            {activeTab === id && (
              <span className="w-1 h-1 rounded-full bg-white block" />
            )}
          </button>
        ))}
      </div>
    </nav>
  );
}
