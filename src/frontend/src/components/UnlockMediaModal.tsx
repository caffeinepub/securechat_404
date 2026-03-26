import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Delete, Loader2, Lock } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useVerifyPin } from "../hooks/useQueries";

interface Props {
  messageId: bigint;
  onUnlocked: (mediaUrl: string) => void;
  onClose: () => void;
}

const NUMPAD_KEYS = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "",
  "0",
  "del",
];

export default function UnlockMediaModal({
  messageId,
  onUnlocked,
  onClose,
}: Props) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);
  const { mutate: verifyPin, isPending } = useVerifyPin();

  const handleDigit = (digit: string) => {
    if (digit === "del") {
      setPin((p) => p.slice(0, -1));
      setError(false);
      return;
    }
    if (pin.length >= 4) return;
    const next = pin + digit;
    setPin(next);
    setError(false);
  };

  const handleUnlock = () => {
    if (pin.length !== 4) {
      toast.error("Please enter the 4-digit PIN");
      return;
    }
    verifyPin(
      { messageId, pin },
      {
        onSuccess: (isValid) => {
          if (isValid) {
            onUnlocked("unlocked");
          } else {
            setError(true);
            setPin("");
            toast.error("Incorrect PIN. Please try again.");
          }
        },
        onError: (e) => {
          toast.error(e.message);
          setPin("");
        },
      },
    );
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        data-ocid="unlock.dialog"
        className="w-80 max-w-[90vw] rounded-2xl p-0 overflow-hidden border-0"
      >
        <DialogHeader className="px-6 pt-6 pb-4 text-center">
          <div className="w-12 h-12 rounded-full bg-wa-primary/10 flex items-center justify-center mx-auto mb-3">
            <Lock className="w-6 h-6 text-wa-primary" aria-hidden="true" />
          </div>
          <DialogTitle className="text-base font-bold text-center">
            Unlock Media
          </DialogTitle>
          <p className="text-sm text-muted-foreground text-center mt-1">
            Enter 4-digit PIN to view this media
          </p>
        </DialogHeader>

        {/* PIN display */}
        <div className="px-6 pb-4">
          <div className="flex gap-3 justify-center mb-1">
            {([0, 1, 2, 3] as const).map((i) => (
              <div
                key={i}
                className={`w-12 h-14 rounded-xl border-2 flex items-center justify-center transition-colors ${
                  error
                    ? "border-destructive bg-destructive/5"
                    : pin.length > i
                      ? "border-wa-primary bg-wa-primary/5"
                      : "border-border bg-muted/50"
                }`}
              >
                <span className="text-2xl font-bold text-foreground">
                  {pin[i] ? "•" : ""}
                </span>
              </div>
            ))}
          </div>
          {error && (
            <p
              data-ocid="unlock.error_state"
              className="text-xs text-destructive text-center mt-2"
            >
              Incorrect PIN. Try again.
            </p>
          )}
        </div>

        {/* Numpad */}
        <div className="px-4 pb-4 grid grid-cols-3 gap-2">
          {NUMPAD_KEYS.map((key) => (
            <button
              key={key === "" ? "empty" : key}
              type="button"
              onClick={() => key && handleDigit(key)}
              disabled={!key || isPending}
              aria-label={
                key === "del" ? "Delete" : key === "" ? undefined : key
              }
              className={`h-12 rounded-xl text-lg font-semibold transition-colors ${
                !key
                  ? "invisible"
                  : key === "del"
                    ? "bg-muted hover:bg-muted/80 text-muted-foreground flex items-center justify-center"
                    : "bg-muted hover:bg-wa-primary/10 hover:text-wa-primary text-foreground"
              }`}
            >
              {key === "del" ? (
                <Delete className="w-5 h-5 mx-auto" aria-hidden="true" />
              ) : (
                key
              )}
            </button>
          ))}
        </div>

        {/* Actions */}
        <div className="flex gap-3 px-4 pb-6">
          <Button
            data-ocid="unlock.cancel_button"
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isPending}
            className="flex-1 rounded-xl"
          >
            Cancel
          </Button>
          <Button
            data-ocid="unlock.confirm_button"
            type="button"
            onClick={handleUnlock}
            disabled={pin.length !== 4 || isPending}
            className="flex-1 rounded-xl bg-wa-primary hover:bg-wa-secondary text-white"
          >
            {isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              "Unlock"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
