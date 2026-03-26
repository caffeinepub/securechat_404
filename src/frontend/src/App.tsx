import { Toaster } from "@/components/ui/sonner";
import { useQuery } from "@tanstack/react-query";
import ChatApp from "./components/ChatApp";
import { useActor } from "./hooks/useActor";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import LandingPage from "./pages/LandingPage";
import RegisterPage from "./pages/RegisterPage";

function AppContent() {
  const { identity, isInitializing } = useInternetIdentity();
  const { actor } = useActor();

  const { data: profile, isLoading: isProfileLoading } = useQuery({
    queryKey: ["callerProfile", identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor || !identity) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !!identity,
  });

  // Show login page when not authenticated, still initializing, actor not ready, or profile loading
  if (isInitializing || !identity || !actor || isProfileLoading) {
    return <LandingPage />;
  }

  if (!profile) {
    return <RegisterPage />;
  }

  return <ChatApp profile={profile} />;
}

export default function App() {
  return (
    <>
      <AppContent />
      <Toaster />
    </>
  );
}
