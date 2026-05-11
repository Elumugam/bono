import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "motion/react";

export type VoiceIndicatorState =
  | "idle"
  | "listening"
  | "processing"
  | "speaking";

interface VoiceIndicatorProps {
  state: VoiceIndicatorState;
  className?: string;
  showLabel?: boolean;
}

const LABELS: Record<VoiceIndicatorState, string> = {
  idle: "",
  listening: "Listening…",
  processing: "Processing…",
  speaking: "Speaking…",
};

function ListeningDots() {
  return (
    <div className="flex items-center gap-1" aria-hidden="true">
      <motion.span
        className="h-2 w-2 rounded-full bg-destructive"
        animate={{ y: [0, -5, 0], opacity: [0.6, 1, 0.6] }}
        transition={{
          duration: 0.8,
          repeat: Number.POSITIVE_INFINITY,
          delay: 0,
          ease: "easeInOut",
        }}
      />
      <motion.span
        className="h-2 w-2 rounded-full bg-destructive"
        animate={{ y: [0, -5, 0], opacity: [0.6, 1, 0.6] }}
        transition={{
          duration: 0.8,
          repeat: Number.POSITIVE_INFINITY,
          delay: 0.15,
          ease: "easeInOut",
        }}
      />
      <motion.span
        className="h-2 w-2 rounded-full bg-destructive"
        animate={{ y: [0, -5, 0], opacity: [0.6, 1, 0.6] }}
        transition={{
          duration: 0.8,
          repeat: Number.POSITIVE_INFINITY,
          delay: 0.3,
          ease: "easeInOut",
        }}
      />
    </div>
  );
}

function ProcessingSpinner() {
  return (
    <motion.span
      aria-hidden="true"
      className="inline-block h-4 w-4 rounded-full border-2 border-muted-foreground/30 border-t-accent"
      animate={{ rotate: 360 }}
      transition={{
        duration: 0.8,
        repeat: Number.POSITIVE_INFINITY,
        ease: "linear",
      }}
    />
  );
}

function SpeakingWave() {
  return (
    <div className="flex items-end gap-0.5 h-5" aria-hidden="true">
      <motion.span
        className="w-1 rounded-full bg-accent"
        style={{ height: 6 }}
        animate={{ scaleY: [1, 2.2, 0.8, 1.6, 1] }}
        transition={{
          duration: 0.9,
          repeat: Number.POSITIVE_INFINITY,
          delay: 0,
          ease: "easeInOut",
        }}
      />
      <motion.span
        className="w-1 rounded-full bg-accent"
        style={{ height: 10 }}
        animate={{ scaleY: [1, 2.2, 0.8, 1.6, 1] }}
        transition={{
          duration: 0.9,
          repeat: Number.POSITIVE_INFINITY,
          delay: 0.1,
          ease: "easeInOut",
        }}
      />
      <motion.span
        className="w-1 rounded-full bg-accent"
        style={{ height: 16 }}
        animate={{ scaleY: [1, 2.2, 0.8, 1.6, 1] }}
        transition={{
          duration: 0.9,
          repeat: Number.POSITIVE_INFINITY,
          delay: 0.2,
          ease: "easeInOut",
        }}
      />
      <motion.span
        className="w-1 rounded-full bg-accent"
        style={{ height: 10 }}
        animate={{ scaleY: [1, 2.2, 0.8, 1.6, 1] }}
        transition={{
          duration: 0.9,
          repeat: Number.POSITIVE_INFINITY,
          delay: 0.3,
          ease: "easeInOut",
        }}
      />
      <motion.span
        className="w-1 rounded-full bg-accent"
        style={{ height: 6 }}
        animate={{ scaleY: [1, 2.2, 0.8, 1.6, 1] }}
        transition={{
          duration: 0.9,
          repeat: Number.POSITIVE_INFINITY,
          delay: 0.4,
          ease: "easeInOut",
        }}
      />
    </div>
  );
}

export function VoiceIndicator({
  state,
  className,
  showLabel = true,
}: VoiceIndicatorProps) {
  if (state === "idle") return null;

  return (
    <AnimatePresence mode="wait">
      <motion.output
        key={state}
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.85 }}
        transition={{ duration: 0.2 }}
        aria-live="polite"
        aria-label={LABELS[state]}
        className={cn(
          "inline-flex items-center gap-2 rounded-full px-3 py-1.5",
          "border text-xs font-medium select-none m-0",
          state === "listening" &&
            "bg-destructive/10 border-destructive/30 text-destructive",
          state === "processing" &&
            "bg-muted border-border text-muted-foreground",
          state === "speaking" && "bg-accent/10 border-accent/30 text-accent",
          className,
        )}
      >
        {state === "listening" && <ListeningDots />}
        {state === "processing" && <ProcessingSpinner />}
        {state === "speaking" && <SpeakingWave />}
        {showLabel && <span className="leading-none">{LABELS[state]}</span>}
      </motion.output>
    </AnimatePresence>
  );
}
