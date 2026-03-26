import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Camera, Image, Lock, Paperclip, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ExternalBlob } from "../backend";
import type { Message } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useMessages, useSendMessage } from "../hooks/useQueries";
import CameraModal from "./CameraModal";
import type { ContactInfo } from "./ChatApp";
import UnlockMediaModal from "./UnlockMediaModal";

interface Props {
  contact: ContactInfo;
  onBack: () => void;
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
  return new Date(ms).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function PinInputRow({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const ref0 = useRef<HTMLInputElement>(null);
  const ref1 = useRef<HTMLInputElement>(null);
  const ref2 = useRef<HTMLInputElement>(null);
  const ref3 = useRef<HTMLInputElement>(null);
  const refs = [ref0, ref1, ref2, ref3];

  const handleDigit = (idx: number, digit: string) => {
    if (!/^[0-9]$/.test(digit)) return;
    const arr = value.split("").slice(0, 4);
    arr[idx] = digit;
    const next = arr.join("");
    onChange(next);
    if (idx < 3) refs[idx + 1].current?.focus();
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace") {
      const arr = value.split("").slice(0, 4);
      arr[idx] = "";
      onChange(arr.join(""));
      if (idx > 0) refs[idx - 1].current?.focus();
    }
  };

  return (
    <div className="flex gap-2 justify-center">
      {([0, 1, 2, 3] as const).map((i) => (
        <input
          key={i}
          ref={refs[i]}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={value[i] ?? ""}
          onChange={(e) => handleDigit(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          className="w-12 h-14 text-center text-xl font-bold border-2 border-border rounded-xl focus:border-wa-primary focus:outline-none bg-card"
        />
      ))}
    </div>
  );
}

function MediaBubble({
  message,
  isSent,
}: {
  message: Message;
  isSent: boolean;
}) {
  const [unlocking, setUnlocking] = useState(false);
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);

  if (message.isMediaLocked && !mediaUrl) {
    return (
      <>
        {!unlocking && (
          <button
            type="button"
            onClick={() => setUnlocking(true)}
            onKeyDown={(e) => e.key === "Enter" && setUnlocking(true)}
            className={`w-48 h-32 rounded-xl overflow-hidden relative flex-shrink-0 ${
              isSent ? "self-end" : "self-start"
            }`}
          >
            <div className="absolute inset-0 bg-gray-700 flex flex-col items-center justify-center gap-2 text-white">
              <Lock className="w-8 h-8" aria-hidden="true" />
              <span className="text-xs font-medium">Locked Media</span>
              <span className="text-xs opacity-70">Tap to unlock</span>
            </div>
          </button>
        )}
        {unlocking && (
          <UnlockMediaModal
            messageId={message.id}
            onUnlocked={(url) => {
              setMediaUrl(url);
              setUnlocking(false);
            }}
            onClose={() => setUnlocking(false)}
          />
        )}
      </>
    );
  }

  if (mediaUrl && message.media) {
    return (
      <img
        src={message.media.getDirectURL()}
        alt="Unlocked media"
        className={`w-48 h-32 object-cover rounded-xl ${
          isSent ? "self-end" : "self-start"
        }`}
      />
    );
  }

  if (!message.isMediaLocked && message.media) {
    return (
      <img
        src={message.media.getDirectURL()}
        alt="Media"
        className={`w-48 h-32 object-cover rounded-xl ${
          isSent ? "self-end" : "self-start"
        }`}
      />
    );
  }

  return null;
}

export default function ChatView({ contact, onBack }: Props) {
  const { identity } = useInternetIdentity();
  const { data: messages, isLoading } = useMessages(contact.principal);
  const { mutate: sendMsg, isPending: isSending } = useSendMessage();
  const [text, setText] = useState("");
  const [lockMedia, setLockMedia] = useState(false);
  const [pin, setPin] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showMediaOptions, setShowMediaOptions] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const prevLengthRef = useRef(0);

  useEffect(() => {
    const len = messages?.length ?? 0;
    if (len !== prevLengthRef.current) {
      prevLengthRef.current = len;
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  });

  const myPrincipal = identity?.getPrincipal().toString();

  const handleSend = async () => {
    const trimmed = text.trim();
    if (!trimmed && !selectedFile) return;
    if (lockMedia && pin.length !== 4) {
      toast.error("Please enter a 4-digit PIN");
      return;
    }

    let mediaBlob: ExternalBlob | undefined;
    if (selectedFile) {
      const bytes = new Uint8Array(await selectedFile.arrayBuffer());
      mediaBlob = ExternalBlob.fromBytes(bytes);
    }

    sendMsg(
      {
        recipient: contact.principal,
        content: trimmed || undefined,
        media: mediaBlob,
        isMediaLocked: lockMedia && !!mediaBlob,
        mediaPinHash: lockMedia && mediaBlob ? pin : undefined,
      },
      {
        onSuccess: () => {
          setText("");
          setSelectedFile(null);
          setLockMedia(false);
          setPin("");
          setShowMediaOptions(false);
        },
        onError: (e) => toast.error(e.message),
      },
    );
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setShowMediaOptions(true);
    }
    e.target.value = "";
  };

  const toggleLock = () => {
    setLockMedia((prev) => !prev);
    setPin("");
  };

  const clearMedia = () => {
    setSelectedFile(null);
    setShowMediaOptions(false);
    setLockMedia(false);
    setPin("");
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <div className="bg-wa-primary px-3 py-3 flex items-center gap-3 flex-shrink-0">
        <button
          type="button"
          data-ocid="chat.back_button"
          onClick={onBack}
          className="text-white p-1 -ml-1 hover:bg-white/10 rounded-full transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <Avatar className="w-9 h-9 flex-shrink-0">
          <AvatarFallback className="bg-white/20 text-white font-semibold text-sm">
            {getInitials(contact.displayName)}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="text-white font-semibold truncate">
            {contact.displayName}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto chat-bg px-4 py-4">
        {isLoading ? (
          <div data-ocid="chat.loading_state" className="flex flex-col gap-3">
            {[1, 2, 3].map((i) => (
              <Skeleton
                key={i}
                className={`h-10 w-40 rounded-xl ${i % 2 === 0 ? "self-end" : "self-start"}`}
              />
            ))}
          </div>
        ) : messages && messages.length > 0 ? (
          <div className="flex flex-col gap-2">
            {messages.map((msg, idx) => {
              const isSent = msg.sender.toString() === myPrincipal;
              return (
                <div
                  key={msg.id.toString()}
                  data-ocid={`chat.item.${idx + 1}`}
                  className={`flex ${isSent ? "justify-end" : "justify-start"}`}
                >
                  {msg.media ? (
                    <MediaBubble message={msg} isSent={isSent} />
                  ) : (
                    <div
                      className={`max-w-xs rounded-xl px-3 py-2 shadow-xs ${
                        isSent
                          ? "bg-wa-sent text-gray-800"
                          : "bg-white text-gray-800"
                      }`}
                    >
                      <p className="text-sm">{msg.content}</p>
                      <p className="text-xs text-gray-500 text-right mt-0.5">
                        {formatTime(msg.timestamp)}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>
        ) : (
          <div
            data-ocid="chat.empty_state"
            className="flex flex-col items-center justify-center h-full gap-2 text-center"
          >
            <p className="text-sm text-muted-foreground">No messages yet</p>
            <p className="text-xs text-muted-foreground">
              Say hello to {contact.displayName}!
            </p>
          </div>
        )}
      </div>

      {/* Media options panel */}
      {showMediaOptions && selectedFile && (
        <div className="bg-card border-t border-border px-4 py-3 flex-shrink-0">
          <div className="flex items-center gap-3 mb-3">
            <Image
              className="w-5 h-5 text-muted-foreground"
              aria-hidden="true"
            />
            <span className="text-sm text-foreground truncate flex-1">
              {selectedFile.name}
            </span>
            <button
              type="button"
              aria-label="Remove selected file"
              onClick={clearMedia}
              className="text-muted-foreground hover:text-foreground"
            >
              ✕
            </button>
          </div>

          <div className="flex items-center gap-3 cursor-pointer mb-3">
            <button
              type="button"
              role="switch"
              aria-checked={lockMedia}
              aria-label="Lock this media with PIN"
              onClick={toggleLock}
              onKeyDown={(e) => e.key === "Enter" && toggleLock()}
              className={`w-11 h-6 rounded-full transition-colors relative flex-shrink-0 ${
                lockMedia ? "bg-wa-primary" : "bg-muted"
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow absolute top-0.5 transition-transform ${
                  lockMedia ? "translate-x-5" : "translate-x-0.5"
                }`}
              />
            </button>
            <div className="flex items-center gap-1.5">
              <Lock
                className="w-4 h-4 text-muted-foreground"
                aria-hidden="true"
              />
              <span className="text-sm text-foreground">
                Lock this media with PIN
              </span>
            </div>
          </div>

          {lockMedia && (
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground text-center">
                Enter 4-digit PIN for this media
              </p>
              <PinInputRow value={pin} onChange={setPin} />
            </div>
          )}
        </div>
      )}

      {/* Composer */}
      <div className="bg-card border-t border-border px-3 py-3 flex items-center gap-2 flex-shrink-0">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          className="hidden"
          onChange={handleFileSelect}
        />
        <button
          type="button"
          data-ocid="chat.upload_button"
          aria-label="Attach file"
          onClick={() => fileInputRef.current?.click()}
          className="text-muted-foreground hover:text-foreground p-2 rounded-full hover:bg-muted transition-colors"
        >
          <Paperclip className="w-5 h-5" />
        </button>
        <button
          type="button"
          data-ocid="chat.open_modal_button"
          aria-label="Take photo"
          onClick={() => setShowCamera(true)}
          className="text-muted-foreground hover:text-foreground p-2 rounded-full hover:bg-muted transition-colors"
        >
          <Camera className="w-5 h-5" />
        </button>
        <input
          data-ocid="chat.input"
          type="text"
          placeholder="Type a message"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
          className="flex-1 bg-muted rounded-full px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
        <Button
          data-ocid="chat.submit_button"
          type="button"
          onClick={handleSend}
          disabled={
            isSending ||
            (!text.trim() && !selectedFile) ||
            (lockMedia && pin.length !== 4)
          }
          size="icon"
          className="w-10 h-10 rounded-full bg-wa-primary hover:bg-wa-secondary flex-shrink-0"
        >
          {isSending ? (
            <svg
              className="w-4 h-4 animate-spin"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="white"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="white"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
          ) : (
            <Send className="w-4 h-4 text-white" />
          )}
        </Button>
      </div>

      {/* Camera modal */}
      {showCamera && (
        <CameraModal
          onPhotoCapture={(file) => {
            setSelectedFile(file);
            setShowMediaOptions(true);
            setShowCamera(false);
          }}
          onClose={() => setShowCamera(false)}
        />
      )}
    </div>
  );
}
