import { Button } from "@/components/ui/button";
import { SpeakerButton } from "@/components/voice/SpeakerButton";
import { VoiceButton } from "@/components/voice/VoiceButton";
import { VoiceIndicator } from "@/components/voice/VoiceIndicator";
import { useVoice } from "@/hooks/use-voice";
import { apiEscalateChatbotCase, detectLanguage } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import {
  detectQueryLanguage,
  getFallbackResponse,
  getLegalResponse,
} from "@/lib/legal-engine";
import type { LegalResponse } from "@/lib/legal-engine";
import type {
  CaseCategory,
  ChatbotMessage,
  WizardData,
  WizardStep,
} from "@/types";
import { useNavigate } from "@tanstack/react-router";
import {
  BookOpen,
  ChevronDown,
  ExternalLink,
  FileText,
  Globe,
  Keyboard,
  Mic,
  Phone,
  Scale,
  Send,
  ShieldAlert,
  Users,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";

type ChatMode = "text" | "voice";
type Lang = "en" | "ta";

// ─── Constants ────────────────────────────────────────────────────────────────

const DISCLAIMER = {
  en: "This is general legal information, not professional legal advice. Consult a qualified lawyer for your specific case.",
  ta: "இது பொதுவான சட்ட தகவல் மட்டுமே, தொழில்முறை சட்ட ஆலோசனை அல்ல. உங்கள் குறிப்பிட்ட வழக்கிற்கு தகுதி வாய்ந்த வழக்கறிஞரை அணுகவும்.",
};

const ESCALATION_SUCCESS = {
  en: "Your case has been forwarded to an admin for further assistance. You will receive an update shortly.",
  ta: "உங்கள் வழக்கு மேல் உதவிக்காக நிர்வாகிக்கு அனுப்பப்பட்டது. விரைவில் புதுப்பிப்பு பெறுவீர்கள்.",
};

const ESCALATION_OFFER = {
  en: "Would you like to speak with an admin for more help?",
  ta: "மேலும் உதவிக்கு நிர்வாகியிடம் பேச விரும்புகிறீர்களா?",
};

const STATES = {
  listening: { en: "Listening...", ta: "கேட்கிறேன்..." },
  processing: { en: "Processing...", ta: "செயலாக்குகிறேன்..." },
  speaking: { en: "Speaking...", ta: "பேசுகிறேன்..." },
  thinking: { en: "Thinking...", ta: "யோசிக்கிறேன்..." },
};

const GREETING = {
  en: "Hello! I'm the BONO Legal Assistant. I can help you with:\n\n• Criminal Law (FIR, bail, arrest rights)\n• Family Law (divorce, maintenance, custody)\n• Cybercrime (IT Act, online fraud, hacking)\n• Property Law (sale deed, tenancy, RERA)\n• Consumer Law (refunds, deficiency of service)\n• Constitutional Rights & Employment Law\n\nWhat legal question can I help you with today?",
  ta: "வணக்கம்! நான் BONO சட்ட உதவியாளர். நான் இவற்றில் உங்களுக்கு உதவ முடியும்:\n\n• குற்றவியல் சட்டம் (FIR, ஜாமீன், கைது உரிமைகள்)\n• குடும்ப சட்டம் (விவாகரத்து, ஜீவனாம்சம், குழந்தை பாதுகாப்பு)\n• சைபர் குற்றம் (IT சட்டம், ஆன்லைன் மோசடி, ஹேக்கிங்)\n• சொத்து சட்டம் (விற்பனை பத்திரம், வாடகை, RERA)\n• நுகர்வோர் சட்டம் (திரும்பப் பெறுதல், சேவை குறைபாடு)\n• அரசியல் சாசன உரிமைகள் மற்றும் வேலை சட்டம்\n\nநீங்கள் எந்த சட்ட கேள்வி கேட்க விரும்புகிறீர்கள்?",
};

const TOPIC_STARTERS: Record<Lang, { label: string; query: string }[]> = {
  en: [
    {
      label: "⚖️ Criminal Law",
      query: "Tell me about criminal law and FIR filing",
    },
    { label: "👨‍👩‍👧 Family Law", query: "What are divorce laws in India?" },
    {
      label: "💻 Cybercrime",
      query: "What is cybercrime and how to report it?",
    },
    {
      label: "🏠 Property Law",
      query: "What are property rights and sale deed rules?",
    },
    {
      label: "🛒 Consumer Law",
      query: "How to file a consumer complaint in India?",
    },
    { label: "🏛️ My Rights", query: "What are my fundamental rights in India?" },
  ],
  ta: [
    {
      label: "⚖️ குற்றவியல் சட்டம்",
      query: "குற்றவியல் சட்டம் மற்றும் FIR பற்றி சொல்லுங்கள்",
    },
    { label: "👨‍👩‍👧 குடும்ப சட்டம்", query: "இந்தியாவில் விவாகரத்து சட்டங்கள் என்ன?" },
    { label: "💻 சைபர் குற்றம்", query: "சைபர் குற்றம் என்றால் என்ன?" },
    { label: "🏠 சொத்து சட்டம்", query: "சொத்து உரிமைகள் என்ன?" },
    { label: "🛒 நுகர்வோர் சட்டம்", query: "நுகர்வோர் புகார் எப்படி தாக்கல் செய்வது?" },
    { label: "🏛️ என் உரிமைகள்", query: "என் அடிப்படை உரிமைகள் என்ன?" },
  ],
};

// Wizard step order
const WIZARD_ORDER: WizardStep[] = [
  "name",
  "phone",
  "email",
  "address",
  "caseTitle",
  "description",
  "caseType",
  "mode",
  "confirm",
];

const WIZARD_PROMPTS: Record<WizardStep, Record<Lang, string>> = {
  greeting: { en: "", ta: "" },
  name: {
    en: "Please enter your full name:",
    ta: "உங்கள் முழு பெயரை உள்ளிடுங்கள்:",
  },
  phone: { en: "What is your phone number?", ta: "உங்கள் தொலைபேசி எண் என்ன?" },
  email: { en: "What is your email address?", ta: "உங்கள் மின்னஞ்சல் முகவரி என்ன?" },
  address: {
    en: "What is your location / district?",
    ta: "உங்கள் இருப்பிடம் / மாவட்டம் என்ன?",
  },
  caseTitle: {
    en: "Give your case a short title:",
    ta: "உங்கள் வழக்கிற்கு ஒரு சிறிய தலைப்பு கொடுங்கள்:",
  },
  description: {
    en: "Describe your legal issue in detail:",
    ta: "உங்கள் சட்ட சிக்கலை விரிவாக விவரிக்கவும்:",
  },
  caseType: {
    en: "Select case category:\n1. Civil  2. Criminal  3. Family  4. Property\n5. Cyber Crime  6. Consumer  7. Employment  8. Other\n\nType the number:",
    ta: "வழக்கு வகை தேர்ந்தெடுக்கவும்:\n1. சிவில்  2. குற்றவியல்  3. குடும்பம்  4. சொத்து\n5. சைபர்  6. நுகர்வோர்  7. வேலை  8. மற்றவை\n\nஎண்ணை தட்டச்சு செய்யவும்:",
  },
  mode: {
    en: "How would you like to proceed?\nType 'online' or 'offline':",
    ta: "எப்படி தொடர விரும்புகிறீர்கள்?\n'online' அல்லது 'offline' தட்டச்சு செய்யவும்:",
  },
  confirm: { en: "", ta: "" },
  complete: { en: "", ta: "" },
  issue: { en: "Describe your issue:", ta: "உங்கள் சிக்கலை விவரிக்கவும்:" },
  location: { en: "Your location:", ta: "உங்கள் இருப்பிடம்:" },
  documents: {
    en: "Do you have supporting documents? (yes/no)",
    ta: "ஆதார ஆவணங்கள் உள்ளதா? (ஆம்/இல்லை)",
  },
};

const CASE_TYPE_MAP: Record<string, string> = {
  "1": "Civil Case",
  civil: "Civil Case",
  "2": "Criminal Case",
  criminal: "Criminal Case",
  "3": "Family Case",
  family: "Family Case",
  "4": "Property Dispute",
  property: "Property Dispute",
  "5": "Cyber Crime",
  cyber: "Cyber Crime",
  "6": "Consumer Complaint",
  consumer: "Consumer Complaint",
  "7": "Employment Issue",
  employment: "Employment Issue",
  "8": "Other",
  other: "Other",
  சிவில்: "Civil Case",
  குற்றவியல்: "Criminal Case",
  குடும்ப: "Family Case",
  சொத்து: "Property Dispute",
  சைபர்: "Cyber Crime",
  நுகர்வோர்: "Consumer Complaint",
  வேலை: "Employment Issue",
  மற்றவை: "Other",
};

const MAX_INPUT_CHARS = 500;

// ─── Render legal response as rich HTML ───────────────────────────────────────

function renderLegalResponseContent(
  response: LegalResponse,
  lang: Lang,
  isTamilFont: boolean,
): React.ReactNode {
  const fontClass = isTamilFont ? "text-tamil" : "";
  const isFallback =
    !response.confidence ||
    response.confidence < 1 ||
    response.categoryOfOffence === "N/A" ||
    response.explanation.includes("do not have sufficient") ||
    response.explanation.includes("இந்த கேள்விக்கு");

  if (isFallback) {
    return (
      <p className={`text-xs leading-relaxed text-foreground/90 ${fontClass}`}>
        {response.explanation}
      </p>
    );
  }

  return (
    <div className={`space-y-2 ${fontClass}`}>
      {/* Category of Offence badge */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary text-primary-foreground">
          <ShieldAlert className="w-2.5 h-2.5 flex-shrink-0" />
          {response.categoryOfOffence}
        </span>
      </div>

      {/* Explanation */}
      <p className="text-xs leading-relaxed text-foreground/90">
        {response.explanation}
      </p>

      {/* Relevant Laws as pill tags */}
      {response.relevantLaws.length > 0 && (
        <div>
          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide mb-1">
            {lang === "ta" ? "தொடர்புடைய சட்டங்கள்:" : "Relevant Laws / Acts:"}
          </p>
          <div className="flex flex-wrap gap-1">
            {response.relevantLaws.map((law) => (
              <span
                key={law}
                className="inline-flex items-center text-[9px] px-1.5 py-0.5 rounded-md bg-background border border-accent/40 text-accent font-medium"
              >
                {law}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Examples in a callout box */}
      {(response.examples?.length ?? 0) > 0 && (
        <div className="mt-1 pl-2 border-l-2 border-accent/30 bg-accent/5 rounded-r-md py-1.5">
          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide mb-0.5">
            {lang === "ta" ? "உதாரணங்கள்:" : "Examples:"}
          </p>
          <ul className="space-y-0.5">
            {(response.examples ?? []).map((ex) => (
              <li
                key={ex.slice(0, 40)}
                className="text-[10px] leading-relaxed text-muted-foreground italic flex items-start gap-1"
              >
                <span className="flex-shrink-0 mt-0.5">•</span>
                <span>{ex}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Disclaimer at bottom of each response */}
      <p className={`text-[9px] text-muted-foreground italic ${fontClass}`}>
        ⚠️ {response.disclaimer}
      </p>
    </div>
  );
}

/** Render plain text (widget content for non-LegalResponse messages) */
function renderWidgetTextContent(
  content: string,
  isTamilFont: boolean,
): React.ReactNode {
  const fontClass = isTamilFont ? "text-tamil" : "";
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let listItems: string[] = [];

  const flush = (key: string) => {
    if (listItems.length === 0) return;
    elements.push(
      <ul key={key} className="space-y-0.5 my-1 pl-0">
        {listItems.map((item) => (
          <li key={item.slice(0, 20)} className="flex items-start gap-1.5">
            <span className="text-accent mt-1 flex-shrink-0 text-[9px]">•</span>
            <span className="flex-1 text-xs leading-relaxed">{item}</span>
          </li>
        ))}
      </ul>,
    );
    listItems = [];
  };

  lines.forEach((line, idx) => {
    const key = `wl-${idx}`;
    const bulletMatch = line.match(/^[•\-*]\s+(.+)/);
    const boldHeading = line.match(/^\*\*(.+)\*\*$/);
    if (bulletMatch) {
      listItems.push(bulletMatch[1]);
    } else if (boldHeading) {
      flush(`ul-${idx}`);
      elements.push(
        <p
          key={key}
          className={`font-semibold text-xs mt-1.5 mb-0.5 ${fontClass}`}
        >
          {boldHeading[1]}
        </p>,
      );
    } else if (line.trim() === "") {
      flush(`ul-${idx}`);
    } else {
      flush(`ul-${idx}`);
      elements.push(
        <p key={key} className={`text-xs leading-relaxed ${fontClass}`}>
          {line}
        </p>,
      );
    }
  });
  flush("final");
  return <div className="space-y-0.5">{elements}</div>;
}

let msgId = 0;

interface UIMessage {
  id: number;
  from: "bot" | "user";
  text: string;
  legalResponse?: LegalResponse;
  disclaimer?: boolean;
  isEscalationOffer?: boolean;
  isError?: boolean;
  detectedCategory?: string;
}

function mkMsg(
  from: "bot" | "user",
  text: string,
  opts?: Partial<
    Pick<
      UIMessage,
      | "disclaimer"
      | "isEscalationOffer"
      | "isError"
      | "legalResponse"
      | "detectedCategory"
    >
  >,
): UIMessage {
  return { id: ++msgId, from, text, ...opts };
}

// ─── Escalation inline form ───────────────────────────────────────────────────

function EscalationInlineForm({
  lang,
  isTamil,
  sessionId,
  chatHistory,
  wizardData,
  onCancel,
  onSuccess,
}: {
  lang: Lang;
  isTamil: boolean;
  sessionId: string;
  chatHistory: ChatbotMessage[];
  wizardData: WizardData;
  onCancel: () => void;
  onSuccess: (msg: string) => void;
}) {
  const [name, setName] = useState(wizardData.name ?? "");
  const [email, setEmail] = useState(wizardData.email ?? "");
  const [phone, setPhone] = useState(wizardData.phone ?? "");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSubmitting(true);
    try {
      await apiEscalateChatbotCase({
        sessionId,
        userName: name,
        userEmail: email,
        userPhone: phone,
        issueDescription:
          chatHistory
            .filter((m) => m.role === "user")
            .map((m) => m.content)
            .join(" | ")
            .slice(0, 500) || "Escalated from chat widget",
        location: wizardData.address ?? "",
        caseCategory: wizardData.caseType ?? "Other",
        chatHistory,
      });
      onSuccess(ESCALATION_SUCCESS[lang]);
    } catch {
      toast.error(
        lang === "ta"
          ? "தோல்வி. மீண்டும் முயற்சிக்கவும்."
          : "Failed. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <motion.form
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      onSubmit={handleSubmit}
      className="border-t border-border bg-destructive/5 px-3 py-3 space-y-2"
      data-ocid="chatbot.widget.escalation_form"
    >
      <div className="flex items-center justify-between mb-1">
        <p
          className={`text-xs font-semibold text-destructive ${isTamil ? "text-tamil" : ""}`}
        >
          {isTamil ? "நிர்வாகிக்கு அனுப்பவும்" : "Escalate to Admin"}
        </p>
        <button
          type="button"
          onClick={onCancel}
          className="p-1 min-w-[24px] min-h-[24px] flex items-center justify-center text-muted-foreground hover:text-foreground rounded"
          aria-label="Cancel"
        >
          <X className="w-3 h-3" />
        </button>
      </div>
      {(["name", "email", "phone"] as const).map((field) => (
        <input
          key={field}
          type={
            field === "email" ? "email" : field === "phone" ? "tel" : "text"
          }
          value={field === "name" ? name : field === "email" ? email : phone}
          onChange={(e) => {
            if (field === "name") setName(e.target.value);
            else if (field === "email") setEmail(e.target.value);
            else setPhone(e.target.value);
          }}
          placeholder={
            field === "name"
              ? isTamil
                ? "முழு பெயர் *"
                : "Full Name *"
              : field === "email"
                ? isTamil
                  ? "மின்னஞ்சல் *"
                  : "Email *"
                : isTamil
                  ? "தொலைபேசி (விருப்பம்)"
                  : "Phone (optional)"
          }
          required={field !== "phone"}
          style={{ fontSize: "16px" }}
          className={`w-full text-xs bg-background border border-border rounded-lg px-2.5 py-1.5 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring min-h-[40px] touch-manipulation ${isTamil && field === "name" ? "text-tamil" : ""}`}
          data-ocid={`chatbot.widget.escalate.${field}_input`}
        />
      ))}
      <div className="flex gap-1.5">
        <Button
          type="submit"
          size="sm"
          disabled={submitting || !name.trim() || !email.trim()}
          className="btn-legal-primary flex-1 text-xs h-10 min-h-[40px] touch-manipulation"
          data-ocid="chatbot.widget.escalate.submit_button"
        >
          {submitting
            ? isTamil
              ? "அனுப்புகிறேன்…"
              : "Sending…"
            : isTamil
              ? "அனுப்பு"
              : "Send"}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onCancel}
          className="text-xs h-10 min-h-[40px] border-border touch-manipulation"
          data-ocid="chatbot.widget.escalate.cancel_button"
        >
          {isTamil ? "ரத்து" : "Cancel"}
        </Button>
      </div>
    </motion.form>
  );
}

// ─── Main ChatbotWidget ───────────────────────────────────────────────────────

export function ChatbotWidget() {
  const uid = useId();
  const sessionId = useRef(`widget-${uid}-${Date.now()}`).current;
  const navigate = useNavigate();
  const { t, language, setLanguage, isTamil } = useI18n();
  const [detectedLang, setDetectedLang] = useState<Lang>(
    language === "ta" ? "ta" : "en",
  );
  const lang: Lang = detectedLang;

  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [chatMode, setChatMode] = useState<ChatMode>("text");
  const [messages, setMessages] = useState<UIMessage[]>([
    mkMsg("bot", GREETING[language === "ta" ? "ta" : "en"]),
  ]);
  const [input, setInput] = useState("");
  const [speakingMsgId, setSpeakingMsgId] = useState<number | null>(null);
  const [showEscalationForm, setShowEscalationForm] = useState(false);
  const [lastEscalationMsgId, setLastEscalationMsgId] = useState<number | null>(
    null,
  );
  const [isThinking, setIsThinking] = useState(false);
  const [showTopics, setShowTopics] = useState(true);

  // Wizard state
  const [wizardStep, setWizardStep] = useState<WizardStep | null>(null);
  const [wizardData, setWizardData] = useState<WizardData>({});

  // Session history for anti-repetition
  const sessionHistoryRef = useRef<{ query: string; category: string }[]>([]);
  const chatHistoryRef = useRef<ChatbotMessage[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  const {
    startListening,
    stopListening,
    transcript,
    isListening,
    isSpeaking,
    isProcessing,
    voiceState,
    error: voiceError,
    speak,
    stopSpeaking,
    browserSupported,
    clearError,
    clearTranscript,
  } = useVoice();

  useEffect(() => {
    if (transcript) setInput(transcript);
  }, [transcript]);

  const transcriptRef = useRef(transcript);
  const clearTranscriptRef = useRef(clearTranscript);
  const sendMessageRef = useRef<(text: string) => void>(() => {});
  const chatModeRef = useRef(chatMode);

  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);
  useEffect(() => {
    clearTranscriptRef.current = clearTranscript;
  }, [clearTranscript]);
  useEffect(() => {
    chatModeRef.current = chatMode;
  }, [chatMode]);

  // Auto-scroll
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (isOpen && !isMinimized) {
      const el = messagesContainerRef.current;
      if (el)
        setTimeout(() => {
          el.scrollTop = el.scrollHeight;
        }, 60);
    }
  });

  useEffect(() => {
    if (isOpen && !isMinimized) {
      setTimeout(() => {
        const el = messagesContainerRef.current;
        if (el) el.scrollTop = el.scrollHeight;
      }, 180);
    }
  }, [isOpen, isMinimized]);

  useEffect(() => {
    if (isOpen && !isMinimized && chatMode === "text") {
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [isOpen, isMinimized, chatMode]);

  // Wizard advance
  const advanceWizard = useCallback(
    (userInput: string): WizardStep | null => {
      if (!wizardStep) return null;
      const lower = userInput.toLowerCase().trim();
      setWizardData((prev) => {
        switch (wizardStep) {
          case "name":
            return { ...prev, name: userInput };
          case "phone":
            return { ...prev, phone: userInput };
          case "email":
            return { ...prev, email: userInput };
          case "address":
            return { ...prev, address: userInput };
          case "caseTitle":
            return { ...prev, caseTitle: userInput };
          case "description":
            return { ...prev, description: userInput };
          case "caseType":
            return {
              ...prev,
              caseType: (CASE_TYPE_MAP[lower] ?? "Other") as CaseCategory,
            };
          case "mode":
            return {
              ...prev,
              mode: lower.includes("offline") ? "Offline" : "Online",
            };
          default:
            return prev;
        }
      });
      const currentIdx = WIZARD_ORDER.indexOf(wizardStep);
      const next = WIZARD_ORDER[currentIdx + 1] ?? "complete";
      return next as WizardStep;
    },
    [wizardStep],
  );

  const buildConfirmMsg = useCallback((data: WizardData, l: Lang): string => {
    return l === "ta"
      ? `📋 வழக்கு சுருக்கம்:\n\nபெயர்: ${data.name ?? ""}\nதொலைபேசி: ${data.phone ?? ""}\nமின்னஞ்சல்: ${data.email ?? ""}\nவழக்கு தலைப்பு: ${data.caseTitle ?? ""}\nவகை: ${data.caseType ?? ""}\nமுறை: ${data.mode ?? ""}\n\nசரியா? 'ஆம்' என்று தட்டச்சு செய்தால் நிர்வாகிக்கு அனுப்பப்படும்.`
      : `📋 Case Summary:\n\nName: ${data.name ?? ""}\nPhone: ${data.phone ?? ""}\nEmail: ${data.email ?? ""}\nCase Title: ${data.caseTitle ?? ""}\nType: ${data.caseType ?? ""}\nMode: ${data.mode ?? ""}\n\nIs this correct? Type 'yes' to submit.`;
  }, []);

  // ─── Main send handler ───────────────────────────────────────────────────────
  const sendMessage = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      // Detect language
      const detected = isTamilQuery(trimmed) ? "ta" : detectLanguage(trimmed);
      setDetectedLang(detected);
      if (detected !== language) setLanguage(detected);

      const userMsg = mkMsg("user", trimmed);
      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setShowTopics(false);

      chatHistoryRef.current = [
        ...chatHistoryRef.current,
        {
          id: String(userMsg.id),
          role: "user",
          content: trimmed,
          createdAt: Date.now(),
        },
      ];

      // ── Wizard step handling ──────────────────────────────────────────────
      if (wizardStep) {
        const nextStep = advanceWizard(trimmed);

        if (nextStep === "complete") {
          setWizardData((prev) => {
            const updated = { ...prev };
            if (wizardStep === "mode")
              updated.mode = trimmed.toLowerCase().includes("offline")
                ? "Offline"
                : "Online";
            const confirmMsg = buildConfirmMsg(updated, detected);
            const botMsg = mkMsg("bot", confirmMsg);
            setMessages((m) => [...m, botMsg]);
            chatHistoryRef.current = [
              ...chatHistoryRef.current,
              {
                id: String(botMsg.id),
                role: "assistant",
                content: confirmMsg,
                createdAt: Date.now(),
              },
            ];
            if (chatModeRef.current === "voice") {
              setSpeakingMsgId(botMsg.id);
              speak(confirmMsg, detected);
            }
            return updated;
          });
          setWizardStep("confirm");
          return;
        }

        if (wizardStep === "confirm") {
          const lower = trimmed.toLowerCase();
          if (lower === "yes" || lower === "ஆம்" || lower.startsWith("y")) {
            setWizardStep("complete");
            const escMsg = mkMsg("bot", ESCALATION_SUCCESS[detected]);
            setMessages((m) => [...m, escMsg]);
            setShowEscalationForm(false);
            apiEscalateChatbotCase({
              sessionId,
              userName: wizardData.name ?? "",
              userEmail: wizardData.email ?? "",
              userPhone: wizardData.phone ?? "",
              issueDescription: wizardData.description ?? trimmed,
              location: wizardData.address ?? "",
              caseCategory: wizardData.caseType ?? "Other",
              chatHistory: chatHistoryRef.current,
            }).catch(() => {
              /* silent */
            });
            return;
          }
          const restartMsg = mkMsg(
            "bot",
            detected === "ta"
              ? "சரி, மீண்டும் தொடங்குவோம். உங்கள் முழு பெயரை உள்ளிடுங்கள்:"
              : "Alright, let's start over. Please enter your full name:",
          );
          setMessages((m) => [...m, restartMsg]);
          setWizardData({});
          setWizardStep("name");
          return;
        }

        if (nextStep && WIZARD_PROMPTS[nextStep]) {
          setWizardStep(nextStep);
          const prompt = WIZARD_PROMPTS[nextStep][detected];
          if (prompt) {
            const botMsg = mkMsg("bot", prompt);
            setMessages((m) => [...m, botMsg]);
            chatHistoryRef.current = [
              ...chatHistoryRef.current,
              {
                id: String(botMsg.id),
                role: "assistant",
                content: prompt,
                createdAt: Date.now(),
              },
            ];
            if (chatModeRef.current === "voice") {
              setSpeakingMsgId(botMsg.id);
              speak(prompt, detected);
            }
          }
        }
        return;
      }

      // ── Escalation keywords ──────────────────────────────────────────────
      const ESCALATION_KW = [
        "urgent",
        "admin",
        "escalate",
        "help me",
        "i need a lawyer",
        "emergency",
        "வழக்கறிஞர் வேண்டும்",
        "அவசரம்",
        "நிர்வாகி",
      ];
      const lower = trimmed.toLowerCase();
      const wantsEscalation = ESCALATION_KW.some((kw) => lower.includes(kw));
      if (wantsEscalation) {
        const botMsg = mkMsg("bot", ESCALATION_OFFER[detected], {
          isEscalationOffer: true,
        });
        setMessages((m) => [...m, botMsg]);
        setLastEscalationMsgId(botMsg.id);
        chatHistoryRef.current = [
          ...chatHistoryRef.current,
          {
            id: String(botMsg.id),
            role: "assistant",
            content: ESCALATION_OFFER[detected],
            createdAt: Date.now(),
          },
        ];
        return;
      }

      // ── File case keyword ────────────────────────────────────────────────
      const FILE_CASE_KW = [
        "file a case",
        "file case",
        "வழக்கு தாக்கல்",
        "case file",
        "complaint file",
      ];
      const wantsFileCase = FILE_CASE_KW.some((kw) => lower.includes(kw));
      if (wantsFileCase) {
        const prompt =
          detected === "ta"
            ? "📋 வழக்கு தாக்கல் தொடங்குவோம். உங்கள் முழு பெயரை உள்ளிடுங்கள்:"
            : "📋 Let's file a case. Please enter your full name:";
        const botMsg = mkMsg("bot", prompt);
        setMessages((prev) => [...prev, botMsg]);
        setWizardStep("name");
        setWizardData({});
        chatHistoryRef.current = [
          ...chatHistoryRef.current,
          {
            id: String(botMsg.id),
            role: "assistant",
            content: prompt,
            createdAt: Date.now(),
          },
        ];
        return;
      }

      // ── Legal engine response ────────────────────────────────────────────
      setIsThinking(true);
      setTimeout(() => {
        try {
          const legalResp =
            getLegalResponse(trimmed, sessionHistoryRef.current, detected) ??
            getFallbackResponse(detected);

          // Track for anti-repetition
          sessionHistoryRef.current = [
            ...sessionHistoryRef.current,
            {
              query: trimmed,
              category: legalResp.categoryOfOffence ?? legalResp.category,
            },
          ];

          const botMsg = mkMsg(
            "bot",
            legalResp.categoryOfOffence ?? legalResp.category,
            {
              legalResponse: legalResp,
              disclaimer: true,
              detectedCategory:
                legalResp.categoryOfOffence ?? legalResp.category,
            },
          );
          setMessages((m) => [...m, botMsg]);
          chatHistoryRef.current = [
            ...chatHistoryRef.current,
            {
              id: String(botMsg.id),
              role: "assistant",
              content: legalResp.explanation,
              createdAt: Date.now(),
            },
          ];

          if (chatModeRef.current === "voice") {
            setSpeakingMsgId(botMsg.id);
            speak(legalResp.explanation, detected);
          }
        } catch (error) {
          console.error("Chatbot widget response failed", error);
          const fallbackResp = getFallbackResponse(detected);
          const botMsg = mkMsg(
            "bot",
            fallbackResp.categoryOfOffence ?? fallbackResp.category,
            {
              legalResponse: fallbackResp,
              disclaimer: true,
              detectedCategory:
                fallbackResp.categoryOfOffence ?? fallbackResp.category,
            },
          );
          setMessages((m) => [...m, botMsg]);
          if (chatModeRef.current === "voice") {
            setSpeakingMsgId(botMsg.id);
            speak(fallbackResp.explanation, detected);
          }
        } finally {
          setIsThinking(false);
        }
      }, 500);
    },
    [
      language,
      setLanguage,
      speak,
      sessionId,
      wizardStep,
      wizardData,
      advanceWizard,
      buildConfirmMsg,
    ],
  );

  function isTamilQuery(text: string): boolean {
    return /[\u0B80-\u0BFF]/.test(text);
  }

  useEffect(() => {
    sendMessageRef.current = sendMessage;
  }, [sendMessage]);

  // Voice finalize
  useEffect(() => {
    if (voiceState === "processing") {
      const t = transcriptRef.current.trim();
      if (t && chatModeRef.current === "voice") {
        clearTranscriptRef.current();
        setInput("");
        sendMessageRef.current(t);
      }
    }
  }, [voiceState]);

  useEffect(() => {
    if (voiceError) clearError();
  }, [voiceError, clearError]);
  useEffect(() => {
    if (chatMode === "text") {
      stopSpeaking();
      setSpeakingMsgId(null);
    }
  }, [chatMode, stopSpeaking]);
  useEffect(() => {
    if (!isSpeaking) setSpeakingMsgId(null);
  }, [isSpeaking]);
  useEffect(() => {
    if (!isOpen) {
      stopListening();
      stopSpeaking();
      setSpeakingMsgId(null);
    }
  }, [isOpen, stopListening, stopSpeaking]);

  // ─── Handlers ────────────────────────────────────────────────────────────────
  function handleOpen() {
    setIsOpen(true);
    setIsMinimized(false);
  }
  function handleClose() {
    setIsOpen(false);
    setIsMinimized(false);
  }

  function handleLangToggle() {
    const next: Lang = lang === "en" ? "ta" : "en";
    setDetectedLang(next);
    setLanguage(next);
    setMessages([mkMsg("bot", GREETING[next])]);
    setShowEscalationForm(false);
    setLastEscalationMsgId(null);
    setWizardStep(null);
    setWizardData({});
    setShowTopics(true);
    chatHistoryRef.current = [];
    sessionHistoryRef.current = [];
    stopSpeaking();
    setSpeakingMsgId(null);
  }

  function handleTopicSelect(query: string) {
    setShowTopics(false);
    sendMessage(query);
  }

  function handleMenuFileCase() {
    const prompt =
      lang === "ta"
        ? "📋 வழக்கு தாக்கல் தொடங்குவோம். உங்கள் முழு பெயரை உள்ளிடுங்கள்:"
        : "📋 Let's file a case. Please enter your full name:";
    const botMsg = mkMsg("bot", prompt);
    setMessages((prev) => [...prev, botMsg]);
    setWizardStep("name");
    setWizardData({});
    setShowTopics(false);
  }

  function handleSend() {
    if (input.trim()) sendMessage(input);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function handleVoiceMicClick() {
    if (isListening) stopListening();
    else startListening(lang);
  }

  function handleSpeakMessage(text: string, id: number) {
    setSpeakingMsgId(id);
    speak(text, lang);
  }
  function handleStopSpeaking() {
    stopSpeaking();
    setSpeakingMsgId(null);
  }

  function handleModeToggle(mode: ChatMode) {
    setChatMode(mode);
    if (mode === "text") {
      stopListening();
      stopSpeaking();
      setSpeakingMsgId(null);
    }
  }

  function handleEscalationSuccess(msg: string) {
    setShowEscalationForm(false);
    const botMsg = mkMsg("bot", msg);
    setMessages((prev) => [...prev, botMsg]);
    chatHistoryRef.current = [
      ...chatHistoryRef.current,
      {
        id: String(botMsg.id),
        role: "assistant",
        content: msg,
        createdAt: Date.now(),
      },
    ];
  }

  function handleQuickAction(
    action: "file_case" | "view_lawyers" | "contact_helpline",
    category?: string,
  ) {
    if (action === "file_case") {
      navigate({
        to: "/user/file-case",
        state: category ? { caseType: category } : undefined,
      } as Parameters<typeof navigate>[0]);
      handleClose();
    } else if (action === "view_lawyers") {
      navigate({ to: "/user/lawyers" });
      handleClose();
    } else if (action === "contact_helpline") {
      navigate({ to: "/user/dashboard" });
      handleClose();
    }
  }

  const charsLeft = MAX_INPUT_CHARS - input.length;
  const isNearLimit = charsLeft <= 50;

  // ─── Render ──────────────────────────────────────────────────────────────────
  return (
    <div
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 flex flex-col items-end gap-3"
      style={{ zIndex: "var(--z-chatbot)" }}
      data-ocid="chatbot.widget"
    >
      {/* ── Chat Panel ── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="chat-panel"
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="bg-card border border-border shadow-2xl overflow-hidden flex flex-col fixed inset-x-0 bottom-0 rounded-t-2xl sm:relative sm:inset-auto sm:rounded-2xl w-full sm:w-[380px]"
            style={{
              maxHeight: "80vh",
              bottom: 0,
              paddingBottom: "env(safe-area-inset-bottom)",
            }}
            data-ocid="chatbot.dialog"
          >
            {/* Mobile drag handle */}
            <div className="sm:hidden flex justify-center pt-2 pb-0 bg-primary">
              <div className="w-8 h-1 rounded-full bg-primary-foreground/30" />
            </div>

            {/* Header */}
            <div className="bg-primary px-4 py-2.5 sm:py-3 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-full bg-accent/20 border border-accent/40 flex items-center justify-center flex-shrink-0">
                  <Scale className="w-4 h-4 text-accent" />
                </div>
                <div className="min-w-0">
                  <div className="font-display font-semibold text-primary-foreground text-sm leading-none truncate">
                    {t("chatbot.title")}
                  </div>
                  <div
                    className={`text-primary-foreground/60 text-xs mt-0.5 truncate ${isTamil ? "text-tamil" : ""}`}
                  >
                    {wizardStep && wizardStep !== "complete"
                      ? lang === "ta"
                        ? "வழக்கு தாக்கல் நடைபெறுகிறது…"
                        : "Case filing in progress…"
                      : isTamil
                        ? "இந்திய சட்ட உதவி"
                        : "Indian Law · Always Available"}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                {browserSupported && (
                  <fieldset
                    className="flex items-center bg-primary-foreground/10 rounded-full p-0.5 gap-0.5 border-0 m-0"
                    aria-label={isTamil ? "அரட்டை முறை" : "Chat mode"}
                  >
                    <button
                      type="button"
                      onClick={() => handleModeToggle("text")}
                      className={`p-1.5 rounded-full transition-all duration-200 min-w-[28px] min-h-[28px] flex items-center justify-center ${chatMode === "text" ? "bg-primary-foreground text-primary" : "text-primary-foreground/60 hover:text-primary-foreground"}`}
                      aria-pressed={chatMode === "text"}
                      data-ocid="chatbot.text_mode_toggle"
                    >
                      <Keyboard className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleModeToggle("voice")}
                      className={`p-1.5 rounded-full transition-all duration-200 min-w-[28px] min-h-[28px] flex items-center justify-center ${chatMode === "voice" ? "bg-primary-foreground text-primary" : "text-primary-foreground/60 hover:text-primary-foreground"}`}
                      aria-pressed={chatMode === "voice"}
                      data-ocid="chatbot.voice_mode_toggle"
                    >
                      <Mic className="w-3 h-3" />
                    </button>
                  </fieldset>
                )}
                <button
                  type="button"
                  onClick={handleLangToggle}
                  className="flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20 transition-smooth min-h-[28px]"
                  aria-label={t("voice.langToggle")}
                  data-ocid="chatbot.lang_toggle"
                >
                  <Globe className="w-3 h-3" />
                  <span className="leading-none">
                    {lang === "en" ? "EN" : "TA"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsMinimized((v) => !v)}
                  className="p-1.5 text-primary-foreground/60 hover:text-primary-foreground transition-smooth min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full hover:bg-primary-foreground/10 touch-manipulation"
                  aria-label={isTamil ? "சுருக்கவும்" : "Minimize"}
                  data-ocid="chatbot.minimize_button"
                >
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${isMinimized ? "rotate-180" : ""}`}
                  />
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="p-1.5 text-primary-foreground/60 hover:text-primary-foreground transition-smooth min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full hover:bg-primary-foreground/10 touch-manipulation"
                  aria-label={isTamil ? "மூடு" : "Close"}
                  data-ocid="chatbot.close_button"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <AnimatePresence>
              {!isMinimized && (
                <motion.div
                  key="chat-body"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex flex-col overflow-hidden flex-1 min-h-0"
                >
                  {/* Messages area */}
                  <div
                    ref={messagesContainerRef}
                    className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 min-h-[160px] max-h-[260px] scrollbar-thin"
                    style={
                      {
                        WebkitOverflowScrolling: "touch",
                      } as React.CSSProperties
                    }
                  >
                    {/* Disclaimer */}
                    <div className="rounded-lg bg-amber-50/60 dark:bg-amber-950/20 border border-amber-300/30 px-2.5 py-2 text-[10px] text-amber-800 dark:text-amber-300 leading-relaxed">
                      ⚠️ {DISCLAIMER[lang]}
                    </div>

                    {/* Topic quick-start pills */}
                    {showTopics && messages.length <= 1 && (
                      <motion.div
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-wrap gap-1.5"
                        data-ocid="chatbot.topic_selector"
                      >
                        <p
                          className={`text-[10px] text-muted-foreground font-medium w-full ${isTamil ? "text-tamil" : ""}`}
                        >
                          {lang === "ta"
                            ? "தலைப்பு தேர்ந்தெடுக்கவும்:"
                            : "Select a topic:"}
                        </p>
                        {TOPIC_STARTERS[lang].map((tp, i) => (
                          <button
                            key={tp.label}
                            type="button"
                            onClick={() => handleTopicSelect(tp.query)}
                            className={`text-[10px] px-2 py-1 rounded-full bg-background border border-border hover:border-accent/40 hover:bg-accent/5 text-foreground transition-smooth ${isTamil ? "text-tamil" : ""}`}
                            data-ocid={`chatbot.topic.${i + 1}`}
                          >
                            {tp.label}
                          </button>
                        ))}
                      </motion.div>
                    )}

                    {messages.map((msg, idx) => (
                      <div
                        key={msg.id}
                        data-ocid={`chatbot.message.item.${idx + 1}`}
                      >
                        <div
                          className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}
                        >
                          {msg.from === "bot" && (
                            <div className="w-6 h-6 rounded-full bg-accent/10 border border-accent/30 flex items-center justify-center mr-2 flex-shrink-0 mt-0.5">
                              <Scale className="w-3 h-3 text-accent" />
                            </div>
                          )}
                          <div
                            className={`max-w-[80%] px-3 py-2 rounded-xl text-xs leading-relaxed break-words ${
                              msg.from === "user"
                                ? "bg-accent text-accent-foreground rounded-br-sm"
                                : msg.isError
                                  ? "bg-destructive/10 text-destructive rounded-bl-sm border border-destructive/20"
                                  : "bg-muted text-foreground rounded-bl-sm"
                            } ${isTamil ? "text-tamil" : ""}`}
                          >
                            {msg.from === "bot" && msg.legalResponse
                              ? renderLegalResponseContent(
                                  msg.legalResponse,
                                  lang,
                                  isTamil,
                                )
                              : renderWidgetTextContent(msg.text, isTamil)}
                          </div>
                          {msg.from === "bot" && (
                            <div className="ml-1.5 self-end mb-0.5">
                              <SpeakerButton
                                isSpeaking={
                                  speakingMsgId === msg.id && isSpeaking
                                }
                                text={
                                  msg.legalResponse
                                    ? msg.legalResponse.explanation
                                    : msg.text
                                }
                                onClick={() =>
                                  speakingMsgId === msg.id && isSpeaking
                                    ? handleStopSpeaking()
                                    : handleSpeakMessage(
                                        msg.legalResponse
                                          ? msg.legalResponse.explanation
                                          : msg.text,
                                        msg.id,
                                      )
                                }
                                className="mt-0.5 flex-shrink-0 opacity-60 hover:opacity-100"
                              />
                            </div>
                          )}
                        </div>

                        {/* Disclaimer — now embedded inside renderLegalResponseContent for structured responses */}

                        {/* Quick action buttons for legal responses */}
                        {msg.from === "bot" &&
                          msg.legalResponse &&
                          (msg.legalResponse.suggestedActions?.length ?? 0) >
                            0 && (
                            <motion.div
                              initial={{ opacity: 0, y: 4 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="flex flex-wrap gap-1.5 mt-2 ml-8"
                              data-ocid="chatbot.widget.suggested_actions"
                            >
                              {(msg.legalResponse?.suggestedActions ?? []).map(
                                (action) => {
                                  if (action === "file_case")
                                    return (
                                      <button
                                        key="fc"
                                        type="button"
                                        onClick={() =>
                                          handleQuickAction(
                                            "file_case",
                                            msg.detectedCategory,
                                          )
                                        }
                                        className={`text-[10px] px-2.5 py-1 rounded-full bg-primary/10 border border-primary/30 text-primary hover:bg-primary/20 transition-smooth flex items-center gap-1 ${isTamil ? "text-tamil" : ""}`}
                                        data-ocid="chatbot.widget.action.file_case_button"
                                      >
                                        <FileText className="w-2.5 h-2.5" />
                                        {lang === "ta"
                                          ? "வழக்கு தாக்கல்"
                                          : "File Case"}
                                      </button>
                                    );
                                  if (action === "view_lawyers")
                                    return (
                                      <button
                                        key="vl"
                                        type="button"
                                        onClick={() =>
                                          handleQuickAction("view_lawyers")
                                        }
                                        className={`text-[10px] px-2.5 py-1 rounded-full bg-accent/10 border border-accent/30 text-accent hover:bg-accent/20 transition-smooth flex items-center gap-1 ${isTamil ? "text-tamil" : ""}`}
                                        data-ocid="chatbot.widget.action.view_lawyers_button"
                                      >
                                        <Users className="w-2.5 h-2.5" />
                                        {lang === "ta"
                                          ? "வழக்கறிஞர்கள்"
                                          : "View Lawyers"}
                                      </button>
                                    );
                                  if (action === "contact_helpline")
                                    return (
                                      <button
                                        key="ch"
                                        type="button"
                                        onClick={() =>
                                          handleQuickAction("contact_helpline")
                                        }
                                        className={`text-[10px] px-2.5 py-1 rounded-full bg-green-50 dark:bg-green-950/30 border border-green-400/30 text-green-700 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/40 transition-smooth flex items-center gap-1 ${isTamil ? "text-tamil" : ""}`}
                                        data-ocid="chatbot.widget.action.helpline_button"
                                      >
                                        <Phone className="w-2.5 h-2.5" />
                                        {lang === "ta" ? "உதவி எண்" : "Helpline"}
                                      </button>
                                    );
                                  return null;
                                },
                              )}
                            </motion.div>
                          )}

                        {/* Escalation action buttons */}
                        {msg.from === "bot" &&
                          msg.isEscalationOffer &&
                          msg.id === lastEscalationMsgId &&
                          !showEscalationForm &&
                          idx === messages.length - 1 && (
                            <motion.div
                              initial={{ opacity: 0, y: 4 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="flex flex-col gap-1.5 mt-2 ml-8"
                            >
                              <button
                                type="button"
                                onClick={handleMenuFileCase}
                                className={`text-xs px-2.5 py-1.5 rounded-lg border border-accent/40 text-accent bg-accent/5 hover:bg-accent/10 transition-smooth text-left ${isTamil ? "text-tamil" : ""}`}
                                data-ocid="chatbot.widget.escalation.file_case_button"
                              >
                                📋{" "}
                                {isTamil
                                  ? "வழக்கு தாக்கல் (வழிகாட்டப்பட்டது)"
                                  : "File a Case (Guided)"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setShowEscalationForm(true)}
                                className={`text-xs px-2.5 py-1.5 rounded-lg border border-destructive/30 text-destructive bg-destructive/5 hover:bg-destructive/10 transition-smooth flex items-center gap-1.5 ${isTamil ? "text-tamil" : ""}`}
                                data-ocid="chatbot.widget.escalation.escalate_admin_button"
                              >
                                <ShieldAlert className="w-3 h-3" />
                                {isTamil
                                  ? "நிர்வாகிக்கு அனுப்பவும்"
                                  : "Escalate to Admin"}
                              </button>
                            </motion.div>
                          )}
                      </div>
                    ))}

                    {/* Thinking indicator */}
                    <AnimatePresence>
                      {isThinking && (
                        <motion.div
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="flex items-center gap-2"
                          data-ocid="chatbot.loading_state"
                        >
                          <div className="w-6 h-6 rounded-full bg-accent/10 border border-accent/30 flex items-center justify-center flex-shrink-0">
                            <Scale className="w-3 h-3 text-accent" />
                          </div>
                          <div className="bg-muted rounded-xl px-3 py-2 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 bg-muted-foreground/60 rounded-full animate-bounce [animation-delay:-0.3s]" />
                            <span className="w-1.5 h-1.5 bg-muted-foreground/60 rounded-full animate-bounce [animation-delay:-0.15s]" />
                            <span className="w-1.5 h-1.5 bg-muted-foreground/60 rounded-full animate-bounce" />
                            <span
                              className={`text-[10px] text-muted-foreground ml-1 ${isTamil ? "text-tamil" : ""}`}
                            >
                              {STATES.thinking[lang]}
                            </span>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <div ref={bottomRef} />
                  </div>

                  {/* Escalation form */}
                  <AnimatePresence>
                    {showEscalationForm && (
                      <EscalationInlineForm
                        lang={lang}
                        isTamil={isTamil}
                        sessionId={sessionId}
                        chatHistory={chatHistoryRef.current}
                        wizardData={wizardData}
                        onCancel={() => setShowEscalationForm(false)}
                        onSuccess={handleEscalationSuccess}
                      />
                    )}
                  </AnimatePresence>

                  {/* Voice panel */}
                  <AnimatePresence>
                    {chatMode === "voice" && browserSupported && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ duration: 0.22 }}
                        className="border-t border-border bg-background/80 px-4 py-3 flex flex-col items-center gap-2"
                        data-ocid="chatbot.voice_panel"
                      >
                        <VoiceIndicator state={voiceState} />
                        <VoiceButton
                          isListening={isListening}
                          isProcessing={isProcessing}
                          disabled={!browserSupported}
                          onClick={handleVoiceMicClick}
                          size="lg"
                          aria-label={
                            isListening
                              ? t("voice.stopListening")
                              : t("voice.startListening")
                          }
                          data-ocid="chatbot.voice_mic_button"
                        />
                        <AnimatePresence mode="wait">
                          {isListening ? (
                            <motion.p
                              key="listening"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              className={`text-xs text-destructive font-medium ${isTamil ? "text-tamil" : ""}`}
                              aria-live="polite"
                            >
                              {STATES.listening[lang]}
                            </motion.p>
                          ) : isProcessing ? (
                            <motion.p
                              key="processing"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              className={`text-xs text-accent font-medium ${isTamil ? "text-tamil" : ""}`}
                              aria-live="polite"
                            >
                              {STATES.processing[lang]}
                            </motion.p>
                          ) : isSpeaking ? (
                            <motion.p
                              key="speaking"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              className={`text-xs text-accent font-medium ${isTamil ? "text-tamil" : ""}`}
                              aria-live="polite"
                            >
                              {STATES.speaking[lang]}
                            </motion.p>
                          ) : (
                            <motion.p
                              key="tap-hint"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              className={`text-xs text-muted-foreground ${isTamil ? "text-tamil" : ""}`}
                            >
                              {t("voice.tapToSpeak")}
                            </motion.p>
                          )}
                        </AnimatePresence>
                        {input && (
                          <p
                            className={`text-xs text-foreground/70 italic text-center px-4 max-w-full line-clamp-2 ${isTamil ? "text-tamil" : ""}`}
                          >
                            "{input}"
                          </p>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Wizard progress */}
                  {wizardStep && wizardStep !== "complete" && (
                    <div className="px-3 py-1.5 border-t border-border bg-accent/5 flex items-center gap-2">
                      <div className="flex-1 bg-border rounded-full h-1">
                        <div
                          className="bg-accent h-1 rounded-full transition-all duration-500"
                          style={{
                            width: `${Math.min(((WIZARD_ORDER.indexOf(wizardStep === "confirm" ? "mode" : wizardStep) + 1) / WIZARD_ORDER.length) * 100, 100)}%`,
                          }}
                        />
                      </div>
                      <span
                        className={`text-[10px] text-muted-foreground flex-shrink-0 ${isTamil ? "text-tamil" : ""}`}
                      >
                        {isTamil ? "வழக்கு தாக்கல்" : "Filing case"}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setWizardStep(null);
                          setWizardData({});
                          const cm = mkMsg(
                            "bot",
                            lang === "ta"
                              ? "வழக்கு தாக்கல் ரத்து செய்யப்பட்டது."
                              : "Case filing cancelled. How else can I help?",
                          );
                          setMessages((m) => [...m, cm]);
                        }}
                        className={`text-[10px] text-destructive hover:underline flex-shrink-0 min-h-[24px] flex items-center ${isTamil ? "text-tamil" : ""}`}
                        data-ocid="chatbot.wizard.cancel_button"
                      >
                        {isTamil ? "ரத்து" : "Cancel"}
                      </button>
                    </div>
                  )}

                  {/* Footer quick links */}
                  {!showEscalationForm && !wizardStep && (
                    <div className="px-3 py-2 border-t border-border/50 bg-background flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            navigate({ to: "/user/file-case" });
                            handleClose();
                          }}
                          className={`text-[10px] flex items-center gap-1 text-muted-foreground hover:text-accent transition-smooth min-h-[24px] ${isTamil ? "text-tamil" : ""}`}
                          data-ocid="chatbot.widget.file_case_link"
                        >
                          <FileText className="w-3 h-3" />
                          <span className="hidden xs:inline">
                            {isTamil ? "தாக்கல்" : "File"}
                          </span>
                        </button>
                        <span className="text-border text-[10px]">·</span>
                        <button
                          type="button"
                          onClick={() => {
                            navigate({ to: "/user/lawyers" });
                            handleClose();
                          }}
                          className={`text-[10px] flex items-center gap-1 text-muted-foreground hover:text-accent transition-smooth min-h-[24px] ${isTamil ? "text-tamil" : ""}`}
                          data-ocid="chatbot.widget.find_lawyer_link"
                        >
                          <Users className="w-3 h-3" />
                          <span className="hidden xs:inline">
                            {isTamil ? "வழக்கறிஞர்" : "Lawyer"}
                          </span>
                        </button>
                        <span className="text-border text-[10px]">·</span>
                        <a
                          href="tel:1930"
                          className={`text-[10px] flex items-center gap-1 text-muted-foreground hover:text-green-600 transition-smooth min-h-[24px] ${isTamil ? "text-tamil" : ""}`}
                          data-ocid="chatbot.widget.helplines_link"
                        >
                          <Phone className="w-3 h-3" />
                          <span className="hidden xs:inline">1930</span>
                        </a>
                        <span className="text-border text-[10px]">·</span>
                        <a
                          href="https://cybercrime.gov.in"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[10px] flex items-center gap-1 text-muted-foreground hover:text-accent transition-smooth min-h-[24px]"
                          data-ocid="chatbot.widget.cyber_link"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span className="hidden xs:inline">Cyber</span>
                        </a>
                        <span className="text-border text-[10px]">·</span>
                        <a
                          href="https://consumerhelpline.gov.in"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[10px] flex items-center gap-1 text-muted-foreground hover:text-accent transition-smooth min-h-[24px]"
                          data-ocid="chatbot.widget.consumer_link"
                        >
                          <BookOpen className="w-3 h-3" />
                          <span className="hidden xs:inline">
                            {isTamil ? "நுகர்வோர்" : "Consumer"}
                          </span>
                        </a>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowEscalationForm(true)}
                        className={`text-[10px] flex items-center gap-1 text-muted-foreground hover:text-destructive transition-smooth min-h-[24px] ${isTamil ? "text-tamil" : ""}`}
                        data-ocid="chatbot.speak_to_admin_button"
                      >
                        <ShieldAlert className="w-3 h-3" />
                        {isTamil ? "நிர்வாகி" : "Admin"}
                      </button>
                    </div>
                  )}

                  {/* Text input */}
                  <div className="flex flex-col gap-0 border-t border-border bg-background flex-shrink-0">
                    <div className="flex items-center gap-2 px-3 py-2">
                      {chatMode === "text" && browserSupported && (
                        <VoiceButton
                          isListening={isListening}
                          isProcessing={isProcessing}
                          disabled={!browserSupported}
                          onClick={handleVoiceMicClick}
                          size="sm"
                          aria-label={
                            isListening
                              ? t("voice.stopListening")
                              : t("voice.startListening")
                          }
                          data-ocid="chatbot.inline_mic_button"
                        />
                      )}
                      <input
                        ref={inputRef}
                        value={input}
                        onChange={(e) => {
                          if (e.target.value.length <= MAX_INPUT_CHARS)
                            setInput(e.target.value);
                        }}
                        onKeyDown={handleKeyDown}
                        maxLength={MAX_INPUT_CHARS}
                        placeholder={
                          chatMode === "voice"
                            ? isTamil
                              ? "குரல் பதிவு…"
                              : "Voice transcript…"
                            : wizardStep
                              ? isTamil
                                ? "இங்கே தட்டச்சு செய்யுங்கள்…"
                                : "Type your answer here…"
                              : isTamil
                                ? "சட்ட கேள்வி கேளுங்கள்..."
                                : "Ask a legal question..."
                        }
                        readOnly={chatMode === "voice" && isListening}
                        style={{ fontSize: "16px" }}
                        className={`flex-1 text-xs bg-muted rounded-lg px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring min-w-0 min-h-[40px] touch-manipulation ${isTamil ? "text-tamil" : ""}`}
                        data-ocid="chatbot.input"
                        aria-label={isTamil ? "செய்தி உள்ளீடு" : "Message input"}
                      />
                      <Button
                        size="sm"
                        onClick={handleSend}
                        disabled={!input.trim() || isThinking}
                        className="btn-legal-secondary h-10 w-10 p-0 flex-shrink-0 min-h-[40px] touch-manipulation"
                        aria-label={t("chatbot.send")}
                        data-ocid="chatbot.send_button"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                    {isNearLimit && input.length > 0 && (
                      <div className="px-3 pb-1.5 flex justify-end">
                        <span
                          className={`text-[10px] ${charsLeft <= 10 ? "text-destructive" : "text-muted-foreground"}`}
                        >
                          {charsLeft}
                        </span>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-foreground/20 sm:hidden"
            style={{ zIndex: "calc(var(--z-chatbot) - 1)" }}
            onClick={handleClose}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Floating toggle */}
      <motion.button
        onClick={isOpen ? handleClose : handleOpen}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="w-14 h-14 rounded-full bg-accent shadow-xl flex items-center justify-center text-accent-foreground hover:bg-accent/90 transition-smooth focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 touch-manipulation"
        aria-label={
          isOpen
            ? isTamil
              ? "சட்ட உதவியாளரை மூடு"
              : "Close legal assistant"
            : isTamil
              ? "சட்ட உதவியாளரை திற"
              : "Open legal assistant"
        }
        data-ocid="chatbot.open_modal_button"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.span
              key="close-icon"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <X className="w-6 h-6" />
            </motion.span>
          ) : (
            <motion.span
              key="open-icon"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <Scale className="w-6 h-6" />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
