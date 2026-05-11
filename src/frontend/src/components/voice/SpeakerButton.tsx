import { cn } from "@/lib/utils";
import { Volume2, VolumeX } from "lucide-react";
import { motion } from "motion/react";

interface SpeakerButtonProps {
  isSpeaking: boolean;
  onClick: () => void;
  text?: string;
  className?: string;
  size?: "sm" | "md";
}

export function SpeakerButton({
  isSpeaking,
  onClick,
  text,
  className,
  size = "sm",
}: SpeakerButtonProps) {
  const iconSize = size === "sm" ? 14 : 18;
  const btnSize = size === "sm" ? "h-7 w-7" : "h-9 w-9";
  const label = isSpeaking ? "Stop voice" : text ? "Play voice" : "Play voice";

  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex items-center justify-center rounded-full",
        "border transition-all duration-200",
        "focus-visible:outline-none focus-visible:ring-2",
        "focus-visible:ring-ring focus-visible:ring-offset-1",
        btnSize,
        isSpeaking
          ? "bg-accent/15 border-accent text-accent hover:bg-accent/25"
          : "bg-transparent border-border/60 text-muted-foreground hover:bg-muted hover:text-foreground hover:border-border",
        className,
      )}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.9 }}
    >
      {isSpeaking ? (
        <motion.span
          animate={{ scale: [1, 1.15, 1] }}
          transition={{
            duration: 0.7,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
          aria-hidden="true"
          className="inline-flex"
        >
          <VolumeX size={iconSize} />
        </motion.span>
      ) : (
        <Volume2 size={iconSize} />
      )}
    </motion.button>
  );
}
