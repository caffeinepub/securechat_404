import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, LogOut, Save } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Profile } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useSaveProfile } from "../hooks/useQueries";

interface Props {
  profile: Profile;
}

export default function ProfileTab({ profile }: Props) {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const { mutate: saveProfile, isPending } = useSaveProfile();
  const { clear, identity } = useInternetIdentity();

  const initials = profile.displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const name = displayName.trim();
    if (name.length < 2) {
      toast.error("Display name must be at least 2 characters");
      return;
    }
    saveProfile(name, {
      onSuccess: () => toast.success("Profile updated"),
      onError: (e) => toast.error(e.message),
    });
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="bg-wa-primary px-4 py-4 flex-shrink-0">
        <h1 className="text-white text-xl font-bold">Profile</h1>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-6">
        {/* Avatar */}
        <div className="flex flex-col items-center mb-8">
          <Avatar className="w-24 h-24 mb-3">
            <AvatarFallback className="bg-wa-primary text-white text-3xl font-bold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <p className="text-lg font-bold text-foreground">
            {profile.displayName}
          </p>
          {identity && (
            <p className="text-xs text-muted-foreground mt-1 font-mono">
              {identity.getPrincipal().toString().slice(0, 16)}...
            </p>
          )}
        </div>

        {/* Edit form */}
        <div className="bg-card rounded-2xl border border-border p-5 mb-4">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="displayName" className="text-sm font-medium">
                Display Name
              </Label>
              <Input
                id="displayName"
                data-ocid="profile.input"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={32}
                placeholder="Your display name"
              />
            </div>
            <Button
              data-ocid="profile.save_button"
              type="submit"
              disabled={isPending || displayName.trim() === profile.displayName}
              className="w-full bg-wa-primary hover:bg-wa-secondary text-white rounded-full"
            >
              {isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              {isPending ? "Saving..." : "Save Changes"}
            </Button>
          </form>
        </div>

        {/* Logout */}
        <Button
          data-ocid="profile.delete_button"
          variant="outline"
          onClick={() => clear()}
          className="w-full rounded-full border-destructive/50 text-destructive hover:bg-destructive/10"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Log Out
        </Button>
      </div>
    </div>
  );
}
