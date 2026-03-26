import { Button } from "@/components/ui/button";
import { ChevronRight, Lock, MessageSquare, Shield } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const PIN_PREVIEW = [
  { id: "p1", filled: true },
  { id: "p2", filled: true },
  { id: "p3", filled: false },
  { id: "p4", filled: false },
];

function ChatMockup() {
  return (
    <div className="relative w-full max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-card overflow-hidden border border-white/20">
        <div className="bg-gray-100 px-4 py-2 flex items-center gap-2">
          <div className="flex gap-1.5" aria-hidden="true">
            <div className="w-3 h-3 rounded-full bg-red-400" />
            <div className="w-3 h-3 rounded-full bg-yellow-400" />
            <div className="w-3 h-3 rounded-full bg-green-400" />
          </div>
          <div className="flex-1 bg-white rounded-full px-3 py-0.5 text-xs text-gray-400 text-center">
            securechat.app
          </div>
        </div>

        <div className="flex h-72 sm:h-80" aria-hidden="true">
          <div className="w-16 sm:w-20 bg-wa-primary flex flex-col items-center py-4 gap-4">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              <MessageSquare className="w-4 h-4 text-white" />
            </div>
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-4 h-4 text-white/60"
                aria-hidden="true"
              >
                <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
              </svg>
            </div>
          </div>

          <div className="w-32 sm:w-44 border-r border-gray-100 flex flex-col">
            <div className="px-2 py-2">
              <div className="bg-gray-100 rounded-full px-2 py-1 flex items-center gap-1">
                <svg
                  viewBox="0 0 24 24"
                  className="w-3 h-3 text-gray-400 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.35-4.35" />
                </svg>
                <span className="text-xs text-gray-400">Search</span>
              </div>
            </div>
            {[
              {
                name: "Sarah K.",
                msg: "Is it ready?",
                time: "10:42",
                unread: 2,
                online: true,
              },
              {
                name: "Alex M.",
                msg: "Sure, see you!",
                time: "09:15",
                unread: 0,
                online: false,
              },
              {
                name: "Team",
                msg: "Photo shared",
                time: "Tue",
                unread: 0,
                online: true,
              },
            ].map((chat) => (
              <div
                key={chat.name}
                className={`flex items-center gap-2 px-2 py-2 ${chat.name === "Sarah K." ? "bg-gray-50" : ""}`}
              >
                <div className="relative flex-shrink-0">
                  <div className="w-7 h-7 rounded-full bg-wa-secondary flex items-center justify-center">
                    <span className="text-white text-xs font-semibold">
                      {chat.name[0]}
                    </span>
                  </div>
                  {chat.online && (
                    <div className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-wa-green border border-white" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-800 truncate">
                      {chat.name}
                    </span>
                    <span className="text-xs text-gray-400 flex-shrink-0">
                      {chat.time}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 truncate">{chat.msg}</p>
                </div>
                {chat.unread > 0 && (
                  <span className="w-4 h-4 rounded-full bg-wa-green text-white text-xs flex items-center justify-center flex-shrink-0">
                    {chat.unread}
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="flex-1 flex flex-col">
            <div className="bg-wa-primary px-3 py-2 flex items-center gap-2">
              <div className="relative">
                <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
                  <span className="text-white text-xs font-semibold">S</span>
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-wa-green border border-white" />
              </div>
              <div className="flex-1">
                <p className="text-white text-xs font-semibold">Sarah K.</p>
                <p className="text-white/60 text-xs">online</p>
              </div>
            </div>
            <div className="flex-1 chat-bg px-2 py-2 flex flex-col gap-1 overflow-hidden">
              <div className="self-start bg-white rounded-lg px-2 py-1 text-xs text-gray-700 shadow-xs max-w-24">
                Hey! Got the file?
              </div>
              <div className="self-end bg-wa-sent rounded-lg px-2 py-1 text-xs text-gray-700 shadow-xs max-w-24">
                Yep, one sec!
              </div>
              <div className="self-end w-24 h-14 rounded-lg overflow-hidden relative shadow-xs bg-gray-700 flex items-center justify-center">
                <div className="flex flex-col items-center gap-0.5 text-white">
                  <Lock className="w-4 h-4" />
                  <span className="text-white text-xs">Locked</span>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 px-2 py-1.5 flex items-center gap-1.5">
              <div className="flex-1 bg-white rounded-full px-2 py-1 text-xs text-gray-400 border border-gray-200">
                Type a message
              </div>
              <div className="w-6 h-6 rounded-full bg-wa-green flex items-center justify-center">
                <svg
                  viewBox="0 0 24 24"
                  fill="white"
                  className="w-3 h-3"
                  aria-hidden="true"
                >
                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.6, duration: 0.5, ease: "easeOut" }}
        className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-48 sm:w-56 bg-white rounded-2xl shadow-card border border-gray-100 p-4"
        aria-hidden="true"
      >
        <div className="text-center mb-3">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-1.5">
            <Lock className="w-4 h-4 text-wa-primary" />
          </div>
          <p className="text-xs font-semibold text-gray-800">Unlock Media</p>
          <p className="text-xs text-gray-500 mt-0.5">Enter 4-digit PIN</p>
        </div>
        <div className="flex gap-2 justify-center">
          {PIN_PREVIEW.map(({ id, filled }) => (
            <div
              key={id}
              className="w-9 h-10 rounded-lg border-2 border-gray-200 flex items-center justify-center bg-gray-50"
            >
              <span className="text-lg font-bold text-gray-800">
                {filled ? "•" : ""}
              </span>
            </div>
          ))}
        </div>
        <div className="flex gap-2 mt-3">
          <button
            type="button"
            className="flex-1 py-1.5 text-xs font-medium text-gray-500 bg-gray-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            type="button"
            className="flex-1 py-1.5 text-xs font-medium text-white bg-wa-primary rounded-lg"
          >
            Unlock
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export default function LandingPage() {
  const { login, isLoggingIn, isInitializing } = useInternetIdentity();

  // Buttons should only be active once the auth client is fully initialized
  const isDisabled = isInitializing || isLoggingIn;

  function getLoginLabel() {
    if (isInitializing) return "Loading...";
    if (isLoggingIn) return "Connecting...";
    return "Log In";
  }

  function getHeroLabel() {
    if (isInitializing) return "Loading...";
    if (isLoggingIn) return "Connecting...";
    return "Start Chatting Now";
  }

  return (
    <div className="min-h-screen bg-background">
      <nav className="landing-gradient sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center"
            aria-hidden="true"
          >
            <Lock className="w-4 h-4 text-white" />
          </div>
          <span className="text-white font-bold text-lg">SecureChat</span>
        </div>
        <div className="hidden md:flex items-center gap-6">
          {["Home", "Features", "Security", "Support"].map((item, i) => (
            <button
              key={item}
              type="button"
              className={`text-sm text-white/80 hover:text-white transition-colors ${i === 0 ? "border-b border-emerald-400 text-white" : ""}`}
            >
              {item}
            </button>
          ))}
        </div>
        <Button
          data-ocid="nav.primary_button"
          type="button"
          onClick={() => login()}
          disabled={isDisabled}
          className="bg-white text-wa-primary hover:bg-white/90 rounded-full px-5 text-sm font-semibold disabled:opacity-60"
        >
          {getLoginLabel()}
        </Button>
      </nav>

      <section className="landing-gradient pb-32 pt-16 px-6 relative overflow-hidden">
        <div
          className="absolute top-10 right-10 w-64 h-64 opacity-5"
          aria-hidden="true"
        >
          <svg viewBox="0 0 100 100" fill="white">
            <title>Decorative bubble</title>
            <path d="M50 5C25.1 5 5 25.1 5 50s20.1 45 45 45c8.5 0 16.5-2.4 23.3-6.5L85 95l-3.5-12.5C86 75.5 95 63.2 95 50 95 25.1 74.9 5 50 5z" />
          </svg>
        </div>
        <div
          className="absolute bottom-20 right-32 w-40 h-40 opacity-5"
          aria-hidden="true"
        >
          <svg viewBox="0 0 100 100" fill="white">
            <title>Decorative bubble</title>
            <path d="M50 5C25.1 5 5 25.1 5 50s20.1 45 45 45c8.5 0 16.5-2.4 23.3-6.5L85 95l-3.5-12.5C86 75.5 95 63.2 95 50 95 25.1 74.9 5 50 5z" />
          </svg>
        </div>

        <div className="max-w-6xl mx-auto">
          <div className="max-w-xl mb-16">
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-4xl sm:text-5xl font-extrabold text-white leading-tight mb-4"
            >
              Private Messaging,
              <br />
              <span className="text-emerald-400">Truly Secure</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="text-base text-white/70 mb-8 leading-relaxed"
            >
              End-to-end encrypted messaging with PIN-protected media sharing.
              Your conversations and files stay private — always.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-wrap gap-3"
            >
              <Button
                data-ocid="hero.primary_button"
                type="button"
                onClick={() => login()}
                disabled={isDisabled}
                className="bg-white text-wa-primary hover:bg-white/90 rounded-full px-6 py-2.5 font-semibold text-sm disabled:opacity-60"
              >
                {getHeroLabel()}
                {!isDisabled && <ChevronRight className="w-4 h-4 ml-1" />}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="rounded-full px-6 py-2.5 font-semibold text-sm border-white/30 text-white bg-white/5 hover:bg-white/10"
              >
                Learn More
              </Button>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <ChatMockup />
          </motion.div>
        </div>
      </section>

      <section className="bg-background px-6 py-20 mt-16">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-center text-foreground mb-12">
            Built for Security
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              {
                icon: Lock,
                title: "PIN-Protected Media",
                desc: "Set a 4-digit PIN on any image or video. Recipients must enter it every time — no caching.",
              },
              {
                icon: Shield,
                title: "Internet Identity",
                desc: "Login with Internet Identity — no passwords to steal, no email to leak.",
              },
              {
                icon: MessageSquare,
                title: "Private 1-on-1 Chat",
                desc: "Messages are stored on the Internet Computer — decentralized and censorship-resistant.",
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="bg-card rounded-2xl p-6 border border-border shadow-xs text-center"
              >
                <div className="w-12 h-12 rounded-xl bg-wa-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Icon
                    className="w-6 h-6 text-wa-primary"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="font-semibold text-foreground mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="landing-gradient px-6 py-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-white/60" aria-hidden="true" />
            <span className="text-white font-semibold">SecureChat</span>
          </div>
          <div className="flex gap-4 text-sm text-white/60">
            {["About", "Privacy", "Legal", "Contact"].map((l) => (
              <button
                key={l}
                type="button"
                className="hover:text-white transition-colors"
              >
                {l}
              </button>
            ))}
          </div>
          <p className="text-white/40 text-xs">
            © {new Date().getFullYear()}. Built with love using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-white/70"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
