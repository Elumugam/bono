import { useCallback, useEffect, useRef, useState } from "react";

export type VoiceState = "idle" | "listening" | "processing" | "speaking";
export type VoiceLanguage = "en" | "ta";

export interface UseVoiceReturn {
  startListening: (language?: VoiceLanguage) => void;
  stopListening: () => void;
  transcript: string;
  isListening: boolean;
  isSpeaking: boolean;
  isProcessing: boolean;
  voiceState: VoiceState;
  error: string | null;
  speak: (text: string, language?: VoiceLanguage) => void;
  stopSpeaking: () => void;
  browserSupported: boolean;
  clearError: () => void;
  clearTranscript: () => void;
}

// Web Speech API type declarations (not in all TS DOM libs)
interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionResultList {
  readonly length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionEvent extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent extends Event {
  readonly error: string;
  readonly message: string;
}

interface SpeechRecognitionInstance extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: ((this: SpeechRecognitionInstance, ev: Event) => void) | null;
  onend: ((this: SpeechRecognitionInstance, ev: Event) => void) | null;
  onresult:
    | ((this: SpeechRecognitionInstance, ev: SpeechRecognitionEvent) => void)
    | null;
  onerror:
    | ((
        this: SpeechRecognitionInstance,
        ev: SpeechRecognitionErrorEvent,
      ) => void)
    | null;
  start(): void;
  stop(): void;
  abort(): void;
}

interface SpeechRecognitionConstructor {
  new (): SpeechRecognitionInstance;
}

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

const LANG_MAP: Record<VoiceLanguage, string> = {
  en: "en-US",
  ta: "ta-IN",
};

function getSpeechVoice(language: VoiceLanguage): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  const langPrefix = language === "ta" ? "ta" : "en";
  return (
    voices.find((v) => v.lang.startsWith(langPrefix)) ??
    voices.find((v) => v.lang.startsWith("en")) ??
    voices[0] ??
    null
  );
}

function checkBrowserSupport(): boolean {
  return (
    typeof window !== "undefined" &&
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window) &&
    "speechSynthesis" in window
  );
}

export function useVoice(): UseVoiceReturn {
  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [browserSupported] = useState(() => checkBrowserSupport());

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const isListening = voiceState === "listening";
  const isProcessing = voiceState === "processing";
  const isSpeaking = voiceState === "speaking";

  // Preload voices on mount (Chrome loads async)
  useEffect(() => {
    if (!browserSupported) return;
    const synth = window.speechSynthesis;
    if (synth.getVoices().length === 0) {
      synth.addEventListener("voiceschanged", () => {}, { once: true });
    }
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
      synth.cancel();
    };
  }, [browserSupported]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setVoiceState((prev) => (prev === "listening" ? "idle" : prev));
  }, []);

  const startListening = useCallback(
    (language: VoiceLanguage = "en") => {
      if (!browserSupported) {
        setError("Voice input is not supported in this browser");
        return;
      }
      if (voiceState === "listening") {
        stopListening();
        return;
      }

      setError(null);
      setTranscript("");

      const SpeechRecognitionCtor =
        window.SpeechRecognition ?? window.webkitSpeechRecognition;

      if (!SpeechRecognitionCtor) {
        setError("Voice input is not supported in this browser");
        return;
      }

      const recognition = new SpeechRecognitionCtor();
      recognition.lang = LANG_MAP[language];
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setVoiceState("listening");
        setError(null);
      };

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        let interim = "";
        let final = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          if (result.isFinal) {
            final += result[0].transcript;
          } else {
            interim += result[0].transcript;
          }
        }
        if (final) {
          setTranscript(final.trim());
          setVoiceState("processing");
        } else {
          setTranscript(interim.trim());
        }
      };

      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        recognitionRef.current = null;
        setVoiceState("idle");
        switch (event.error) {
          case "not-allowed":
          case "service-not-allowed":
            setError("Microphone access required");
            break;
          case "no-speech":
            setError("No voice detected, please try again");
            break;
          case "network":
            setError("Network issue, please try again");
            break;
          case "audio-capture":
            setError("No microphone found. Please connect a microphone.");
            break;
          case "language-not-supported":
            setError("Language not supported on this device");
            break;
          default:
            setError("Voice recognition error, please try again");
        }
      };

      recognition.onend = () => {
        recognitionRef.current = null;
        setVoiceState((prev) => (prev === "listening" ? "idle" : prev));
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
      } catch {
        setError("Could not start voice recognition. Please try again.");
        setVoiceState("idle");
        recognitionRef.current = null;
      }
    },
    [browserSupported, voiceState, stopListening],
  );

  const stopSpeaking = useCallback(() => {
    window.speechSynthesis?.cancel();
    setVoiceState("idle");
  }, []);

  const speak = useCallback(
    (text: string, language: VoiceLanguage = "en") => {
      if (!browserSupported) {
        setError("Text-to-speech is not supported in this browser");
        return;
      }
      if (!text.trim()) return;

      const synth = window.speechSynthesis;
      if (synth.speaking) synth.cancel();
      if (recognitionRef.current) {
        recognitionRef.current.abort();
        recognitionRef.current = null;
      }

      setError(null);

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = LANG_MAP[language];
      utterance.rate = 0.95;
      utterance.pitch = 1;
      utterance.volume = 1;

      const assignVoice = () => {
        const voice = getSpeechVoice(language);
        if (voice) utterance.voice = voice;
      };

      if (synth.getVoices().length > 0) {
        assignVoice();
      } else {
        synth.addEventListener("voiceschanged", assignVoice, { once: true });
      }

      utterance.onstart = () => setVoiceState("speaking");
      utterance.onend = () => setVoiceState("idle");
      utterance.onerror = (e) => {
        setVoiceState("idle");
        if (e.error !== "interrupted") {
          setError("Voice output failed. Please try again.");
        }
      };

      synth.speak(utterance);
    },
    [browserSupported],
  );

  const clearError = useCallback(() => setError(null), []);
  const clearTranscript = useCallback(() => setTranscript(""), []);

  return {
    startListening,
    stopListening,
    transcript,
    isListening,
    isSpeaking,
    isProcessing,
    voiceState,
    error,
    speak,
    stopSpeaking,
    browserSupported,
    clearError,
    clearTranscript,
  };
}
