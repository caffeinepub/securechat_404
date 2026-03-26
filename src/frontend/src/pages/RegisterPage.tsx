import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Lock } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function RegisterPage() {
  const [displayName, setDisplayName] = useState("");
  const { actor } = useActor();
  const { clear } = useInternetIdentity();
  const queryClient = useQueryClient();

  const { mutate: register, isPending } = useMutation({
    mutationFn: async (name: string) => {
      if (!actor) throw new Error("Not connected");
      await actor.register(name);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["callerProfile"] });
    },
    onError: (e) => {
      toast.error(e.message || "Registration failed");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = displayName.trim();
    if (name.length < 2) {
      toast.error("Display name must be at least 2 characters");
      return;
    }
    register(name);
  };

  return (
    <div className="min-h-screen landing-gradient flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-card p-8 w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-full bg-wa-primary/10 flex items-center justify-center mx-auto mb-3">
            <Lock className="w-8 h-8 text-wa-primary" />
          </div>
          <h1 className="text-xl font-bold text-foreground">
            Welcome to SecureChat
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Choose your display name to get started
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Input
              data-ocid="register.input"
              placeholder="Your display name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={32}
              autoFocus
              className="text-center text-base"
            />
          </div>
          <Button
            data-ocid="register.submit_button"
            type="submit"
            disabled={isPending || displayName.trim().length < 2}
            className="w-full bg-wa-primary hover:bg-wa-secondary text-white rounded-full"
          >
            {isPending ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : null}
            {isPending ? "Setting up..." : "Start Chatting"}
          </Button>
          <button
            type="button"
            onClick={() => clear()}
            className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Log out
          </button>
        </form>
      </div>
    </div>
  );
}
