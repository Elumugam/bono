import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SpeakerButton } from "@/components/voice/SpeakerButton";
import { VoiceIndicator } from "@/components/voice/VoiceIndicator";
import { useVoice } from "@/hooks/use-voice";
import type { VoiceLanguage } from "@/hooks/use-voice";
import { apiEscalateChatbotCase } from "@/lib/api";
import { useAuthStore } from "@/lib/auth-store";
import { useI18n } from "@/lib/i18n";
import { formatLegalResponse, getLegalResponse } from "@/lib/legal-engine";
import type { ChatbotMessage } from "@/types";
import {
  AlertCircle,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Info,
  Keyboard,
  Mic,
  MicOff,
  RefreshCcw,
  Send,
  ShieldAlert,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatTime(ts: number, lang: "en" | "ta") {
  return new Date(ts).toLocaleTimeString(lang === "ta" ? "ta-IN" : "en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function generateSessionId() {
  return `voice-session-${Date.now()}`;
}

// ─── Error types ──────────────────────────────────────────────────────────────

type VoiceError =
  | "permission_denied"
  | "no_speech"
  | "network_error"
  | "unsupported_language"
  | "generic"
  | null;

// ─── WaveAnimation (speaking indicator) ──────────────────────────────────────

function WaveAnimation({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <div className="flex items-end gap-[3px] h-6" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <span
          key={i}
          className="w-1 rounded-full bg-accent"
          style={{
            height: active ? undefined : "4px",
            animation: active ? "voice-wave 1.1s ease-in-out infinite" : "none",
            animationDelay: `${i * 0.13}s`,
          }}
        />
      ))}
    </div>
  );
}

// ─── ConversationItem ─────────────────────────────────────────────────────────

interface ConversationItemProps {
  msg: ChatbotMessage;
  lang: "en" | "ta";
  speakerEnabled: boolean;
  speakingMsgId: string | null;
  isSpeaking: boolean;
  onSpeak: (id: string, text: string) => void;
  onStopSpeak: () => void;
  index: number;
}

function ConversationItem({
  msg,
  lang,
  speakerEnabled,
  speakingMsgId,
  isSpeaking,
  onSpeak,
  onStopSpeak,
  index,
}: ConversationItemProps) {
  const isThisSpeaking = speakingMsgId === msg.id && isSpeaking;
  const isUser = msg.role === "user";
  const isTa = lang === "ta";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`flex flex-col ${isUser ? "items-end" : "items-start"} gap-1`}
      data-ocid={`voice_chat.message.item.${index}`}
    >
      <span className="text-[10px] text-muted-foreground px-1">
        {isUser ? (isTa ? "நீங்கள்" : "You") : "BONO"} ·{" "}
        {formatTime(msg.createdAt, lang)}
      </span>

      <div
        className={`flex items-end gap-2 max-w-[85%] ${isUser ? "flex-row-reverse" : "flex-row"}`}
      >
        <div
          className={`w-2 h-2 rounded-full flex-shrink-0 mb-2 ${
            isUser ? "bg-primary" : "bg-accent"
          }`}
          aria-hidden="true"
        />

        <div className="flex flex-col gap-1 min-w-0">
          <div
            className={`${isUser ? "chatbot-message-user" : "chatbot-message-bot"} ${isTa ? "text-tamil" : ""} break-words`}
          >
            {msg.isVoice && (
              <div className="flex items-center gap-1 mb-1 opacity-60">
                <Mic className="w-3 h-3" />
                <span className="text-xs">{isTa ? "குரல்" : "voice"}</span>
              </div>
            )}
            <p className="text-sm leading-relaxed whitespace-pre-line">
              {msg.content}
            </p>
            {msg.disclaimer && (
              <p className="text-[10px] mt-1.5 opacity-60 italic">
                {isTa
                  ? "இது பொதுவான சட்ட தகவல் மட்டுமே."
                  : "This is general legal information, not professional legal advice."}
              </p>
            )}
          </div>

          {!isUser && speakerEnabled && (
            <div className="flex items-center gap-1.5 pl-1">
              <SpeakerButton
                isSpeaking={isThisSpeaking}
                text={msg.content}
                onClick={() =>
                  isThisSpeaking ? onStopSpeak() : onSpeak(msg.id, msg.content)
                }
                size="sm"
              />
              {isThisSpeaking && (
                <span className="text-xs text-accent animate-pulse">
                  {isTa ? "பேசுகிறது…" : "Speaking…"}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// ─── ErrorBanner ──────────────────────────────────────────────────────────────

interface ErrorBannerProps {
  errorType: VoiceError;
  lang: "en" | "ta";
  onRetry: () => void;
  onUseText: () => void;
  onDismiss: () => void;
}

function ErrorBanner({
  errorType,
  lang,
  onRetry,
  onUseText,
  onDismiss,
}: ErrorBannerProps) {
  if (!errorType) return null;
  const isTa = lang === "ta";

  const content: Record<
    NonNullable<VoiceError>,
    {
      icon: React.ReactNode;
      msg: string;
      msgTa: string;
      tip?: string;
      tipTa?: string;
    }
  > = {
    permission_denied: {
      icon: <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />,
      msg: "Microphone access denied. Open browser settings → Site Permissions → Allow Microphone.",
      msgTa:
        "மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது. உலாவி அமைப்புகள் → தள அனுமதிகள் → மைக்ரோஃபோன் அனுமதிக்கவும்.",
      tip: "Look for a microphone icon in your browser's address bar.",
      tipTa: "உலாவியின் முகவரி பட்டியில் மைக்ரோஃபோன் ஐகான் பாருங்கள்.",
    },
    no_speech: {
      icon: <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />,
      msg: "No speech detected. Speak clearly into your microphone and try again.",
      msgTa: "பேச்சு கண்டறியவில்லை. மைக்ரோஃபோனில் தெளிவாக பேசி மீண்டும் முயற்சிக்கவும்.",
    },
    network_error: {
      icon: <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />,
      msg: "Connection error. Check your internet connection and try again.",
      msgTa: "இணைப்பு பிழை. உங்கள் இணைய இணைப்பை சரிபார்க்கவும்.",
    },
    unsupported_language: {
      icon: <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />,
      msg: "Tamil voice recognition may not be fully supported in this browser. Try Google Chrome for best results.",
      msgTa:
        "இந்த உலாவியில் தமிழ் குரல் ஆதரவு இல்லாமல் இருக்கலாம். Google Chrome பயன்படுத்தவும்.",
    },
    generic: {
      icon: <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />,
      msg: "Voice recognition error. Please try again.",
      msgTa: "குரல் பிழை. மீண்டும் முயற்சிக்கவும்.",
    },
  };

  const { icon, msg, msgTa, tip, tipTa } = content[errorType];
  const showRetry = errorType !== "permission_denied";
  const showUseText =
    errorType === "permission_denied" || errorType === "no_speech";

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="flex items-start gap-2 px-4 py-3 bg-destructive/10 border-b border-destructive/20 text-destructive"
      data-ocid="voice_chat.error_state"
      role="alert"
    >
      {icon}
      <div className="flex-1 min-w-0">
        <p className={`text-xs leading-relaxed ${isTa ? "text-tamil" : ""}`}>
          {isTa ? msgTa : msg}
        </p>
        {(tip || tipTa) && (
          <p
            className={`text-[10px] mt-1 opacity-75 ${isTa ? "text-tamil" : ""}`}
          >
            {isTa ? tipTa : tip}
          </p>
        )}
      </div>
      <div className="flex items-center gap-1.5 flex-shrink-0 mt-0.5">
        {showRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="text-xs font-semibold underline underline-offset-2 hover:opacity-80 transition-smooth"
            data-ocid="voice_chat.error_retry_button"
          >
            {isTa ? "மீண்டும்" : "Retry"}
          </button>
        )}
        {showUseText && (
          <button
            type="button"
            onClick={onUseText}
            className="text-xs font-semibold underline underline-offset-2 hover:opacity-80 transition-smooth flex items-center gap-0.5"
            data-ocid="voice_chat.use_text_button"
          >
            <Keyboard className="w-3 h-3" />
            {isTa ? "உரை" : "Use text"}
          </button>
        )}
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss error"
          className="p-0.5 rounded hover:bg-destructive/20 transition-smooth"
          data-ocid="voice_chat.error_dismiss_button"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </motion.div>
  );
}

// ─── DisclaimerBar ────────────────────────────────────────────────────────────

interface DisclaimerBarProps {
  lang: "en" | "ta";
  onDismiss: () => void;
}

function DisclaimerBar({ lang, onDismiss }: DisclaimerBarProps) {
  const isTa = lang === "ta";
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      className="flex items-center gap-2 px-4 py-2 bg-accent/10 border-b border-accent/20 text-accent"
      data-ocid="voice_chat.disclaimer_bar"
    >
      <Info className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
      <p className={`text-xs flex-1 leading-snug ${isTa ? "text-tamil" : ""}`}>
        {isTa
          ? "இது பொதுவான சட்ட தகவல் மட்டுமே, தொழில்முறை சட்ட ஆலோசனை அல்ல."
          : "This is general legal information, not professional legal advice."}
      </p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss disclaimer"
        className="p-1 min-w-[28px] min-h-[28px] flex items-center justify-center rounded hover:bg-accent/20 transition-smooth flex-shrink-0"
        data-ocid="voice_chat.disclaimer_close_button"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </motion.div>
  );
}

// ─── EscalateModal ────────────────────────────────────────────────────────────

interface EscalateModalProps {
  lang: "en" | "ta";
  isOpen: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

function EscalateModal({
  lang,
  isOpen,
  isSubmitting,
  onClose,
  onConfirm,
}: EscalateModalProps) {
  const isTa = lang === "ta";
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 flex items-center justify-center p-4 bg-foreground/20 backdrop-blur-sm"
      style={{ zIndex: "var(--z-modal)" }}
      data-ocid="voice_chat.escalate.dialog"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-card border border-border rounded-xl shadow-modal max-w-sm w-full p-6"
      >
        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center flex-shrink-0">
            <ShieldAlert className="w-5 h-5 text-destructive" />
          </div>
          <div>
            <h3
              className={`font-semibold text-foreground mb-1 ${isTa ? "text-tamil" : ""}`}
            >
              {isTa ? "நிர்வாகிக்கு அனுப்பு" : "Escalate to Admin"}
            </h3>
            <p
              className={`text-sm text-muted-foreground ${isTa ? "text-tamil" : ""}`}
            >
              {isTa
                ? "உங்கள் முழு உரையாடல் வரலாறும் நிர்வாகிக்கு அனுப்பப்படும். தொடரவா?"
                : "Your full conversation history will be forwarded to an admin for review. Continue?"}
            </p>
          </div>
        </div>

        <div className="flex gap-2 justify-end">
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isSubmitting}
            data-ocid="voice_chat.escalate.cancel_button"
          >
            {isTa ? "ரத்து" : "Cancel"}
          </Button>
          <Button
            size="sm"
            onClick={onConfirm}
            disabled={isSubmitting}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            data-ocid="voice_chat.escalate.confirm_button"
          >
            {isSubmitting
              ? isTa
                ? "அனுப்புகிறது…"
                : "Sending…"
              : isTa
                ? "அனுப்பு"
                : "Escalate"}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

// ─── LiveTranscriptDisplay ────────────────────────────────────────────────────

function LiveTranscriptDisplay({
  transcript,
  isListening,
  lang,
}: {
  transcript: string;
  isListening: boolean;
  lang: "en" | "ta";
}) {
  if (!isListening && !transcript) return null;
  const isTa = lang === "ta";

  return (
    <AnimatePresence>
      {(isListening || transcript) && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.2 }}
          className="w-full max-w-xs mx-auto"
        >
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-2.5 text-center">
            {transcript ? (
              <p
                className={`text-sm text-foreground italic leading-relaxed ${isTa ? "text-tamil" : ""}`}
              >
                "{transcript}"
              </p>
            ) : (
              <p
                className={`text-xs text-muted-foreground ${isTa ? "text-tamil" : ""}`}
              >
                {isTa ? "பேசுங்கள்…" : "Speak now…"}
              </p>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function VoiceChatPage() {
  const { t, language, isTamil, setLanguage } = useI18n();
  const { user } = useAuthStore();

  const voiceLang: VoiceLanguage = language === "ta" ? "ta" : "en";
  const lang = language as "en" | "ta";

  const [sessionId] = useState(() => generateSessionId());

  const [messages, setMessages] = useState<ChatbotMessage[]>([]);
  const [speakerEnabled, setSpeakerEnabled] = useState(true);
  const [isLoadingResponse, setIsLoadingResponse] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [continuousMode, setContinuousMode] = useState(false);
  const [showDisclaimer, setShowDisclaimer] = useState(true);
  const [showTextInput, setShowTextInput] = useState(false);
  const [textInputValue, setTextInputValue] = useState("");
  const [voiceError, setVoiceError] = useState<VoiceError>(null);
  const [showEscalateModal, setShowEscalateModal] = useState(false);
  const [isEscalating, setIsEscalating] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const textInputRef = useRef<HTMLInputElement>(null);
  const continuousModeRef = useRef(continuousMode);
  const speakerEnabledRef = useRef(speakerEnabled);
  const isLoadingResponseRef = useRef(isLoadingResponse);

  useEffect(() => {
    continuousModeRef.current = continuousMode;
  }, [continuousMode]);
  useEffect(() => {
    speakerEnabledRef.current = speakerEnabled;
  }, [speakerEnabled]);
  useEffect(() => {
    isLoadingResponseRef.current = isLoadingResponse;
  }, [isLoadingResponse]);

  const {
    startListening,
    stopListening,
    stopSpeaking,
    transcript,
    voiceState,
    error: rawVoiceError,
    speak,
    isListening,
    isSpeaking,
    browserSupported,
    clearTranscript,
    clearError,
  } = useVoice();

  const scrollToBottom = useCallback(() => {
    setTimeout(
      () => scrollRef.current?.scrollIntoView({ behavior: "smooth" }),
      60,
    );
  }, []);

  // Map raw error strings to typed VoiceError
  useEffect(() => {
    if (!rawVoiceError) return;
    const raw = rawVoiceError.toLowerCase();
    if (
      raw.includes("microphone") ||
      raw.includes("access") ||
      raw.includes("not-allowed")
    ) {
      setVoiceError("permission_denied");
    } else if (raw.includes("no voice") || raw.includes("no speech")) {
      setVoiceError("no_speech");
    } else if (raw.includes("network")) {
      setVoiceError("network_error");
    } else if (raw.includes("language") || raw.includes("supported")) {
      setVoiceError("unsupported_language");
      if (lang === "ta") setLanguage("en");
    } else {
      setVoiceError("generic");
    }
    clearError();
  }, [rawVoiceError, clearError, lang, setLanguage]);

  // Refs for stale closure safety
  const transcriptRef = useRef(transcript);
  const clearTranscriptRef = useRef(clearTranscript);
  const handleVoiceInputRef = useRef<(text: string) => Promise<void>>(
    async () => {},
  );
  const startListeningRef = useRef(startListening);
  const voiceLangRef = useRef(voiceLang);

  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);
  useEffect(() => {
    clearTranscriptRef.current = clearTranscript;
  }, [clearTranscript]);
  useEffect(() => {
    startListeningRef.current = startListening;
  }, [startListening]);
  useEffect(() => {
    voiceLangRef.current = voiceLang;
  }, [voiceLang]);

  // Auto-send when voice transcript finalized
  useEffect(() => {
    if (voiceState === "processing") {
      const text = transcriptRef.current.trim();
      if (text) {
        clearTranscriptRef.current();
        handleVoiceInputRef.current(text);
      }
    }
  }, [voiceState]);

  // After TTS ends: restart in continuous mode
  useEffect(() => {
    if (!isSpeaking) {
      setSpeakingMsgId(null);
      if (continuousModeRef.current && !isLoadingResponseRef.current) {
        setTimeout(() => {
          startListeningRef.current(voiceLangRef.current);
        }, 600);
      }
    }
  }, [isSpeaking]);

  const handleVoiceInput = useCallback(
    async (text: string, isTextFallback = false) => {
      const userMsg: ChatbotMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        content: text,
        createdAt: Date.now(),
        isVoice: !isTextFallback,
      };
      setMessages((prev) => [...prev, userMsg]);
      scrollToBottom();
      setIsLoadingResponse(true);
      setVoiceError(null);

      try {
        // In-system legal engine — no external API calls
        const legalResponse = getLegalResponse(text);
        const responseText = formatLegalResponse(legalResponse);

        const botMsgId = `bot-${Date.now()}`;
        const botMsg: ChatbotMessage = {
          id: botMsgId,
          role: "assistant",
          content: responseText,
          createdAt: Date.now(),
          disclaimer: true,
        };
        setMessages((prev) => [...prev, botMsg]);
        scrollToBottom();

        if (speakerEnabledRef.current) {
          setSpeakingMsgId(botMsgId);
          // Speak plain explanation only (not markdown syntax)
          speak(legalResponse.explanation, voiceLangRef.current);
        } else if (continuousModeRef.current) {
          setTimeout(
            () => startListeningRef.current(voiceLangRef.current),
            400,
          );
        }
      } catch (error) {
        console.error("Voice chat response failed", error);
        setVoiceError("generic");
        toast.error(t("error.generic"));
      } finally {
        setIsLoadingResponse(false);
      }
    },
    [speak, t, scrollToBottom],
  );

  useEffect(() => {
    handleVoiceInputRef.current = (text: string) => handleVoiceInput(text);
  }, [handleVoiceInput]);

  function handleMicToggle() {
    setVoiceError(null);
    if (isSpeaking) {
      stopSpeaking();
      setSpeakingMsgId(null);
      return;
    }
    if (isListening) {
      stopListening();
    } else {
      clearTranscript();
      startListening(voiceLang);
    }
  }

  function handleSpeak(id: string, text: string) {
    setSpeakingMsgId(id);
    speak(text, voiceLang);
  }

  function handleStopSpeak() {
    stopSpeaking();
    setSpeakingMsgId(null);
  }

  function handleClearHistory() {
    stopSpeaking();
    stopListening();
    setSpeakingMsgId(null);
    setMessages([]);
    setVoiceError(null);
  }

  function handleTextSubmit(e?: React.FormEvent) {
    e?.preventDefault();
    const text = textInputValue.trim();
    if (!text || isLoadingResponse) return;
    setTextInputValue("");
    handleVoiceInput(text, true);
  }

  async function handleEscalate() {
    setIsEscalating(true);
    try {
      const chatHistory = messages.map((m) => ({ ...m }));
      await apiEscalateChatbotCase({
        sessionId,
        userName: user?.name ?? "Anonymous",
        userEmail: user?.email ?? "",
        userPhone: user?.phone ?? "",
        issueDescription: messages
          .filter((m) => m.role === "user")
          .slice(-3)
          .map((m) => m.content)
          .join(" | "),
        location: "",
        caseCategory: "Other",
        chatHistory,
      });
      toast.success(
        lang === "ta"
          ? "உங்கள் வழக்கு நிர்வாகிக்கு அனுப்பப்பட்டது."
          : "Your case has been forwarded to an admin for further assistance.",
      );
      const sysMsg: ChatbotMessage = {
        id: `sys-${Date.now()}`,
        role: "assistant",
        content:
          lang === "ta"
            ? "✅ உங்கள் வழக்கு விவரங்கள் நிர்வாகிக்கு அனுப்பப்பட்டது. விரைவில் தொடர்பு கொள்வார்கள்."
            : "✅ Your case has been forwarded to an admin for further assistance. They will contact you soon.",
        createdAt: Date.now(),
      };
      setMessages((prev) => [...prev, sysMsg]);
      scrollToBottom();
    } catch {
      toast.error(
        lang === "ta"
          ? "அனுப்புவதில் பிழை ஏற்பட்டது."
          : "Failed to escalate. Please try again.",
      );
    } finally {
      setIsEscalating(false);
      setShowEscalateModal(false);
    }
  }

  function handleLanguageToggle() {
    const newLang = isTamil ? "en" : "ta";
    setLanguage(newLang);
    if (isListening) {
      stopListening();
      setTimeout(() => startListening(newLang), 300);
    }
  }

  function handleBack() {
    window.history.back();
  }

  const stateLabel = useMemo(() => {
    if (isListening) return t("voice.listening");
    if (isLoadingResponse) return t("voice.processing");
    if (isSpeaking) return t("voice.speaking");
    return t("voice.tapToSpeak");
  }, [isListening, isLoadingResponse, isSpeaking, t]);

  // ── Unsupported browser ──
  if (!browserSupported) {
    return (
      <div
        className="h-full flex items-center justify-center p-8"
        data-ocid="voice_chat.page"
      >
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
            <MicOff className="w-8 h-8 text-muted-foreground" />
          </div>
          <p
            className={`text-base font-semibold mb-2 ${isTamil ? "text-tamil" : ""}`}
          >
            {t("voice.unsupportedLang")}
          </p>
          <p
            className={`text-sm text-muted-foreground mb-2 ${isTamil ? "text-tamil" : ""}`}
          >
            {t("voice.micRequired")}
          </p>
          <p className="text-xs text-muted-foreground">
            {isTamil
              ? "Google Chrome அல்லது Microsoft Edge பயன்படுத்தவும்."
              : "Please use Google Chrome or Microsoft Edge for voice support."}
          </p>
          <Button
            className="mt-4"
            variant="outline"
            onClick={handleBack}
            data-ocid="voice_chat.back_button"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {isTamil ? "திரும்பு" : "Go Back"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex flex-col min-h-screen overflow-x-hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      data-ocid="voice_chat.page"
    >
      {/* ── Header ── */}
      <div className="flex-shrink-0 sticky top-0 z-10 px-3 py-2 sm:py-2.5 border-b border-border bg-card flex items-center justify-between gap-2 min-h-[56px] sm:min-h-[64px]">
        {/* Left: back + title */}
        <div className="flex items-center gap-2 min-w-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            className="h-10 w-10 p-0 flex-shrink-0 min-h-[44px] touch-manipulation"
            aria-label={isTamil ? "திரும்பு" : "Go back"}
            data-ocid="voice_chat.back_button"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="min-w-0">
            <p
              className={`font-semibold text-sm leading-tight truncate ${isTamil ? "text-tamil" : ""}`}
            >
              {isTamil ? "குரல் அரட்டை" : "Voice Chat"}
            </p>
            <p
              className={`text-[11px] text-muted-foreground truncate ${isTamil ? "text-tamil" : ""}`}
            >
              {t("voice.subtitle")}
            </p>
          </div>
        </div>

        {/* Right: controls */}
        <div className="flex items-center gap-1 sm:gap-1.5 flex-shrink-0">
          {/* Live state badge */}
          <AnimatePresence>
            {(isListening || isSpeaking || isLoadingResponse) && (
              <motion.div
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
              >
                <Badge
                  className={`voice-state-badge text-[10px] hidden sm:flex ${isListening ? "animate-pulse" : ""}`}
                >
                  {stateLabel}
                </Badge>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Language toggle */}
          <button
            type="button"
            onClick={handleLanguageToggle}
            className="text-xs font-semibold px-2.5 py-1.5 rounded-full bg-secondary text-secondary-foreground hover:bg-accent/10 hover:text-accent border border-border transition-smooth min-h-[36px] sm:min-h-[32px] touch-manipulation"
            aria-label="Toggle language"
            data-ocid="voice_chat.lang_toggle"
          >
            {isTamil ? "EN" : "தமிழ்"}
          </button>

          {/* Escalate button */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowEscalateModal(true)}
            className="h-9 sm:h-8 text-xs gap-1.5 border-destructive/40 text-destructive hover:bg-destructive/10 px-2 sm:px-3 min-h-[36px] touch-manipulation"
            aria-label={isTamil ? "நிர்வாகிக்கு அனுப்பு" : "Escalate to Admin"}
            data-ocid="voice_chat.escalate_button"
          >
            <ShieldAlert className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="hidden sm:inline">
              {isTamil ? "நிர்வாகி" : "Escalate"}
            </span>
          </Button>

          {/* Speaker toggle */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSpeakerEnabled((v) => !v)}
            className="h-9 w-9 p-0 touch-manipulation"
            aria-label={
              speakerEnabled ? t("voice.speakerOff") : t("voice.speakerOn")
            }
            data-ocid="voice_chat.speaker_toggle"
          >
            {speakerEnabled ? (
              <Volume2 className="w-4 h-4 text-accent" />
            ) : (
              <VolumeX className="w-4 h-4 text-muted-foreground" />
            )}
          </Button>

          {/* Clear history */}
          {messages.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearHistory}
              className="h-9 w-9 p-0 touch-manipulation"
              aria-label={isTamil ? "வரலாற்றை அழி" : "Clear history"}
              data-ocid="voice_chat.clear_button"
            >
              <RefreshCcw className="w-3.5 h-3.5 text-muted-foreground" />
            </Button>
          )}
        </div>
      </div>

      {/* ── Disclaimer bar ── */}
      <AnimatePresence>
        {showDisclaimer && (
          <DisclaimerBar
            lang={lang}
            onDismiss={() => setShowDisclaimer(false)}
          />
        )}
      </AnimatePresence>

      {/* ── Error banner ── */}
      <AnimatePresence>
        {voiceError && (
          <ErrorBanner
            errorType={voiceError}
            lang={lang}
            onRetry={() => {
              setVoiceError(null);
              clearTranscript();
              startListening(voiceLang);
            }}
            onUseText={() => {
              setVoiceError(null);
              setShowTextInput(true);
              setTimeout(() => textInputRef.current?.focus(), 100);
            }}
            onDismiss={() => setVoiceError(null)}
          />
        )}
      </AnimatePresence>

      {/* ── Conversation history ── */}
      <ScrollArea
        className="flex-1 px-3 sm:px-4 py-3 sm:py-4 min-h-0"
        style={{ WebkitOverflowScrolling: "touch" } as React.CSSProperties}
      >
        {messages.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center h-full py-8 gap-4 text-center"
            data-ocid="voice_chat.empty_state"
          >
            {/* Pulsing mic orb */}
            <motion.div
              animate={{
                scale: isListening ? [1, 1.12, 1] : [1, 1.05, 1],
                boxShadow: isListening
                  ? [
                      "0 0 0 0px oklch(var(--destructive)/0.4)",
                      "0 0 0 20px oklch(var(--destructive)/0.0)",
                    ]
                  : [
                      "0 0 0 0px oklch(var(--accent)/0.3)",
                      "0 0 0 16px oklch(var(--accent)/0.0)",
                    ],
              }}
              transition={{
                duration: isListening ? 1.0 : 2.2,
                repeat: Number.POSITIVE_INFINITY,
                ease: "easeInOut",
              }}
              className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full border-2 flex items-center justify-center ${
                isListening
                  ? "bg-destructive/10 border-destructive/40"
                  : "bg-accent/10 border-accent/20"
              }`}
            >
              <Mic
                className={`w-9 h-9 sm:w-10 sm:h-10 ${isListening ? "text-destructive" : "text-accent"}`}
              />
            </motion.div>

            <div>
              <p
                className={`text-base font-semibold text-foreground mb-1 ${isTamil ? "text-tamil" : ""}`}
              >
                {isListening
                  ? isTamil
                    ? "கேட்கிறேன்…"
                    : "Listening…"
                  : isTamil
                    ? "பேச mic ஐ அழுத்துங்கள்"
                    : "Tap the mic to start speaking"}
              </p>
              <p
                className={`text-sm text-muted-foreground ${isTamil ? "text-tamil" : ""}`}
              >
                {t("voice.subtitle")}
              </p>
            </div>

            {/* Live transcript while listening on empty state */}
            <LiveTranscriptDisplay
              transcript={transcript}
              isListening={isListening}
              lang={lang}
            />

            {/* Quick prompts */}
            <div className="mt-1 flex flex-wrap justify-center gap-2 max-w-xs">
              {[
                isTamil ? "எனது உரிமைகள் என்ன?" : "What are my rights?",
                isTamil ? "வழக்கு தாக்கல் செய்வது எப்படி?" : "How to file a case?",
                isTamil ? "வழக்கறிஞர் தேவை" : "I need a lawyer",
              ].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleVoiceInput(prompt, true)}
                  disabled={isLoadingResponse}
                  className={`text-xs px-3 py-1.5 rounded-full border border-border bg-card hover:border-accent hover:text-accent transition-smooth disabled:opacity-50 ${isTamil ? "text-tamil" : ""}`}
                  data-ocid="voice_chat.quick_prompt_button"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4 max-w-2xl mx-auto pb-2">
            {messages.map((msg, idx) => (
              <ConversationItem
                key={msg.id}
                msg={msg}
                lang={lang}
                speakerEnabled={speakerEnabled}
                speakingMsgId={speakingMsgId}
                isSpeaking={isSpeaking}
                onSpeak={handleSpeak}
                onStopSpeak={handleStopSpeak}
                index={idx + 1}
              />
            ))}

            {/* Live transcript while listening (in conversation view) */}
            {isListening && (
              <div className="flex justify-end">
                <div className="chatbot-message-user opacity-60 italic text-sm">
                  {transcript || (isTamil ? "கேட்கிறது…" : "Listening…")}
                </div>
              </div>
            )}

            {/* Loading dots */}
            {isLoadingResponse && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-start gap-2"
                data-ocid="voice_chat.loading_state"
              >
                <div className="w-2 h-2 rounded-full flex-shrink-0 bg-accent mt-2" />
                <div className="chatbot-message-bot flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce [animation-delay:0ms]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce [animation-delay:150ms]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce [animation-delay:300ms]" />
                </div>
              </motion.div>
            )}

            <div ref={scrollRef} />
          </div>
        )}
      </ScrollArea>

      {/* ── Voice Control Area ── */}
      <div
        className="flex-shrink-0 border-t border-border bg-card"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        {/* Continuous mode toggle */}
        <div className="flex items-center justify-center gap-3 pt-3 pb-1 px-4">
          <span
            className={`text-xs text-muted-foreground ${isTamil ? "text-tamil" : ""}`}
          >
            {isTamil ? "தொடர்ந்த குரல் பயன்முறை" : "Continuous voice mode"}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={continuousMode}
            onClick={() => setContinuousMode((v) => !v)}
            className={`relative inline-flex h-6 w-10 items-center rounded-full transition-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring touch-manipulation ${
              continuousMode ? "bg-accent" : "bg-muted"
            }`}
            data-ocid="voice_chat.continuous_mode_toggle"
          >
            <span
              className={`inline-block h-4.5 w-4.5 transform rounded-full bg-card shadow transition-transform ${
                continuousMode ? "translate-x-4.5" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>

        {/* State indicator row */}
        <div className="flex items-center justify-center h-8 px-4">
          <AnimatePresence mode="wait">
            {isListening ? (
              <motion.div
                key="listening"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="flex items-center gap-2"
              >
                {/* Pulsing red ring indicator */}
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-60" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-destructive" />
                </span>
                <span
                  className={`text-xs font-semibold text-destructive ${isTamil ? "text-tamil" : ""}`}
                >
                  {isTamil
                    ? "கேட்கிறேன்… இப்போது பேசுங்கள்"
                    : "Listening… speak now"}
                </span>
              </motion.div>
            ) : isLoadingResponse ? (
              <motion.div
                key="processing"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="flex items-center gap-2"
              >
                <svg
                  className="w-3.5 h-3.5 animate-spin text-accent"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                <span
                  className={`text-xs font-medium text-accent ${isTamil ? "text-tamil" : ""}`}
                >
                  {isTamil ? "செயலாக்கப்படுகிறது…" : "Processing…"}
                </span>
              </motion.div>
            ) : isSpeaking ? (
              <motion.div
                key="speaking"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="flex items-center gap-2"
              >
                <WaveAnimation active />
                <span
                  className={`text-xs font-medium text-accent ${isTamil ? "text-tamil" : ""}`}
                >
                  {isTamil
                    ? "பேசுகிறது… (நிறுத்த தட்டவும்)"
                    : "Speaking… (tap to stop)"}
                </span>
              </motion.div>
            ) : (
              <motion.div
                key="idle"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
              >
                <VoiceIndicator state={voiceState} showLabel />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Main mic + transcript */}
        <div className="flex flex-col items-center gap-3 pb-4 sm:pb-6 pt-1 px-4">
          {/* Large mic button — 80px on mobile, 96px on sm+ */}
          <motion.button
            type="button"
            onClick={handleMicToggle}
            disabled={isLoadingResponse}
            className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full relative transition-smooth flex items-center justify-center shadow-lg focus:outline-none focus:ring-4 focus:ring-ring focus:ring-offset-2 touch-manipulation ${
              isListening
                ? "bg-destructive text-destructive-foreground"
                : isSpeaking
                  ? "bg-accent text-accent-foreground"
                  : isLoadingResponse
                    ? "bg-muted text-muted-foreground cursor-not-allowed"
                    : "bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-xl"
            }`}
            aria-label={
              isListening
                ? t("voice.stopListening")
                : isSpeaking
                  ? t("voice.speakerOff")
                  : t("voice.startListening")
            }
            data-ocid="voice_chat.mic_button"
            whileHover={!isLoadingResponse ? { scale: 1.05 } : {}}
            whileTap={!isLoadingResponse ? { scale: 0.93 } : {}}
          >
            {/* Pulsing ring when listening */}
            {isListening && (
              <>
                <span
                  className="absolute inset-0 rounded-full bg-destructive animate-ping opacity-30"
                  style={{ animationDuration: "1s" }}
                />
                <span className="absolute inset-[-8px] rounded-full border-2 border-destructive/40 animate-ping opacity-50" />
              </>
            )}
            {isListening ? (
              <MicOff className="w-9 h-9 sm:w-10 sm:h-10 relative z-10" />
            ) : (
              <Mic className="w-9 h-9 sm:w-10 sm:h-10 relative z-10" />
            )}
          </motion.button>

          {/* Live transcript below mic */}
          <LiveTranscriptDisplay
            transcript={transcript}
            isListening={isListening}
            lang={lang}
          />

          {/* Text input fallback toggle */}
          <button
            type="button"
            onClick={() => {
              setShowTextInput((v) => !v);
              if (!showTextInput) {
                setTimeout(() => textInputRef.current?.focus(), 150);
              }
            }}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-smooth min-h-[44px] sm:min-h-[32px] px-2 touch-manipulation"
            data-ocid="voice_chat.text_fallback_toggle"
          >
            <Keyboard className="w-3.5 h-3.5" />
            {isTamil ? "உரை உள்ளீடு" : "Type instead"}
            {showTextInput ? (
              <ChevronDown className="w-3 h-3" />
            ) : (
              <ChevronUp className="w-3 h-3" />
            )}
          </button>
        </div>

        {/* Text input fallback (collapsible) */}
        <AnimatePresence>
          {showTextInput && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <form
                onSubmit={handleTextSubmit}
                className="flex items-center gap-2 px-3 sm:px-4 py-3 border-t border-border bg-muted/30"
                data-ocid="voice_chat.text_input_area"
              >
                <Input
                  ref={textInputRef}
                  value={textInputValue}
                  onChange={(e) => setTextInputValue(e.target.value)}
                  placeholder={
                    isTamil
                      ? "உங்கள் கேள்வியை தட்டச்சு செய்யுங்கள்…"
                      : "Type your legal question here…"
                  }
                  disabled={isLoadingResponse}
                  style={{ fontSize: "16px" }}
                  className={`flex-1 h-11 text-sm touch-manipulation ${isTamil ? "text-tamil" : ""}`}
                  data-ocid="voice_chat.text_input"
                />
                <Button
                  type="submit"
                  size="sm"
                  disabled={!textInputValue.trim() || isLoadingResponse}
                  className="h-11 w-11 p-0 flex-shrink-0 min-h-[44px] touch-manipulation"
                  aria-label={isTamil ? "அனுப்பு" : "Send"}
                  data-ocid="voice_chat.text_submit_button"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Escalate Modal ── */}
      <AnimatePresence>
        {showEscalateModal && (
          <EscalateModal
            lang={lang}
            isOpen={showEscalateModal}
            isSubmitting={isEscalating}
            onClose={() => setShowEscalateModal(false)}
            onConfirm={handleEscalate}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
