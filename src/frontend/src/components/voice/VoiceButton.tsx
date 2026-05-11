import { cn } from "@/lib/utils";
import { Loader2, Mic, MicOff } from "lucide-react";
import { motion } from "motion/react";

type VoiceButtonSize = "sm" | "md" | "lg";

interface VoiceButtonProps {
  isListening: boolean;
  isProcessing: boolean;
  disabled?: boolean;
  onClick: () => void;
  size?: VoiceButtonSize;
  className?: string;
  "aria-label"?: string;
}

const sizeMap: Record<VoiceButtonSize, { btn: string; icon: number }> = {
  sm: { btn: "h-8 w-8", icon: 14 },
  md: { btn: "h-10 w-10", icon: 18 },
  lg: { btn: "h-12 w-12", icon: 22 },
};

export function VoiceButton({
  isListening,
  isProcessing,
  disabled = false,
  onClick,
  size = "md",
  className,
  "aria-label": ariaLabel,
}: VoiceButtonProps) {
  const { btn, icon } = sizeMap[size];

  const label =
    ariaLabel ??
    (isListening
      ? "Stop recording"
      : isProcessing
        ? "Processing voice"
        : "Start voice input");

  const baseClasses = cn(
    "relative inline-flex items-center justify-center rounded-full",
    "border transition-all duration-200 focus-visible:outline-none",
    "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
    btn,
    className,
  );

  if (isProcessing) {
    return (
      <button
        type="button"
        disabled
        aria-label="Processing voice"
        className={cn(
          baseClasses,
          "bg-muted border-border text-muted-foreground cursor-not-allowed",
        )}
      >
        <Loader2 size={icon} className="animate-spin" />
      </button>
    );
  }

  if (isListening) {
    return (
      <motion.button
        type="button"
        onClick={onClick}
        aria-label={label}
        aria-pressed={true}
        disabled={disabled}
        className={cn(
          baseClasses,
          "bg-destructive border-destructive text-destructive-foreground",
          "hover:bg-destructive/90 shadow-md",
          disabled && "opacity-50 cursor-not-allowed",
        )}
        whileTap={{ scale: 0.92 }}
      >
        {/* Pulse ring animation */}
        <motion.span
          className="absolute inset-0 rounded-full bg-destructive/40"
          animate={{ scale: [1, 1.6, 1], opacity: [0.6, 0, 0.6] }}
          transition={{
            duration: 1.5,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
          aria-hidden="true"
        />
        <MicOff size={icon} />
      </motion.button>
    );
  }

  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={false}
      disabled={disabled}
      className={cn(
        baseClasses,
        "bg-card border-border text-foreground",
        "hover:bg-accent hover:text-accent-foreground hover:border-accent",
        "shadow-sm hover:shadow-md",
        disabled && "opacity-50 cursor-not-allowed pointer-events-none",
      )}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.92 }}
    >
      <Mic size={icon} />
    </motion.button>
  );
}
