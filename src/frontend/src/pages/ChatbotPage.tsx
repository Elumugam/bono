import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { SpeakerButton } from "@/components/voice/SpeakerButton";
import { VoiceButton } from "@/components/voice/VoiceButton";
import { VoiceIndicator } from "@/components/voice/VoiceIndicator";
import { useVoice } from "@/hooks/use-voice";
import type { VoiceLanguage } from "@/hooks/use-voice";
import { apiEscalateChatbotCase, detectLanguage } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { getFallbackResponse, getLegalResponse } from "@/lib/legal-engine";
import type { LegalResponse } from "@/lib/legal-engine";
import type {
  ChatbotActionButton,
  ChatbotMessage,
  EscalateChatbotCaseRequest,
  WizardStep,
} from "@/types";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  AlertCircle,
  AlertTriangle,
  BookOpen,
  Bot,
  CheckCircle,
  ChevronRight,
  ExternalLink,
  FileText,
  Info,
  Keyboard,
  Lock,
  MessageSquarePlus,
  Mic,
  Phone,
  RefreshCcw,
  Send,
  ShieldAlert,
  Users,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "../hooks/use-auth";

// ─── Constants ────────────────────────────────────────────────────────────────

const CASE_TYPES_EN = [
  "Civil Case",
  "Criminal Case",
  "Family Case",
  "Property Dispute",
  "Cyber Crime",
  "Consumer Complaint",
  "Employment Issue",
  "Traffic Violation",
  "Other",
];

const CASE_TYPES_TA = [
  "சிவில் வழக்கு",
  "குற்றவியல் வழக்கு",
  "குடும்ப வழக்கு",
  "சொத்து தகராறு",
  "சைபர் குற்றம்",
  "நுகர்வோர் புகார்",
  "வேலை சிக்கல்",
  "போக்குவரத்து மீறல்",
  "மற்றவை",
];

const QUICK_PROMPTS_EN = [
  "Tell me about divorce laws",
  "How to file a complaint",
  "Property dispute help",
  "Cyber crime complaint",
  "Employment rights",
  "Speak to an admin",
];

const QUICK_PROMPTS_TA = [
  "விவாகரத்து சட்டங்கள் பற்றி சொல்லுங்கள்",
  "புகார் எப்படி தாக்கல் செய்வது",
  "சொத்து தகராறு உதவி",
  "சைபர் குற்ற புகார்",
  "வேலை உரிமைகள்",
  "நிர்வாகியிடம் பேச விரும்புகிறேன்",
];

// Wizard steps in order
const WIZARD_STEPS_ORDERED: WizardStep[] = [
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

const WIZARD_TOTAL = WIZARD_STEPS_ORDERED.length;

type ChatMode = "text" | "voice";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function wizardStepIndex(step: WizardStep): number {
  const idx = WIZARD_STEPS_ORDERED.indexOf(step);
  return idx >= 0 ? idx + 1 : 1;
}

/** Render structured markdown-like content */
function renderMessageContent(content: string) {
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let listItems: string[] = [];
  let orderedItems: { num: string; text: string }[] = [];

  const flushOrdered = (key: string) => {
    if (orderedItems.length > 0) {
      elements.push(
        <ol key={key} className="list-none space-y-1.5 my-2 pl-0">
          {orderedItems.map((item) => (
            <li key={item.num} className="flex items-start gap-2">
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-accent/20 text-accent text-xs font-bold flex items-center justify-center mt-0.5">
                {item.num}
              </span>
              <span className="flex-1 text-sm leading-relaxed">
                {item.text}
              </span>
            </li>
          ))}
        </ol>,
      );
      orderedItems = [];
    }
  };

  const flushUnordered = (key: string) => {
    if (listItems.length > 0) {
      elements.push(
        <ul key={key} className="space-y-1 my-2 pl-0">
          {listItems.map((item, i) => (
            <li
              key={`bullet-${i}-${item.slice(0, 8)}`}
              className="flex items-start gap-2"
            >
              <span className="text-accent mt-1.5 flex-shrink-0">•</span>
              <span className="flex-1 text-sm leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>,
      );
      listItems = [];
    }
  };

  lines.forEach((line, idx) => {
    const key = `line-${idx}`;
    const orderedMatch = line.match(/^(\d+)\.\s+(.+)/);
    const bulletMatch = line.match(/^[•\-*]\s+(.+)/);
    const boldHeading = line.match(/^\*\*(.+)\*\*$/);

    if (orderedMatch) {
      flushUnordered(`ul-${idx}`);
      orderedItems.push({ num: orderedMatch[1], text: orderedMatch[2] });
    } else if (bulletMatch) {
      flushOrdered(`ol-${idx}`);
      listItems.push(bulletMatch[1]);
    } else if (boldHeading) {
      flushOrdered(`ol-${idx}`);
      flushUnordered(`ul-${idx}`);
      elements.push(
        <p
          key={key}
          className="font-semibold text-sm text-foreground mt-2 mb-1"
        >
          {boldHeading[1]}
        </p>,
      );
    } else if (line.trim() === "") {
      flushOrdered(`ol-${idx}`);
      flushUnordered(`ul-${idx}`);
    } else {
      flushOrdered(`ol-${idx}`);
      flushUnordered(`ul-${idx}`);
      const parts = line.split(/\*\*(.+?)\*\*/g);
      if (parts.length > 1) {
        elements.push(
          <p key={key} className="text-sm leading-relaxed">
            {parts.map((part, i) =>
              i % 2 === 1 ? (
                <strong
                  key={`bold-${part.slice(0, 6)}-${i}`}
                  className="font-semibold"
                >
                  {part}
                </strong>
              ) : (
                part
              ),
            )}
          </p>,
        );
      } else {
        elements.push(
          <p key={key} className="text-sm leading-relaxed">
            {line}
          </p>,
        );
      }
    }
  });

  flushOrdered("ol-final");
  flushUnordered("ul-final");
  return elements;
}

// ─── Rich LegalResponse renderer (mirrors ChatbotWidget's renderLegalResponseContent) ─

function renderLegalResponseContent(
  response: LegalResponse,
  isTamil: boolean,
): React.ReactNode {
  const fontClass = isTamil ? "font-tamil" : "";
  const isFallback =
    !response.confidence ||
    response.confidence < 1 ||
    response.categoryOfOffence === "N/A" ||
    response.explanation.includes("do not have sufficient") ||
    response.explanation.includes("இந்த கேள்விக்கு");

  if (isFallback) {
    return (
      <p className={`text-sm leading-relaxed text-foreground/90 ${fontClass}`}>
        {response.explanation}
      </p>
    );
  }

  return (
    <div className={`space-y-2 ${fontClass}`}>
      {/* Category badge — navy bg, teal text */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <span
          className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full"
          style={{
            background: "oklch(0.24 0.08 250)",
            color: "oklch(0.72 0.16 190)",
          }}
        >
          <ShieldAlert className="w-3 h-3 flex-shrink-0" />
          {response.categoryOfOffence}
        </span>
      </div>

      {/* Explanation */}
      <p className="text-sm leading-relaxed text-foreground/90">
        {response.explanation}
      </p>

      {/* Relevant laws as teal-bordered pill chips */}
      {response.relevantLaws.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
            {isTamil ? "தொடர்புடைய சட்டங்கள்:" : "Relevant Laws / Acts:"}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {response.relevantLaws.map((law) => (
              <span
                key={law}
                className="inline-flex items-center text-xs px-2 py-0.5 rounded-full border border-accent/40 text-accent font-medium bg-accent/5"
              >
                {law}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Examples in a left-border callout */}
      {(response.examples?.length ?? 0) > 0 && (
        <div className="pl-3 border-l-2 border-accent/40 bg-accent/5 rounded-r-lg py-2 mt-1">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
            {isTamil ? "உதாரணங்கள்:" : "Examples:"}
          </p>
          <ul className="space-y-1">
            {(response.examples ?? []).map((ex) => (
              <li
                key={ex.slice(0, 40)}
                className="text-xs leading-relaxed text-muted-foreground italic flex items-start gap-1.5"
              >
                <span className="flex-shrink-0 mt-0.5">•</span>
                <span>{ex}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Disclaimer from LegalResponse.disclaimer string */}
      {response.disclaimer && (
        <p className="text-xs text-muted-foreground/70 italic">
          ⚠️ {response.disclaimer}
        </p>
      )}
    </div>
  );
}

// ─── Case Info Keyword Map ─────────────────────────────────────────────────────

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  Cybercrime: [
    "hacking",
    "hack",
    "cyber",
    "fraud",
    "phishing",
    "online scam",
    "identity theft",
    "ransomware",
    "scam",
    "malware",
    "cybercrime",
    "சைபர்",
    "ஹேக்",
    "மோசடி",
  ],
  "Family Disputes": [
    "divorce",
    "custody",
    "marriage",
    "alimony",
    "maintenance",
    "domestic violence",
    "inheritance",
    "spouse",
    "marital",
    "விவாகரத்து",
    "குழந்தை",
    "திருமணம்",
    "குடும்பம்",
  ],
  "Property Issues": [
    "property",
    "land",
    "flat",
    "title",
    "deed",
    "boundary",
    "rent",
    "eviction",
    "squatter",
    "lease",
    "landlord",
    "tenant",
    "சொத்து",
    "நிலம்",
    "வீடு",
    "வாடகை",
  ],
  "Criminal Cases": [
    "assault",
    "theft",
    "murder",
    "robbery",
    "fir",
    "police",
    "crime",
    "arrested",
    "accused",
    "criminal",
    "bail",
    "charge",
    "தாக்குதல்",
    "திருட்டு",
    "போலீஸ்",
    "கைது",
  ],
  "Consumer Complaints": [
    "product",
    "refund",
    "consumer",
    "warranty",
    "defective",
    "cheated",
    "company refused",
    "faulty",
    "return",
    "seller",
    "நுகர்வோர்",
    "தயாரிப்பு",
    "திரும்பப் பெறுதல்",
  ],
};

function detectCaseCategory(message: string): string | null {
  const lower = message.toLowerCase();
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    for (const kw of keywords) {
      if (lower.includes(kw.toLowerCase())) {
        return category;
      }
    }
  }
  return null;
}

// ─── CaseInfoSuggestionCard ────────────────────────────────────────────────────

interface LocalCaseInfo {
  category: string;
  definition: string;
}

interface CaseInfoSuggestionCardProps {
  caseInfo: LocalCaseInfo;
  isTamil: boolean;
  onViewDetails: (category: string) => void;
  onDismiss: () => void;
}

function CaseInfoSuggestionCard({
  caseInfo,
  isTamil,
  onViewDetails,
  onDismiss,
}: CaseInfoSuggestionCardProps) {
  const preview =
    caseInfo.definition.length > 100
      ? `${caseInfo.definition.slice(0, 100)}…`
      : caseInfo.definition;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 6, scale: 0.97 }}
      transition={{ duration: 0.25 }}
      className="rounded-xl border border-primary/25 bg-primary/5 px-4 py-3 shadow-sm"
      data-ocid="chatbot.case_info_suggestion.card"
      role="complementary"
      aria-label="Case information suggestion"
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/15 flex items-center justify-center mt-0.5">
          <BookOpen className="w-3.5 h-3.5 text-primary" />
        </div>
        <div className="flex-1 min-w-0 space-y-1.5">
          <p
            className={`text-xs font-medium text-muted-foreground ${isTamil ? "font-tamil" : ""}`}
          >
            {isTamil
              ? "தொடர்புடைய சட்ட தகவல்:"
              : "Based on your query, you might find this helpful:"}
          </p>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-primary/15 px-2 py-0.5 text-xs font-semibold text-primary border border-primary/20">
              {caseInfo.category}
            </span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
            {preview}
          </p>
          <div className="flex items-center gap-2 pt-0.5">
            <Button
              size="sm"
              variant="outline"
              onClick={() => onViewDetails(caseInfo.category)}
              className="h-7 text-xs border-primary/30 text-primary hover:bg-primary/10 hover:border-primary/50 px-3 gap-1.5"
              data-ocid="chatbot.case_info_suggestion.view_button"
            >
              <BookOpen className="w-3 h-3" />
              {isTamil ? "முழு விவரம் காண்க" : "View Full Details"}
            </Button>
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="flex-shrink-0 p-0.5 text-muted-foreground/60 hover:text-muted-foreground transition-colors"
          aria-label="Dismiss suggestion"
          data-ocid="chatbot.case_info_suggestion.dismiss_button"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </motion.div>
  );
}

function DisclaimerBanner({
  isTamil,
  onDismiss,
}: {
  isTamil: boolean;
  onDismiss: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0, marginBottom: 0 }}
      transition={{ duration: 0.22 }}
      className="flex items-start gap-3 rounded-xl border border-amber-400/30 bg-amber-50/60 dark:bg-amber-950/20 px-4 py-3 mb-3"
      data-ocid="chatbot.disclaimer.banner"
      role="note"
      aria-label="Legal disclaimer"
    >
      <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p
          className={`text-xs text-amber-800 dark:text-amber-300 leading-relaxed font-medium ${isTamil ? "font-tamil" : ""}`}
        >
          {isTamil
            ? "இது பொதுவான சட்ட தகவல் மட்டுமே, தொழில்முறை சட்ட ஆலோசனை அல்ல. உங்கள் குறிப்பிட்ட வழக்கிற்கு தகுதிவாய்ந்த வழக்கறிஞரை அணுகுங்கள்."
            : "This is general legal information, not professional legal advice. Consult a qualified lawyer for your specific case."}
        </p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        className="p-0.5 text-amber-600/70 hover:text-amber-800 dark:text-amber-400/70 dark:hover:text-amber-200 flex-shrink-0 transition-colors"
        aria-label="Dismiss disclaimer"
        data-ocid="chatbot.disclaimer.dismiss_button"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </motion.div>
  );
}

// ─── QuickPrompts ─────────────────────────────────────────────────────────────

function QuickPromptsPanel({
  isTamil,
  onSelect,
}: {
  isTamil: boolean;
  onSelect: (prompt: string) => void;
}) {
  const prompts = isTamil ? QUICK_PROMPTS_TA : QUICK_PROMPTS_EN;
  const [collapsed, setCollapsed] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.25 }}
      className="mb-4"
    >
      <div className="flex items-center justify-between mb-2">
        <p
          className={`text-xs text-muted-foreground font-medium ${isTamil ? "font-tamil" : ""}`}
        >
          {isTamil ? "பொதுவான கேள்விகள்:" : "Suggested questions:"}
        </p>
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          className="sm:hidden text-xs text-muted-foreground hover:text-foreground px-2 py-0.5 rounded transition-colors"
          aria-label={collapsed ? "Show suggestions" : "Hide suggestions"}
        >
          {collapsed ? "▼" : "▲"}
        </button>
      </div>
      <div
        className={`${collapsed ? "hidden" : "grid"} grid-cols-1 sm:grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:gap-2`}
      >
        {prompts.map((prompt, i) => (
          <button
            type="button"
            key={prompt}
            onClick={() => onSelect(prompt)}
            className={`text-xs px-3 py-2 sm:py-1.5 rounded-full border border-border bg-card hover:bg-accent/10 hover:border-accent/50 text-foreground transition-smooth text-left sm:text-center min-h-[40px] sm:min-h-0 touch-manipulation ${isTamil ? "font-tamil" : ""}`}
            data-ocid={`chatbot.quick_prompt.${i + 1}`}
          >
            {prompt}
          </button>
        ))}
      </div>
    </motion.div>
  );
}

// ─── WizardCard ───────────────────────────────────────────────────────────────

interface WizardCardProps {
  step: WizardStep;
  isTamil: boolean;
  onSubmit: (value: string, step: WizardStep) => void;
  onCancel: () => void;
  wizardData: Partial<Record<string, string>>;
  isVoiceMode: boolean;
  voiceTranscript: string;
}

const STEP_LABELS: Record<
  string,
  { en: string; ta: string; placeholder?: { en: string; ta: string } }
> = {
  name: {
    en: "Your full name",
    ta: "உங்கள் முழு பெயர்",
    placeholder: { en: "e.g. Arjun Kumar", ta: "எ.கா. அர்ஜுன் குமார்" },
  },
  phone: {
    en: "Phone number",
    ta: "தொலைபேசி எண்",
    placeholder: { en: "e.g. +91 98765 43210", ta: "எ.கா. +91 98765 43210" },
  },
  email: {
    en: "Email address",
    ta: "மின்னஞ்சல் முகவரி",
    placeholder: { en: "e.g. arjun@email.com", ta: "எ.கா. arjun@email.com" },
  },
  address: {
    en: "Your location / district",
    ta: "உங்கள் இருப்பிடம் / மாவட்டம்",
    placeholder: { en: "e.g. Chennai, Tamil Nadu", ta: "எ.கா. சென்னை, தமிழ்நாடு" },
  },
  caseTitle: {
    en: "Brief case title",
    ta: "வழக்கின் சுருக்கமான தலைப்பு",
    placeholder: {
      en: "e.g. Landlord refusing to return deposit",
      ta: "எ.கா. கீழ்த்தட்டில் வாடகை விவாதம்",
    },
  },
  description: {
    en: "Describe your case in detail",
    ta: "உங்கள் வழக்கை விரிவாக விவரிக்கவும்",
    placeholder: {
      en: "Describe what happened, when, and who was involved…",
      ta: "என்ன நடந்தது, எப்போது, யார் சம்பந்தப்பட்டனர்…",
    },
  },
  caseType: { en: "Select case type", ta: "வழக்கு வகை தேர்ந்தெடுக்கவும்" },
  mode: { en: "How do you want to proceed?", ta: "எப்படி தொடர விரும்புகிறீர்கள்?" },
  confirm: {
    en: "Review your case before filing",
    ta: "தாக்கல் செய்வதற்கு முன் மதிப்பாய்வு செய்யுங்கள்",
  },
};

function WizardCard({
  step,
  isTamil,
  onSubmit,
  onCancel,
  wizardData,
  isVoiceMode,
  voiceTranscript,
}: WizardCardProps) {
  const [localValue, setLocalValue] = useState(
    step === "caseType"
      ? isTamil
        ? CASE_TYPES_TA[0]
        : CASE_TYPES_EN[0]
      : step === "mode"
        ? "Online"
        : "",
  );

  useEffect(() => {
    if (
      isVoiceMode &&
      voiceTranscript &&
      step !== "caseType" &&
      step !== "mode" &&
      step !== "confirm"
    ) {
      setLocalValue(voiceTranscript);
    }
  }, [voiceTranscript, isVoiceMode, step]);

  const stepNum = wizardStepIndex(step);
  const labelInfo = STEP_LABELS[step] ?? { en: step, ta: step };
  const label = isTamil ? labelInfo.ta : labelInfo.en;
  const placeholder = labelInfo.placeholder
    ? isTamil
      ? labelInfo.placeholder.ta
      : labelInfo.placeholder.en
    : label;
  const caseTypes = isTamil ? CASE_TYPES_TA : CASE_TYPES_EN;

  function handleSubmit() {
    if (step === "confirm") {
      onSubmit("confirm", "confirm");
    } else if (step === "caseType") {
      onSubmit(localValue || caseTypes[0], step);
    } else if (step === "mode") {
      onSubmit(localValue, step);
    } else {
      if (!localValue.trim()) return;
      onSubmit(localValue.trim(), step);
    }
  }

  if (step === "confirm") {
    const summaryFields: { key: string; en: string; ta: string }[] = [
      { key: "name", en: "Full Name", ta: "முழு பெயர்" },
      { key: "phone", en: "Phone", ta: "தொலைபேசி" },
      { key: "email", en: "Email", ta: "மின்னஞ்சல்" },
      { key: "address", en: "Location", ta: "இருப்பிடம்" },
      { key: "caseTitle", en: "Case Title", ta: "வழக்கு தலைப்பு" },
      { key: "caseType", en: "Case Type", ta: "வழக்கு வகை" },
      { key: "mode", en: "Mode", ta: "முறை" },
    ];
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl border border-accent/30 bg-accent/5 p-4 space-y-3"
        data-ocid="chatbot.wizard.confirm_card"
      >
        <div className="flex items-center justify-between">
          <p
            className={`text-xs font-semibold text-accent uppercase tracking-wider ${isTamil ? "font-tamil" : ""}`}
          >
            {isTamil ? "வழக்கு சுருக்கம்" : "Case Summary"}
          </p>
          <button
            type="button"
            onClick={onCancel}
            className="p-0.5 text-muted-foreground hover:text-foreground"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="space-y-1.5 max-h-52 overflow-y-auto">
          {summaryFields.map((f) => (
            <div key={f.key} className="flex gap-2 text-xs">
              <span className="font-medium text-muted-foreground min-w-[90px] flex-shrink-0">
                {isTamil ? f.ta : f.en}:
              </span>
              <span
                className={`text-foreground flex-1 min-w-0 break-words ${isTamil ? "font-tamil" : ""}`}
              >
                {wizardData[f.key] ?? "—"}
              </span>
            </div>
          ))}
        </div>
        <div className="flex gap-2 pt-1">
          <Button
            size="sm"
            className="btn-legal-primary flex-1 text-xs"
            onClick={handleSubmit}
            data-ocid="chatbot.wizard.submit_button"
          >
            <CheckCircle className="w-3 h-3 mr-1" />
            {isTamil ? "வழக்கு சமர்ப்பி" : "Submit Case"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onCancel}
            className="text-xs border-border"
            data-ocid="chatbot.wizard.cancel_button"
          >
            {isTamil ? "ரத்துசெய்" : "Cancel"}
          </Button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-accent/30 bg-accent/5 p-4 space-y-3"
      data-ocid={`chatbot.wizard.${step}_card`}
    >
      {/* Step header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <p
            className={`text-xs font-semibold text-accent uppercase tracking-wider ${isTamil ? "font-tamil" : ""}`}
          >
            {isTamil
              ? `படி ${stepNum} / ${WIZARD_TOTAL}`
              : `Step ${stepNum} of ${WIZARD_TOTAL}`}
          </p>
          {/* Mini progress bar */}
          <div className="flex gap-0.5">
            {WIZARD_STEPS_ORDERED.map((s, i) => (
              <div
                key={s}
                className={`h-1 w-3 rounded-full transition-colors ${
                  i < stepNum
                    ? "bg-accent"
                    : i === stepNum - 1
                      ? "bg-accent"
                      : "bg-border"
                }`}
              />
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="p-0.5 text-muted-foreground hover:text-foreground"
          aria-label={isTamil ? "ரத்துசெய்" : "Cancel"}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <p
        className={`text-sm font-medium text-foreground ${isTamil ? "font-tamil" : ""}`}
      >
        {label}
      </p>

      {step === "caseType" ? (
        <select
          value={localValue}
          onChange={(e) => setLocalValue(e.target.value)}
          style={{ fontSize: "16px" }}
          className={`w-full text-sm bg-background border border-border rounded-lg px-3 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-ring min-h-[44px] touch-manipulation ${isTamil ? "font-tamil" : ""}`}
          data-ocid="chatbot.wizard.case_type_select"
        >
          {caseTypes.map((ct) => (
            <option key={ct} value={ct}>
              {ct}
            </option>
          ))}
        </select>
      ) : step === "mode" ? (
        <div className="flex gap-3">
          {(["Online", "Offline"] as const).map((m) => (
            <label
              key={m}
              className={`flex items-center gap-2 text-sm cursor-pointer px-3 py-2 rounded-lg border transition-colors ${
                localValue === m
                  ? "border-accent bg-accent/10 text-accent"
                  : "border-border bg-background text-foreground hover:border-accent/40"
              }`}
            >
              <input
                type="radio"
                name="filing-mode"
                value={m}
                checked={localValue === m}
                onChange={() => setLocalValue(m)}
                className="sr-only"
                data-ocid={`chatbot.wizard.mode_${m.toLowerCase()}_radio`}
              />
              <span
                className={`w-3.5 h-3.5 rounded-full border-2 flex-shrink-0 ${localValue === m ? "border-accent bg-accent" : "border-border"}`}
              />
              <span className={isTamil ? "font-tamil" : ""}>
                {isTamil ? (m === "Online" ? "ஆன்லைன்" : "நேரில்") : m}
              </span>
            </label>
          ))}
        </div>
      ) : step === "description" ? (
        <textarea
          value={localValue}
          onChange={(e) => setLocalValue(e.target.value)}
          rows={3}
          style={{ fontSize: "16px" }}
          className={`w-full text-sm bg-background border border-border rounded-lg px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none touch-manipulation ${isTamil ? "font-tamil" : ""}`}
          placeholder={placeholder}
          data-ocid="chatbot.wizard.description_textarea"
        />
      ) : (
        <input
          type={step === "email" ? "email" : step === "phone" ? "tel" : "text"}
          value={localValue}
          onChange={(e) => setLocalValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSubmit();
          }}
          style={{ fontSize: "16px" }}
          className={`w-full text-sm bg-background border border-border rounded-lg px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring min-h-[44px] touch-manipulation ${isTamil ? "font-tamil" : ""}`}
          placeholder={placeholder}
          data-ocid={`chatbot.wizard.${step}_input`}
        />
      )}

      <Button
        size="sm"
        className="btn-legal-primary w-full text-xs"
        onClick={handleSubmit}
        disabled={step !== "caseType" && step !== "mode" && !localValue.trim()}
        data-ocid="chatbot.wizard.next_button"
      >
        {isTamil ? "அடுத்து" : "Next"}
        <ChevronRight className="w-3 h-3 ml-1" />
      </Button>
    </motion.div>
  );
}

// ─── EscalationForm ───────────────────────────────────────────────────────────

interface EscalationFormProps {
  isTamil: boolean;
  onCancel: () => void;
  onSuccess: (msg: string) => void;
  chatMessages: ChatbotMessage[];
  wizardData: Partial<Record<string, string>>;
  sessionId: string;
}

function EscalationForm({
  isTamil,
  onCancel,
  onSuccess,
  chatMessages,
  wizardData,
  sessionId,
}: EscalationFormProps) {
  const [name, setName] = useState(wizardData.name ?? "");
  const [email, setEmail] = useState(wizardData.email ?? "");
  const [phone, setPhone] = useState(wizardData.phone ?? "");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setIsSubmitting(true);
    try {
      const req: EscalateChatbotCaseRequest = {
        sessionId,
        userName: name,
        userEmail: email,
        userPhone: phone,
        issueDescription:
          wizardData.description ?? wizardData.caseTitle ?? "No description",
        location: wizardData.address ?? "",
        caseCategory: wizardData.caseType ?? "Other",
        chatHistory: chatMessages,
      };
      await apiEscalateChatbotCase(req);
      onSuccess(
        isTamil
          ? "உங்கள் வழக்கு மேல் உதவிக்காக நிர்வாகிக்கு அனுப்பப்பட்டது. ஒரு நிர்வாகி உங்கள் வழக்கை மதிப்பாய்வு செய்து விரைவில் தொடர்பு கொள்வார்."
          : "Your case has been forwarded to an admin for further assistance. An admin will review your case and contact you soon.",
      );
    } catch {
      toast.error(
        isTamil
          ? "அனுப்புவதில் தோல்வி. மீண்டும் முயற்சிக்கவும்."
          : "Failed to escalate. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 space-y-3"
      data-ocid="chatbot.escalation.form"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-destructive flex-shrink-0" />
          <p
            className={`text-xs font-semibold text-destructive uppercase tracking-wider ${isTamil ? "font-tamil" : ""}`}
          >
            {isTamil ? "நிர்வாகிக்கு அனுப்பவும்" : "Escalate to Admin"}
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="p-0.5 text-muted-foreground hover:text-foreground"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      <p
        className={`text-xs text-muted-foreground ${isTamil ? "font-tamil" : ""}`}
      >
        {isTamil
          ? "உங்கள் விவரங்களை வழங்கவும். ஒரு நிர்வாகி விரைவில் தொடர்பு கொள்வார்."
          : "Provide your details and an admin will contact you shortly."}
      </p>
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={isTamil ? "முழு பெயர் *" : "Full Name *"}
        required
        style={{ fontSize: "16px" }}
        className={`w-full text-xs bg-background border border-border rounded-lg px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring min-h-[44px] touch-manipulation ${isTamil ? "font-tamil" : ""}`}
        data-ocid="chatbot.escalate.name_input"
      />
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder={isTamil ? "மின்னஞ்சல் *" : "Email Address *"}
        required
        style={{ fontSize: "16px" }}
        className="w-full text-xs bg-background border border-border rounded-lg px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring min-h-[44px] touch-manipulation"
        data-ocid="chatbot.escalate.email_input"
      />
      <input
        type="tel"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder={isTamil ? "தொலைபேசி எண்" : "Phone Number (optional)"}
        style={{ fontSize: "16px" }}
        className="w-full text-xs bg-background border border-border rounded-lg px-3 py-2.5 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring min-h-[44px] touch-manipulation"
        data-ocid="chatbot.escalate.phone_input"
      />
      <div className="flex gap-2">
        <Button
          type="submit"
          size="sm"
          disabled={isSubmitting || !name.trim() || !email.trim()}
          className="btn-legal-primary flex-1 text-xs min-h-[44px] touch-manipulation"
          data-ocid="chatbot.escalate.submit_button"
        >
          {isSubmitting
            ? isTamil
              ? "அனுப்புகிறேன்…"
              : "Sending…"
            : isTamil
              ? "நிர்வாகிக்கு அனுப்பு"
              : "Send to Admin"}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onCancel}
          className="text-xs border-border min-h-[44px] touch-manipulation"
          data-ocid="chatbot.escalate.cancel_button"
        >
          {isTamil ? "ரத்துசெய்" : "Cancel"}
        </Button>
      </div>
    </motion.form>
  );
}

// ─── MessageBubble ────────────────────────────────────────────────────────────

interface MessageBubbleProps {
  msg: ChatbotMessage;
  isTamil: boolean;
  speakerEnabled: boolean;
  speakingMsgId: string | null;
  isSpeaking: boolean;
  onSpeak: (id: string, text: string) => void;
  onStopSpeak: () => void;
  onFileCase: () => void;
  onEscalate: () => void;
  onSendMessage: (text: string) => void;
  showEscalationActions: boolean;
  onNavigateFileCaseWithCategory: (category?: string) => void;
  onNavigateLawyers: (category?: string) => void;
  onNavigateCaseInfo: (category?: string) => void;
}

function MessageBubble({
  msg,
  isTamil,
  speakerEnabled,
  speakingMsgId,
  isSpeaking,
  onSpeak,
  onStopSpeak,
  onFileCase,
  onEscalate,
  onSendMessage,
  showEscalationActions,
  onNavigateFileCaseWithCategory,
  onNavigateLawyers,
  onNavigateCaseInfo,
}: MessageBubbleProps) {
  const isThisSpeaking = speakingMsgId === msg.id && isSpeaking;
  const isEscalationOffer = msg.messageType === "escalation_offer";

  function renderActionButton(action: ChatbotActionButton, idx: number) {
    const type = action.actionType;
    if (type === "fileCaseButton") {
      return (
        <Button
          key={idx}
          size="sm"
          onClick={() => onNavigateFileCaseWithCategory(msg.detectedCategory)}
          className="btn-legal-primary text-xs h-8 gap-1.5 px-3"
          data-ocid="chatbot.action.file_case_button"
        >
          <FileText className="w-3 h-3" />
          {action.buttonLabel}
        </Button>
      );
    }
    if (type === "viewLawyersButton") {
      return (
        <Button
          key={idx}
          size="sm"
          variant="outline"
          onClick={() => onNavigateLawyers(msg.detectedCategory)}
          className="text-xs border-accent/40 text-accent hover:bg-accent/10 h-8 gap-1.5 px-3"
          data-ocid="chatbot.action.view_lawyers_button"
        >
          <Users className="w-3 h-3" />
          {action.buttonLabel}
        </Button>
      );
    }
    if (type === "contactHelplineButton") {
      // Extract number from buttonLabel if present (e.g. "Call Cyber Crime Helpline: 1930")
      const numMatch = action.buttonLabel.match(/(\d{3,})/);
      const phoneNum = numMatch ? numMatch[1] : "";
      return (
        <a
          key={idx}
          href={phoneNum ? `tel:${phoneNum}` : undefined}
          className="inline-flex items-center gap-1.5 text-xs px-3 h-8 rounded-lg border border-green-500/40 text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-950/20 hover:bg-green-100 dark:hover:bg-green-900/30 transition-smooth font-medium"
          data-ocid="chatbot.action.helpline_button"
        >
          <Phone className="w-3 h-3" />
          {action.buttonLabel}
          {phoneNum && <ExternalLink className="w-2.5 h-2.5 opacity-60" />}
        </a>
      );
    }
    if (type === "caseInfoButton") {
      return (
        <Button
          key={idx}
          size="sm"
          variant="outline"
          onClick={() => onNavigateCaseInfo(msg.detectedCategory)}
          className="text-xs border-primary/30 text-primary hover:bg-primary/10 h-8 gap-1.5 px-3"
          data-ocid="chatbot.action.case_info_button"
        >
          <BookOpen className="w-3 h-3" />
          {action.buttonLabel}
        </Button>
      );
    }
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
      data-ocid={`chatbot.message.${msg.role}`}
    >
      {msg.role === "assistant" && (
        <div className="w-7 h-7 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0 mt-1">
          <Bot className="w-4 h-4 text-accent" />
        </div>
      )}
      <div className="flex flex-col gap-1.5 max-w-[85%] sm:max-w-[80%]">
        <div
          className={`${msg.role === "user" ? "chatbot-message-user" : "chatbot-message-bot"} ${isTamil ? "font-tamil" : ""}`}
        >
          {msg.isVoice && (
            <div className="flex items-center gap-1 mb-1 opacity-60">
              <Mic className="w-3 h-3" />
              <span className="text-xs">{isTamil ? "குரல்" : "voice"}</span>
            </div>
          )}
          {msg.role === "assistant" ? (
            msg.legalResponse ? (
              renderLegalResponseContent(msg.legalResponse, isTamil)
            ) : (
              renderMessageContent(msg.content)
            )
          ) : (
            <p className="text-sm leading-relaxed break-words overflow-wrap-anywhere">
              {msg.content}
            </p>
          )}
        </div>

        {/* Per-message disclaimer — only shown for non-legalResponse messages */}
        {msg.role === "assistant" && !msg.legalResponse && msg.disclaimer && (
          <div className="flex items-start gap-1.5 px-1">
            <AlertCircle className="w-3 h-3 text-muted-foreground flex-shrink-0 mt-0.5" />
            <p
              className={`text-xs text-muted-foreground leading-relaxed ${isTamil ? "font-tamil" : ""}`}
            >
              {isTamil
                ? "இது பொதுவான சட்ட தகவல் மட்டுமே, தொழில்முறை சட்ட ஆலோசனை அல்ல."
                : "This is general legal information, not professional legal advice."}
            </p>
          </div>
        )}

        {/* Follow-up question chips */}
        {msg.role === "assistant" &&
          msg.followUpQuestions &&
          msg.followUpQuestions.length > 0 && (
            <div className="flex flex-wrap gap-1.5 px-1 pt-1">
              {msg.followUpQuestions.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => onSendMessage(q)}
                  className={`text-xs px-2.5 py-1 rounded-full border border-accent/30 bg-accent/5 text-accent hover:bg-accent/15 transition-smooth ${isTamil ? "font-tamil" : ""}`}
                  data-ocid="chatbot.followup.chip"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

        {/* Quick Action Buttons from backend suggestedActions */}
        {msg.role === "assistant" &&
          msg.suggestedActions &&
          msg.suggestedActions.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-wrap gap-2 px-1 pt-1"
              data-ocid="chatbot.suggested_actions"
            >
              {msg.suggestedActions.map((action, idx) =>
                renderActionButton(action, idx),
              )}
            </motion.div>
          )}

        {/* Escalation action buttons */}
        {msg.role === "assistant" &&
          isEscalationOffer &&
          showEscalationActions && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-wrap gap-2 pt-1"
              data-ocid="chatbot.escalation.actions"
            >
              <Button
                size="sm"
                variant="outline"
                onClick={onFileCase}
                className="text-xs border-accent/40 text-accent hover:bg-accent/10"
                data-ocid="chatbot.escalation.file_case_button"
              >
                <MessageSquarePlus className="w-3 h-3 mr-1" />
                {isTamil ? "வழக்கு தாக்கல் (வழிகாட்டப்பட்டது)" : "File a Case (Guided)"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={onEscalate}
                className="text-xs border-destructive/40 text-destructive hover:bg-destructive/5"
                data-ocid="chatbot.escalation.escalate_admin_button"
              >
                <ShieldAlert className="w-3 h-3 mr-1" />
                {isTamil ? "நிர்வாகிக்கு அனுப்பவும்" : "Escalate to Admin"}
              </Button>
            </motion.div>
          )}

        {/* Speaker */}
        {msg.role === "assistant" && speakerEnabled && (
          <div className="flex items-center gap-1.5 pl-1">
            <SpeakerButton
              isSpeaking={isThisSpeaking}
              text={msg.content}
              onClick={() =>
                isThisSpeaking ? onStopSpeak() : onSpeak(msg.id, msg.content)
              }
              size="sm"
            />
            <AnimatePresence>
              {isThisSpeaking && (
                <motion.span
                  initial={{ opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -4 }}
                  className="text-xs text-accent animate-pulse"
                >
                  {isTamil ? "பேசுகிறது…" : "Speaking…"}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </motion.div>
  );
}

// ─── ThinkingIndicator ────────────────────────────────────────────────────────

function ThinkingIndicator({ isTamil }: { isTamil: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex gap-3 justify-start"
      data-ocid="chatbot.loading_state"
    >
      <div className="w-7 h-7 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0 mt-1">
        <Bot className="w-4 h-4 text-accent" />
      </div>
      <div className="chatbot-message-bot flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce [animation-delay:0ms]" />
        <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce [animation-delay:150ms]" />
        <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce [animation-delay:300ms]" />
        <span
          className={`text-xs text-muted-foreground ml-1 ${isTamil ? "font-tamil" : ""}`}
        >
          {isTamil ? "யோசிக்கிறது…" : "Thinking…"}
        </span>
      </div>
    </motion.div>
  );
}

// ─── ErrorMessageBubble ───────────────────────────────────────────────────────

function ErrorBubble({
  isTamil,
  onEscalate,
}: { isTamil: boolean; onEscalate: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex gap-3 justify-start"
      data-ocid="chatbot.error_state"
    >
      <div className="w-7 h-7 rounded-full bg-destructive/20 flex items-center justify-center flex-shrink-0 mt-1">
        <AlertTriangle className="w-4 h-4 text-destructive" />
      </div>
      <div className="flex flex-col gap-2 max-w-[80%]">
        <div className="chatbot-message-bot border-destructive/20">
          <p
            className={`text-sm leading-relaxed text-destructive ${isTamil ? "font-tamil" : ""}`}
          >
            {isTamil
              ? "மன்னிக்கவும், தற்போது பதில் அனுப்ப முடியவில்லை. மேல் உதவிக்கு நிர்வாகியை தொடர்பு கொள்ளலாம்."
              : "Sorry, I couldn't get a response right now. You can escalate to an admin for further help."}
          </p>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={onEscalate}
          className="text-xs border-destructive/40 text-destructive hover:bg-destructive/5 self-start"
          data-ocid="chatbot.error.escalate_button"
        >
          <ShieldAlert className="w-3 h-3 mr-1" />
          {isTamil ? "நிர்வாகிக்கு அனுப்பவும்" : "Contact Admin"}
        </Button>
      </div>
    </motion.div>
  );
}

// ─── Main ChatbotPage ─────────────────────────────────────────────────────────

export default function ChatbotPage() {
  const { t, language, isTamil, setLanguage } = useI18n();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [detectedLang, setDetectedLang] = useState<"en" | "ta">(
    language === "ta" ? "ta" : "en",
  );
  const voiceLang: VoiceLanguage = detectedLang === "ta" ? "ta" : "en";

  const [messages, setMessages] = useState<ChatbotMessage[]>([
    {
      id: "greet-1",
      role: "assistant",
      content: t("chatbot.greeting"),
      createdAt: Date.now(),
      messageType: "general",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [chatMode, setChatMode] = useState<ChatMode>("text");
  const [speakerEnabled, setSpeakerEnabled] = useState(true);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [showDisclaimer, setShowDisclaimer] = useState(true);

  // Case info suggestion state (uses local legal engine)
  const [suggestedCaseInfo, setSuggestedCaseInfo] = useState<{
    category: string;
    definition: string;
  } | null>(null);
  const [showSuggestion, setShowSuggestion] = useState(false);

  // Session history for anti-repetition in legal engine
  const sessionHistoryRef = useRef<{ query: string; category: string }[]>([]);
  // Track recent response titles to prevent identical back-to-back answers
  const recentResponseTitlesRef = useRef<string[]>([]);

  // Wizard state
  const [wizardStep, setWizardStep] = useState<WizardStep | null>(null);
  const [wizardData, setWizardData] = useState<Partial<Record<string, string>>>(
    {},
  );
  const sessionId = useRef(`session-${Date.now()}`);

  // Escalation state
  const [showEscalationForm, setShowEscalationForm] = useState(false);
  const [lastEscalationMsgId, setLastEscalationMsgId] = useState<string | null>(
    null,
  );

  // Auto-escalation after N unresolved exchanges
  const userMessageCount = useRef(0);
  const [autoEscalateShown, setAutoEscalateShown] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);

  const {
    startListening,
    stopListening,
    stopSpeaking,
    transcript,
    voiceState,
    error: voiceError,
    speak,
    isListening,
    isSpeaking,
    isProcessing,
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

  useEffect(() => {
    if (voiceError) {
      toast.error(voiceError);
      clearError();
    }
  }, [voiceError, clearError]);

  useEffect(() => {
    if (transcript) setInput(transcript);
  }, [transcript]);

  const transcriptRef = useRef(transcript);
  const clearTranscriptRef = useRef(clearTranscript);
  const sendMessageRef = useRef<
    (text: string, fromVoice?: boolean) => Promise<void>
  >(async () => {});

  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);
  useEffect(() => {
    clearTranscriptRef.current = clearTranscript;
  }, [clearTranscript]);

  useEffect(() => {
    if (voiceState === "processing") {
      const text = transcriptRef.current.trim();
      if (text) {
        clearTranscriptRef.current();
        setInput("");
        sendMessageRef.current(text, true);
      }
    }
  }, [voiceState]);

  useEffect(() => {
    if (chatMode === "text") {
      stopSpeaking();
      setSpeakingMsgId(null);
    }
  }, [chatMode, stopSpeaking]);

  useEffect(() => {
    if (chatMode === "text" && isListening) stopListening();
  }, [chatMode, isListening, stopListening]);

  useEffect(() => {
    if (!isSpeaking) setSpeakingMsgId(null);
  }, [isSpeaking]);

  const sendMessage = useCallback(
    async (text: string, fromVoice = false) => {
      if (!text.trim() || isLoading) return;

      const detected = detectLanguage(text);
      setDetectedLang(detected);
      if (detected !== language) setLanguage(detected);
      setHasError(false);

      // Case category suggestion using legal engine keyword matching
      const matchedCategory = detectCaseCategory(text);
      if (matchedCategory) {
        setSuggestedCaseInfo({
          category: matchedCategory,
          definition: `This query relates to ${matchedCategory}. See details below.`,
        });
        setShowSuggestion(true);
      }

      const userMsg: ChatbotMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        content: text.trim(),
        createdAt: Date.now(),
        isVoice: fromVoice,
      };
      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setIsLoading(true);
      scrollToBottom();

      userMessageCount.current += 1;

      try {
        // Use in-system legal engine — no API call
        const rawLegalResp = getLegalResponse(text) ?? getFallbackResponse();

        // Duplicate guard: if same categoryOfOffence appeared in last 5 responses, use fallback with note
        const isDuplicate = recentResponseTitlesRef.current
          .slice(-5)
          .includes(rawLegalResp.categoryOfOffence ?? "");
        const legalResp = isDuplicate
          ? {
              ...getFallbackResponse(),
              explanation:
                detected === "ta"
                  ? "இந்த தலைப்பை ஏற்கனவே விளக்கியுள்ளேன். குறிப்பிட்ட சட்டப் பிரிவு, சம்பவம் அல்லது கேள்வியைக் கூறினால் மேலும் உதவ முடியும்."
                  : "I've already covered this topic. Please ask about a specific section, incident, or legal question for more targeted guidance.",
            }
          : rawLegalResp;

        // Track for anti-repetition
        recentResponseTitlesRef.current = [
          ...recentResponseTitlesRef.current.slice(-4),
          legalResp.categoryOfOffence ?? "",
        ];

        // Track for anti-repetition
        sessionHistoryRef.current = [
          ...sessionHistoryRef.current,
          { query: text, category: legalResp.categoryOfOffence ?? "" },
        ];

        // Build formatted message from structured response
        const formattedLines: string[] = [
          `**${legalResp.categoryOfOffence ?? legalResp.category}**`,
          "",
          "**Explanation:**",
          legalResp.explanation,
        ];
        if (legalResp.relevantLaws.length > 0) {
          formattedLines.push("", "**Relevant Laws / Acts:**");
          formattedLines.push(...legalResp.relevantLaws.map((l) => `• ${l}`));
        }
        if ((legalResp.examples?.length ?? 0) > 0) {
          formattedLines.push("", "**Examples:**");
          formattedLines.push(
            ...(legalResp.examples ?? []).map((e) => `• ${e}`),
          );
        }
        const formattedContent = formattedLines.join("\n");

        // Build suggested action buttons
        const suggestedActions: ChatbotActionButton[] = (
          legalResp.suggestedActions ?? []
        ).map((a) => {
          if (a === "file_case")
            return {
              actionType: "fileCaseButton" as const,
              buttonLabel: detected === "ta" ? "வழக்கு தாக்கல்" : "File a Case",
            };
          if (a === "view_lawyers")
            return {
              actionType: "viewLawyersButton" as const,
              buttonLabel:
                detected === "ta" ? "வழக்கறிஞர்களை காண்க" : "View Lawyers",
            };
          return {
            actionType: "contactHelplineButton" as const,
            buttonLabel:
              detected === "ta" ? "உதவி எண்: 1930" : "Contact Helpline: 1930",
          };
        });

        const botMsgId = `bot-${Date.now()}`;
        const botMsg: ChatbotMessage = {
          id: botMsgId,
          role: "assistant",
          content: formattedContent,
          createdAt: Date.now(),
          messageType: "guidance",
          disclaimer: (legalResp.confidence ?? 0) >= 1,
          legalResponse: legalResp,
          suggestedActions,
          detectedCategory: legalResp.categoryOfOffence,
        };
        setMessages((prev) => [...prev, botMsg]);
        setWizardStep(null);
        scrollToBottom();

        if (speakerEnabled && chatMode === "voice") {
          setSpeakingMsgId(botMsgId);
          // Speak only the explanation for voice (no markdown)
          speak(legalResp.explanation, voiceLang);
        }

        // Auto-escalation after 5 messages
        if (userMessageCount.current >= 5 && !autoEscalateShown) {
          setAutoEscalateShown(true);
          const autoEscMsg: ChatbotMessage = {
            id: `bot-auto-esc-${Date.now()}`,
            role: "assistant",
            content:
              detected === "ta"
                ? "நீங்கள் பல கேள்விகள் கேட்டீர்கள். ஒரு நிர்வாகியிடம் நேரடியாக உதவி பெற விரும்புகிறீர்களா?"
                : "You've asked several questions. Would you like to speak directly with an admin for personalized help?",
            createdAt: Date.now() + 1,
            messageType: "escalation_offer",
          };
          setMessages((prev) => [...prev, autoEscMsg]);
          setLastEscalationMsgId(autoEscMsg.id);
        }
      } catch (error) {
        console.error("Legal assistant response failed", error);
        setHasError(true);
      } finally {
        setIsLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      isLoading,
      language,
      setLanguage,
      voiceLang,
      speakerEnabled,
      chatMode,
      speak,
      scrollToBottom,
      autoEscalateShown,
    ],
  );

  useEffect(() => {
    sendMessageRef.current = sendMessage;
  }, [sendMessage]);

  function handleSend() {
    sendMessage(input);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function handleMicClick() {
    if (isSpeaking) {
      stopSpeaking();
      setSpeakingMsgId(null);
    }
    if (isListening) {
      stopListening();
    } else {
      clearTranscript();
      startListening(voiceLang);
    }
  }

  function handleSpeak(id: string, text: string) {
    if (isListening) stopListening();
    setSpeakingMsgId(id);
    speak(text, voiceLang);
  }

  function handleStopSpeak() {
    stopSpeaking();
    setSpeakingMsgId(null);
  }

  function handleClearConversation() {
    stopSpeaking();
    stopListening();
    setSpeakingMsgId(null);
    setWizardStep(null);
    setWizardData({});
    setShowEscalationForm(false);
    setLastEscalationMsgId(null);
    setHasError(false);
    setShowDisclaimer(true);
    userMessageCount.current = 0;
    setAutoEscalateShown(false);
    sessionId.current = `session-${Date.now()}`;
    setMessages([
      {
        id: `greet-${Date.now()}`,
        role: "assistant",
        content: t("chatbot.greeting"),
        createdAt: Date.now(),
        messageType: "general",
      },
    ]);
  }

  function handleQuickPrompt(prompt: string) {
    sendMessage(prompt);
  }

  function handleWizardSubmit(value: string, _step: WizardStep) {
    const newData = { ...wizardData, [_step]: value };
    setWizardData(newData);
    sendMessage(value, false);
    if (_step !== "confirm") {
      setWizardStep(null);
    }
  }

  function handleWizardCancel() {
    setWizardStep(null);
    setWizardData({});
    setMessages((prev) => [
      ...prev,
      {
        id: `bot-cancel-${Date.now()}`,
        role: "assistant",
        content: isTamil
          ? "வழக்கு தாக்கல் ரத்துசெய்யப்பட்டது. வேறு ஏதாவது உதவ வேண்டுமா?"
          : "Case filing cancelled. Is there anything else I can help you with?",
        createdAt: Date.now(),
        messageType: "general",
      },
    ]);
  }

  function handleViewCaseInfoDetails(_category: string) {
    setShowSuggestion(false);
    navigate({ to: "/user/case-info" });
  }

  function handleNavigateFileCaseWithCategory(category?: string) {
    navigate({
      to: "/user/file-case",
      state: category ? { caseType: category } : undefined,
    } as Parameters<typeof navigate>[0]);
  }

  function handleNavigateLawyers(_category?: string) {
    // Navigate to the lawyers directory; category filtering is done visually on that page
    navigate({ to: "/user/lawyers" });
  }

  function handleNavigateCaseInfo(_category?: string) {
    navigate({ to: "/user/case-info" });
  }

  function handleDismissSuggestion() {
    setShowSuggestion(false);
    setSuggestedCaseInfo(null);
  }

  function handleStartFileCaseWizard() {
    setShowEscalationForm(false);
    // Trigger wizard via the chatbot API with keyword
    sendMessage(
      isTamil ? "வழக்கு தாக்கல் செய்ய விரும்புகிறேன்" : "I want to file a case",
    );
  }

  function handleStartEscalation() {
    setShowEscalationForm(true);
  }

  function handleEscalationSuccess(msg: string) {
    setShowEscalationForm(false);
    setMessages((prev) => [
      ...prev,
      {
        id: `bot-esc-success-${Date.now()}`,
        role: "assistant",
        content: msg,
        createdAt: Date.now(),
        messageType: "escalation_success",
      },
    ]);
    scrollToBottom();
  }

  const showQuickPrompts = messages.length <= 1;

  return (
    <div
      className="flex flex-col h-[100dvh] max-h-[100dvh] overflow-hidden"
      data-ocid="chatbot.page"
    >
      {/* ── Header ── */}
      <div className="flex-shrink-0 sticky top-0 z-10 px-3 sm:px-4 py-2 sm:py-3 border-b border-border bg-card flex items-center justify-between gap-2 min-h-[56px] sm:min-h-[64px]">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
            <Bot className="w-4 h-4 sm:w-5 sm:h-5 text-accent" />
          </div>
          <div className="min-w-0">
            <p
              className={`font-semibold text-sm leading-none truncate ${isTamil ? "font-tamil" : ""}`}
            >
              {isTamil ? "சட்ட உதவியாளர்" : "Legal Assistant"}
            </p>
            <p
              className={`text-xs text-muted-foreground mt-0.5 truncate ${isTamil ? "font-tamil" : ""}`}
            >
              {t("chatbot.subtitle")}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
          <AnimatePresence>
            {voiceState !== "idle" && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
              >
                <VoiceIndicator state={voiceState} showLabel={false} />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Escalate to Admin button */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleStartEscalation}
            className="h-8 min-h-[44px] sm:min-h-0 sm:h-7 text-xs border-destructive/40 text-destructive hover:bg-destructive/5 hover:border-destructive gap-1.5 px-2 sm:px-3"
            data-ocid="chatbot.header.escalate_button"
          >
            <ShieldAlert className="w-3 h-3 flex-shrink-0" />
            <span className="hidden sm:inline">
              {isTamil ? "நிர்வாகி" : "Escalate"}
            </span>
          </Button>

          {/* Language toggle */}
          <button
            type="button"
            onClick={() => {
              const next = isTamil ? "en" : "ta";
              setLanguage(next);
              setDetectedLang(next);
            }}
            className="text-xs font-semibold px-2.5 sm:px-3 py-1.5 rounded-full bg-secondary text-secondary-foreground hover:bg-accent/10 hover:text-accent border border-border transition-smooth min-h-[32px] touch-manipulation"
            data-ocid="chatbot.lang_toggle"
            aria-label="Toggle language"
          >
            {isTamil ? "EN" : "தமிழ்"}
          </button>

          {/* Text / Voice toggle */}
          {browserSupported && (
            <fieldset
              className="flex items-center bg-muted rounded-full p-0.5 gap-0.5 border-0 m-0"
              aria-label="Chat mode"
            >
              <button
                type="button"
                onClick={() => setChatMode("text")}
                className={`flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-full text-xs font-medium transition-smooth min-h-[28px] touch-manipulation ${
                  chatMode === "text"
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                aria-pressed={chatMode === "text"}
                data-ocid="chatbot.text_mode_toggle"
              >
                <Keyboard className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">
                  {isTamil ? "உரை" : "Text"}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setChatMode("voice")}
                className={`flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-full text-xs font-medium transition-smooth min-h-[28px] touch-manipulation ${
                  chatMode === "voice"
                    ? "bg-accent text-accent-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                aria-pressed={chatMode === "voice"}
                data-ocid="chatbot.voice_mode_toggle"
              >
                <Mic className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">
                  {isTamil ? "குரல்" : "Voice"}
                </span>
              </button>
            </fieldset>
          )}

          {/* Speaker toggle */}
          {browserSupported && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSpeakerEnabled((v) => !v)}
              className="h-8 w-8 p-0 touch-manipulation"
              aria-label={
                speakerEnabled ? t("voice.speakerOff") : t("voice.speakerOn")
              }
              data-ocid="chatbot.speaker.toggle"
            >
              {speakerEnabled ? (
                <Volume2 className="w-4 h-4 text-accent" />
              ) : (
                <VolumeX className="w-4 h-4 text-muted-foreground" />
              )}
            </Button>
          )}

          {/* New Conversation */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearConversation}
            className="h-8 w-8 p-0 touch-manipulation"
            aria-label={isTamil ? "புதிய உரையாடல்" : "New Conversation"}
            data-ocid="chatbot.clear_button"
          >
            <RefreshCcw className="w-3.5 h-3.5 text-muted-foreground" />
          </Button>
        </div>
      </div>

      {/* ── Messages ── */}
      <ScrollArea
        className="flex-1 min-h-0"
        style={{ WebkitOverflowScrolling: "touch" } as React.CSSProperties}
      >
        <div className="space-y-3 sm:space-y-4 px-3 sm:px-4 py-3 sm:py-4 max-w-2xl mx-auto pb-2">
          {/* Guest login banner — shown for unauthenticated users */}
          {!isAuthenticated && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-start gap-3 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3"
              data-ocid="chatbot.guest_banner"
              role="note"
            >
              <Lock className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p
                  className={`text-xs text-primary font-medium leading-relaxed ${isTamil ? "font-tamil" : ""}`}
                >
                  {isTamil
                    ? "உங்கள் அரட்டை வரலாற்றை சேமிக்க உள்நுழையவும்."
                    : "Sign in to save your chat history and get personalized legal guidance."}
                </p>
              </div>
              <Link
                to="/login"
                className="flex-shrink-0 text-xs font-semibold text-primary hover:underline min-h-[32px] flex items-center px-2"
                data-ocid="chatbot.guest_banner.login_link"
              >
                {isTamil ? "உள்நுழை" : "Sign In"}
              </Link>
            </motion.div>
          )}

          {/* Dismissable disclaimer banner */}
          <AnimatePresence>
            {showDisclaimer && (
              <DisclaimerBanner
                isTamil={isTamil}
                onDismiss={() => setShowDisclaimer(false)}
              />
            )}
          </AnimatePresence>

          {/* Quick prompts — shown before first user message */}
          <AnimatePresence>
            {showQuickPrompts && (
              <QuickPromptsPanel
                isTamil={isTamil}
                onSelect={handleQuickPrompt}
              />
            )}
          </AnimatePresence>

          {/* Message list */}
          {messages.map((msg, idx) => (
            <MessageBubble
              key={msg.id}
              msg={msg}
              isTamil={isTamil}
              speakerEnabled={speakerEnabled && browserSupported}
              speakingMsgId={speakingMsgId}
              isSpeaking={isSpeaking}
              onSpeak={handleSpeak}
              onStopSpeak={handleStopSpeak}
              onFileCase={handleStartFileCaseWizard}
              onEscalate={handleStartEscalation}
              onSendMessage={handleQuickPrompt}
              showEscalationActions={
                msg.id === lastEscalationMsgId &&
                !showEscalationForm &&
                idx === messages.length - 1
              }
              onNavigateFileCaseWithCategory={
                handleNavigateFileCaseWithCategory
              }
              onNavigateLawyers={handleNavigateLawyers}
              onNavigateCaseInfo={handleNavigateCaseInfo}
            />
          ))}

          {/* Thinking indicator */}
          {isLoading && <ThinkingIndicator isTamil={isTamil} />}

          {/* Error bubble */}
          <AnimatePresence>
            {hasError && !isLoading && (
              <ErrorBubble
                isTamil={isTamil}
                onEscalate={handleStartEscalation}
              />
            )}
          </AnimatePresence>

          {/* Wizard card */}
          <AnimatePresence>
            {wizardStep && wizardStep !== "complete" && !showEscalationForm && (
              <motion.div
                key={`wizard-${wizardStep}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="max-w-2xl mx-auto"
              >
                <WizardCard
                  step={wizardStep}
                  isTamil={isTamil}
                  onSubmit={handleWizardSubmit}
                  onCancel={handleWizardCancel}
                  wizardData={wizardData}
                  isVoiceMode={chatMode === "voice"}
                  voiceTranscript={transcript}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Escalation form */}
          <AnimatePresence>
            {showEscalationForm && (
              <motion.div
                key="escalation-form"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="max-w-2xl mx-auto"
              >
                <EscalationForm
                  isTamil={isTamil}
                  onCancel={() => setShowEscalationForm(false)}
                  onSuccess={handleEscalationSuccess}
                  chatMessages={messages}
                  wizardData={wizardData}
                  sessionId={sessionId.current}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      {/* ── Case Info Suggestion Banner ── */}
      <AnimatePresence>
        {showSuggestion &&
          suggestedCaseInfo &&
          !wizardStep &&
          !showEscalationForm && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4, scale: 0.98 }}
              transition={{ duration: 0.22 }}
              className="flex-shrink-0 mx-3 sm:mx-4 mb-2"
              data-ocid="chatbot.case_info_suggestion.section"
            >
              <div className="max-w-2xl mx-auto">
                <CaseInfoSuggestionCard
                  caseInfo={suggestedCaseInfo}
                  isTamil={isTamil}
                  onViewDetails={handleViewCaseInfoDetails}
                  onDismiss={handleDismissSuggestion}
                />
              </div>
            </motion.div>
          )}
      </AnimatePresence>

      {/* ── Voice Mode Panel ── */}
      <AnimatePresence>
        {chatMode === "voice" && browserSupported && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="flex-shrink-0 mx-2 sm:mx-4 mb-2 sm:mb-3"
            data-ocid="chatbot.voice_panel"
          >
            <div className="bg-gradient-to-b from-muted/60 to-muted/30 border border-border rounded-2xl px-4 sm:px-6 py-3 sm:py-5 flex flex-col items-center gap-3 sm:gap-4">
              <div className="h-8 flex items-center justify-center">
                <AnimatePresence mode="wait">
                  {voiceState !== "idle" ? (
                    <motion.div
                      key={voiceState}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18 }}
                    >
                      <VoiceIndicator state={voiceState} showLabel />
                    </motion.div>
                  ) : (
                    <motion.p
                      key="idle-hint"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18 }}
                      className={`text-sm text-muted-foreground ${isTamil ? "font-tamil" : ""}`}
                    >
                      {t("voice.tapToSpeak")}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              <div className="flex flex-col items-center gap-3">
                <span data-ocid="chatbot.mic.button">
                  <VoiceButton
                    isListening={isListening}
                    isProcessing={isProcessing}
                    onClick={handleMicClick}
                    size="lg"
                    aria-label={
                      isListening
                        ? t("voice.stopListening")
                        : t("voice.startListening")
                    }
                  />
                </span>

                <AnimatePresence>
                  {input && isListening && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="max-w-xs text-center"
                    >
                      <p
                        className={`text-sm text-foreground/80 italic leading-relaxed ${isTamil ? "font-tamil" : ""}`}
                      >
                        "{input}"
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <p
                className={`text-xs text-muted-foreground/70 text-center ${isTamil ? "font-tamil" : ""}`}
              >
                {isListening
                  ? isTamil
                    ? "பேசுவதை நிறுத்த மீண்டும் தட்டவும்"
                    : "Tap again to stop recording"
                  : isSpeaking
                    ? isTamil
                      ? "AI பதில் சொல்கிறது…"
                      : "AI is responding…"
                    : isProcessing
                      ? isTamil
                        ? "உங்கள் கேள்வி செயலாக்கப்படுகிறது…"
                        : "Processing your question…"
                      : isTamil
                        ? "🎤 தமிழ் அல்லது ஆங்கிலத்தில் பேசுங்கள்"
                        : "🎤 Speak in English or Tamil"}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Input Area ── */}
      <div
        className="flex-shrink-0 sticky bottom-0 z-10 px-3 sm:px-4 pb-3 sm:pb-4 pt-2 border-t border-border bg-card"
        style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
      >
        <div className="max-w-2xl mx-auto flex items-end gap-2">
          {chatMode === "text" && browserSupported && (
            <span
              data-ocid="chatbot.inline_mic_button"
              className="flex-shrink-0"
            >
              <VoiceButton
                isListening={isListening}
                isProcessing={isProcessing}
                onClick={handleMicClick}
                size="md"
                aria-label={
                  isListening
                    ? t("voice.stopListening")
                    : t("voice.startListening")
                }
              />
            </span>
          )}

          <div className="flex-1 relative min-w-0">
            <textarea
              value={input}
              onChange={(e) => {
                if (e.target.value.length <= 500) setInput(e.target.value);
              }}
              onKeyDown={handleKeyDown}
              maxLength={500}
              placeholder={
                wizardStep
                  ? isTamil
                    ? "படி மேலே பூர்த்தி செய்யவும்"
                    : "Complete the step above"
                  : chatMode === "voice"
                    ? isTamil
                      ? "குரல் பதிவு இங்கே தோன்றும்…"
                      : "Voice transcript appears here…"
                    : isListening
                      ? isTamil
                        ? "கேட்கிறது… பேசுங்கள்"
                        : "Listening… speak now"
                      : t("chatbot.placeholder")
              }
              readOnly={chatMode === "voice" && isListening}
              rows={1}
              style={{ fontSize: "16px" }}
              className={`w-full resize-none min-h-[44px] max-h-32 bg-muted rounded-xl px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-smooth touch-manipulation ${isTamil ? "font-tamil" : ""} ${isListening ? "ring-2 ring-destructive/40" : ""}`}
              data-ocid="chatbot.message.input"
              aria-label={t("chatbot.placeholder")}
            />
            {input.length >= 450 && (
              <span
                className={`absolute bottom-2 right-2 text-[10px] pointer-events-none ${input.length >= 490 ? "text-destructive" : "text-muted-foreground"}`}
              >
                {500 - input.length}
              </span>
            )}
          </div>

          <Button
            onClick={handleSend}
            disabled={!input.trim() || isLoading || !!wizardStep}
            size="icon"
            className="btn-legal-primary flex-shrink-0 h-11 w-11 min-h-[44px] touch-manipulation"
            data-ocid="chatbot.send.button"
            aria-label={t("chatbot.send")}
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>

        <AnimatePresence>
          {chatMode === "text" && isListening && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-center justify-center gap-1.5 mt-1.5 max-w-2xl mx-auto"
            >
              <Badge variant="destructive" className="text-xs animate-pulse">
                <Mic className="w-2.5 h-2.5 mr-1" />
                {isTamil ? "கேட்கிறது…" : "Listening…"}
              </Badge>
              <p
                className={`text-xs text-muted-foreground ${isTamil ? "font-tamil" : ""}`}
              >
                {isTamil ? "உங்கள் கேள்வியை பேசுங்கள்" : "Speak your question"}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
