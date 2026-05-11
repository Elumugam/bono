import { useI18n } from "../../lib/i18n";

interface LanguageToggleProps {
  /** On dark backgrounds (navy header) use high-contrast border/text */
  onDark?: boolean;
}

export function LanguageToggle({ onDark = false }: LanguageToggleProps) {
  const { language, setLanguage } = useI18n();

  const isEn = language === "en";

  return (
    /* Outer container ensures ≥44px touch target while keeping the visual pill compact */
    <div
      className="flex items-center justify-center shrink-0"
      style={{ minHeight: "44px", minWidth: "44px" }}
    >
      <fieldset
        className="flex items-center overflow-hidden shrink-0 p-0 m-0 rounded-full"
        style={{
          height: "28px",
          maxWidth: "70px",
          border: onDark
            ? "1px solid rgba(255,255,255,0.30)"
            : "1px solid oklch(0.22 0.1 250 / 0.35)",
          background: onDark ? "rgba(255,255,255,0.06)" : "oklch(0.95 0.005 0)",
        }}
        aria-label="Language selector"
      >
        <legend className="sr-only">Language selector</legend>

        <button
          type="button"
          onClick={() => setLanguage("en")}
          data-ocid="header.language_toggle"
          aria-label="Switch to English"
          aria-pressed={isEn}
          className={[
            "flex items-center justify-center leading-none font-bold transition-colors-smooth",
            "h-full",
            isEn
              ? "bg-accent text-accent-foreground"
              : onDark
                ? "bg-transparent text-white/65 hover:text-white"
                : "bg-transparent text-muted-foreground hover:text-foreground",
          ].join(" ")}
          style={{
            fontSize: "10px",
            minWidth: "32px",
            letterSpacing: "0.04em",
          }}
        >
          EN
        </button>

        <div
          className="self-stretch shrink-0"
          style={{
            width: "1px",
            background: onDark
              ? "rgba(255,255,255,0.20)"
              : "oklch(0.22 0.1 250 / 0.2)",
          }}
          aria-hidden="true"
        />

        <button
          type="button"
          onClick={() => setLanguage("ta")}
          data-ocid="header.language_toggle_ta"
          aria-label="தமிழுக்கு மாற்று"
          aria-pressed={!isEn}
          className={[
            "flex items-center justify-center leading-none font-bold transition-colors-smooth text-tamil",
            "h-full",
            !isEn
              ? "bg-accent text-accent-foreground"
              : onDark
                ? "bg-transparent text-white/65 hover:text-white"
                : "bg-transparent text-muted-foreground hover:text-foreground",
          ].join(" ")}
          style={{
            fontSize: "10px",
            minWidth: "32px",
            letterSpacing: "0.04em",
          }}
        >
          TA
        </button>
      </fieldset>
    </div>
  );
}
