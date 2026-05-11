import { Button } from "@/components/ui/button";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";
import { ArrowLeft, Scale, Send, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Spinner } from "../../components/ui/Spinner";
import {
  SpeakerButton,
  VoiceButton,
  VoiceIndicator,
} from "../../components/voice";
import { useAuth } from "../../hooks/use-auth";
import { useRealtimeTable } from "../../hooks/use-realtime";
import { type VoiceLanguage, useVoice } from "../../hooks/use-voice";
import { apiGetCaseById, apiGetMessages, apiSendMessage } from "../../lib/api";

/** Navy OKLCH values used throughout this component */
const NAVY = {
  dark: "oklch(0.22 0.10 250)",
  mid: "oklch(0.28 0.09 250)",
  border: "oklch(0.38 0.09 250)",
  text: "oklch(0.90 0.01 0)",
  mutedText: "oklch(0.76 0.04 250)",
  teal: "oklch(0.52 0.18 190)",
  tealLight: "oklch(0.78 0.16 190)",
  bubble: "oklch(0.28 0.08 250)",
};

export default function LawyerChatPage() {
  const { caseId } = useParams({
    from: "/lawyer-layout/lawyer/chat/$caseId",
  });
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState("");
  const [language, setLanguage] = useState<VoiceLanguage>("en");
  const [voiceMode, setVoiceMode] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const autoSubmitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const voice = useVoice();

  const { data: caseData } = useQuery({
    queryKey: ["case", caseId],
    queryFn: () => apiGetCaseById(caseId),
    refetchInterval: 5000,
  });

  const {
    data: messages = [],
    isLoading,
    refetch: refetchMessages,
  } = useQuery({
    queryKey: ["messages", caseId],
    queryFn: () => apiGetMessages(caseId),
    refetchInterval: 10000,
  });

  // Real-time subscription for instant message delivery
  useRealtimeTable(
    "messages",
    () => {
      void refetchMessages();
    },
    { column: "case_id", value: caseId },
  );

  const voiceModeRef = useRef(voiceMode);
  voiceModeRef.current = voiceMode;

  const sendMsg = useMutation({
    mutationFn: () =>
      apiSendMessage(
        caseId,
        user?.id ?? "",
        user?.name ?? "",
        "Lawyer",
        message.trim(),
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["messages", caseId] });
      setMessage("");
      voice.clearTranscript();
      inputRef.current?.focus();
    },
  });

  const sendMsgRef = useRef(sendMsg);
  sendMsgRef.current = sendMsg;

  useEffect(() => {
    if (voice.transcript) {
      setMessage(voice.transcript);
      if (voiceModeRef.current && voice.transcript.trim()) {
        autoSubmitTimerRef.current = setTimeout(() => {
          setMessage((current) => {
            if (current.trim()) {
              sendMsgRef.current.mutate();
            }
            return current;
          });
        }, 2000);
      }
    }
    return () => {
      if (autoSubmitTimerRef.current) clearTimeout(autoSubmitTimerRef.current);
    };
  }, [voice.transcript]);

  const prevMsgCount = useRef(0);
  useEffect(() => {
    if (messages.length !== prevMsgCount.current) {
      prevMsgCount.current = messages.length;
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages.length]);

  const voiceStopRef = useRef({
    stopSpeaking: voice.stopSpeaking,
    stopListening: voice.stopListening,
  });
  voiceStopRef.current = {
    stopSpeaking: voice.stopSpeaking,
    stopListening: voice.stopListening,
  };

  useEffect(() => {
    return () => {
      voiceStopRef.current.stopSpeaking();
      voiceStopRef.current.stopListening();
    };
  }, []);

  useEffect(() => {
    if (!voice.isSpeaking) setSpeakingMsgId(null);
  }, [voice.isSpeaking]);

  function handleSend() {
    if (message.trim() && !sendMsg.isPending) {
      if (autoSubmitTimerRef.current) clearTimeout(autoSubmitTimerRef.current);
      sendMsg.mutate();
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function handleVoiceClick() {
    if (voice.isListening) {
      voice.stopListening();
    } else {
      voice.startListening(language);
    }
  }

  function handleSpeakerClick(msgId: string, text: string) {
    if (speakingMsgId === msgId && voice.isSpeaking) {
      voice.stopSpeaking();
      setSpeakingMsgId(null);
    } else {
      setSpeakingMsgId(msgId);
      voice.speak(text, language);
    }
  }

  const isVoiceActive =
    voice.isListening || voice.isProcessing || voice.isSpeaking;
  const showVoiceControls = voice.browserSupported;

  return (
    <div
      className="flex flex-col h-[calc(100vh-4rem)]"
      style={{ background: "oklch(0.96 0.006 250)" }}
      data-ocid="lawyer_chat.page"
    >
      {/* Voice Error Toast */}
      <AnimatePresence>
        {voice.error && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="absolute top-16 left-0 right-0 z-50 mx-4 sm:mx-6"
            role="alert"
            data-ocid="lawyer_chat.voice.error_state"
          >
            <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm text-destructive shadow-md">
              <span className="flex-1">{voice.error}</span>
              <button
                type="button"
                onClick={voice.clearError}
                aria-label="Dismiss error"
                className="ml-1 rounded p-0.5 hover:bg-destructive/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring min-w-[32px] min-h-[32px] flex items-center justify-center"
                data-ocid="lawyer_chat.voice.error_dismiss.button"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Chat Header — navy gradient ── */}
      <div
        className="px-4 sm:px-5 py-3 flex items-center gap-3 shadow-elevated shrink-0"
        style={{
          background: `linear-gradient(90deg, ${NAVY.dark} 0%, ${NAVY.mid} 100%)`,
        }}
      >
        {/* Back button */}
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="flex-shrink-0 rounded-lg w-10 h-10 p-0 flex items-center justify-center hover:bg-white/10"
          style={{ color: NAVY.text }}
          data-ocid="lawyer_chat.back.button"
        >
          <Link to="/lawyer/cases/$caseId" params={{ caseId }}>
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </Button>

        {/* Case Info */}
        <div className="flex items-center gap-2.5 flex-1 min-w-0">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ background: `${NAVY.teal}40` }}
          >
            <Scale className="w-4 h-4" style={{ color: NAVY.tealLight }} />
          </div>
          <div className="min-w-0">
            <p
              className="font-semibold text-sm truncate"
              style={{ color: NAVY.text }}
            >
              {caseData?.title ?? "Case Chat"}
            </p>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 flex-shrink-0" />
              <p className="text-xs truncate" style={{ color: NAVY.mutedText }}>
                {caseData
                  ? `${caseData.category} · ${caseData.type}`
                  : "Loading…"}
              </p>
            </div>
          </div>
        </div>

        {/* Voice Controls */}
        {showVoiceControls && (
          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Language Toggle */}
            <div
              className="flex items-center rounded-full overflow-hidden text-xs font-semibold border"
              style={{ borderColor: NAVY.border }}
              aria-label="Language selection"
            >
              {(["en", "ta"] as VoiceLanguage[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  data-ocid={`lawyer_chat.voice.lang_${lang}.toggle`}
                  className="px-2.5 py-1 transition-colors focus-visible:outline-none min-w-[40px] min-h-[32px]"
                  style={
                    language === lang
                      ? { background: NAVY.teal, color: "oklch(0.98 0.005 0)" }
                      : { background: "transparent", color: NAVY.mutedText }
                  }
                  aria-pressed={language === lang}
                >
                  {lang.toUpperCase()}
                </button>
              ))}
            </div>
            {/* Voice Mode Toggle */}
            <button
              type="button"
              onClick={() => setVoiceMode((v) => !v)}
              data-ocid="lawyer_chat.voice_mode.toggle"
              aria-pressed={voiceMode}
              title={voiceMode ? "Switch to text mode" : "Switch to voice mode"}
              className="rounded-full px-2.5 py-1 text-xs font-semibold border transition-colors min-h-[32px] focus-visible:outline-none"
              style={
                voiceMode
                  ? {
                      background: `${NAVY.teal}33`,
                      borderColor: NAVY.teal,
                      color: NAVY.tealLight,
                    }
                  : {
                      background: "transparent",
                      borderColor: NAVY.border,
                      color: NAVY.mutedText,
                    }
              }
            >
              {voiceMode ? "🎤" : "💬"}
            </button>
          </div>
        )}

        <Button
          asChild
          size="sm"
          variant="outline"
          className="shrink-0 text-xs border hover:bg-white/10 min-h-[44px]"
          style={{ borderColor: NAVY.border, color: NAVY.text }}
          data-ocid="lawyer_chat.view_case.button"
        >
          <Link to="/lawyer/cases/$caseId" params={{ caseId }}>
            View Case
          </Link>
        </Button>
      </div>

      {/* ── Messages Area ── */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-4 scrollbar-thin">
        {isLoading ? (
          <div
            className="flex justify-center items-center py-12"
            data-ocid="lawyer_chat.loading_state"
          >
            <Spinner size="md" />
          </div>
        ) : messages.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center h-full text-center py-16"
            data-ocid="lawyer_chat.empty_state"
          >
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
              style={{ background: `${NAVY.dark}1A` }}
            >
              <Send className="w-7 h-7" style={{ color: NAVY.teal }} />
            </div>
            <p className="font-semibold text-foreground mb-1">
              No messages yet
            </p>
            <p className="text-sm text-muted-foreground">
              Start the conversation with your client below
            </p>
          </div>
        ) : (
          <>
            {messages.map((msg, i) => {
              const isOwn = msg.senderId === user?.id;
              const isMsgSpeaking =
                speakingMsgId === msg.id && voice.isSpeaking;
              return (
                <div
                  key={msg.id}
                  className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
                  data-ocid={`lawyer_chat.message.item.${i + 1}`}
                >
                  <div
                    className={`max-w-[78%] sm:max-w-[62%] flex flex-col gap-1 ${isOwn ? "items-end" : "items-start"}`}
                  >
                    {!isOwn && (
                      <p className="text-xs text-muted-foreground px-1 font-medium">
                        {msg.senderName}
                        <span className="font-normal text-muted-foreground/60 ml-1">
                          · {msg.senderRole}
                        </span>
                      </p>
                    )}
                    <div
                      className={`px-4 py-2.5 text-sm leading-relaxed break-words ${
                        isOwn
                          ? "rounded-2xl rounded-tr-sm text-primary-foreground"
                          : "rounded-2xl rounded-tl-sm bg-card border border-border text-foreground shadow-sm"
                      }`}
                      style={isOwn ? { background: NAVY.bubble } : undefined}
                    >
                      {msg.content}
                    </div>
                    <div
                      className={`flex items-center gap-2 px-1 ${isOwn ? "flex-row-reverse" : "flex-row"}`}
                    >
                      <p className="text-xs text-muted-foreground/60">
                        {formatDistanceToNow(msg.createdAt, {
                          addSuffix: true,
                        })}
                      </p>
                      {!isOwn && showVoiceControls && (
                        <SpeakerButton
                          isSpeaking={isMsgSpeaking}
                          onClick={() =>
                            handleSpeakerClick(msg.id, msg.content)
                          }
                          text={msg.content}
                          data-ocid={`lawyer_chat.message.speaker.${i + 1}`}
                        />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* ── Message Input Bar ── */}
      <div className="px-4 sm:px-6 pt-3 pb-4 border-t border-border bg-card shrink-0">
        {isVoiceActive && (
          <div className="flex justify-center mb-2">
            <VoiceIndicator state={voice.voiceState} />
          </div>
        )}
        <div className="flex gap-2 max-w-4xl mx-auto items-center">
          <input
            ref={inputRef}
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              voiceMode
                ? language === "ta"
                  ? "குரல் உரை இங்கு தோன்றும்…"
                  : "Voice transcript will appear here…"
                : "Type your message to the client…"
            }
            className="input-legal flex-1 text-sm min-w-0 min-h-[44px]"
            data-ocid="lawyer_chat.message.input"
            autoComplete="off"
          />
          {showVoiceControls && (
            <VoiceButton
              isListening={voice.isListening}
              isProcessing={voice.isProcessing}
              onClick={handleVoiceClick}
              size="md"
              disabled={voice.isSpeaking}
              className="flex-shrink-0"
              aria-label={
                voice.isListening ? "Stop recording" : "Start voice input"
              }
              data-ocid="lawyer_chat.voice.mic.button"
            />
          )}
          <Button
            type="button"
            onClick={handleSend}
            disabled={!message.trim() || sendMsg.isPending}
            className="btn-lawyer-primary flex-shrink-0 px-4 min-h-[44px] min-w-[44px] gap-1.5"
            aria-label="Send message"
            data-ocid="lawyer_chat.send.button"
          >
            {sendMsg.isPending ? (
              <Spinner size="sm" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground text-center mt-2">
          {voiceMode
            ? "Voice mode — speak to send. Auto-sends in 2 seconds."
            : "Messages refresh every 3 seconds · Press Enter to send"}
        </p>
      </div>
    </div>
  );
}
