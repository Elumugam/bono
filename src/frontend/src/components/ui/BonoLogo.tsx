/**
 * BonoLogo — inline SVG logo for BONO Legal Platform.
 * The letter "O" contains a tiny Scales of Justice symbol embedded inside it.
 * Uses design-token colors (no raw palette classes).
 */

interface BonoLogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
  /** Override for dark surfaces (sidebar / hero overlays) — forces white wordmark */
  onDark?: boolean;
}

const SIZES = {
  sm: { h: 28, w: 90 },
  md: { h: 36, w: 114 },
  lg: { h: 48, w: 154 },
} as const;

export function BonoLogo({
  size = "md",
  className = "",
  onDark = false,
}: BonoLogoProps) {
  const { h, w } = SIZES[size];

  // Color definitions — uses OKLCH values matching design tokens
  const navy = "oklch(0.28 0.08 250)";
  const teal = "oklch(0.52 0.18 190)";
  const textFill = onDark ? "#ffffff" : navy;

  return (
    <svg
      width={w}
      height={h}
      viewBox="0 0 114 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="BONO Legal Platform"
      className={`select-none shrink-0 ${className}`}
    >
      {/* ── "B" glyph ── */}
      <text
        x="0"
        y="27"
        fontFamily="Figtree, 'DM Sans', sans-serif"
        fontWeight="800"
        fontSize="30"
        fill={textFill}
        letterSpacing="-0.5"
      >
        B
      </text>

      {/* ── "O" glyph — the special letter with scales inside ── */}
      {/* Outer O ring */}
      <circle
        cx="44"
        cy="17"
        r="14.5"
        fill="none"
        stroke={textFill}
        strokeWidth="4.2"
      />
      {/* Inner teal circle — gives the scales a background */}
      <circle cx="44" cy="17" r="9.5" fill={teal} opacity="0.13" />

      {/* ── Scales of Justice inside O ── */}
      {/* Central fulcrum stem */}
      <line
        x1="44"
        y1="11"
        x2="44"
        y2="23"
        stroke={teal}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      {/* Horizontal beam */}
      <line
        x1="38"
        y1="13.5"
        x2="50"
        y2="13.5"
        stroke={teal}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      {/* Left pan string */}
      <line
        x1="38"
        y1="13.5"
        x2="38"
        y2="18.5"
        stroke={teal}
        strokeWidth="1"
        strokeLinecap="round"
      />
      {/* Right pan string */}
      <line
        x1="50"
        y1="13.5"
        x2="50"
        y2="18.5"
        stroke={teal}
        strokeWidth="1"
        strokeLinecap="round"
      />
      {/* Left pan (arc / dish) */}
      <path
        d="M35.5 18.5 Q38 21 40.5 18.5"
        stroke={teal}
        strokeWidth="1.15"
        fill="none"
        strokeLinecap="round"
      />
      {/* Right pan (arc / dish) */}
      <path
        d="M47.5 18.5 Q50 21 52.5 18.5"
        stroke={teal}
        strokeWidth="1.15"
        fill="none"
        strokeLinecap="round"
      />
      {/* Base triangle */}
      <path
        d="M42 23 L44 23 L46 23"
        stroke={teal}
        strokeWidth="1.15"
        strokeLinecap="round"
      />

      {/* ── "N" glyph ── */}
      <text
        x="61"
        y="27"
        fontFamily="Figtree, 'DM Sans', sans-serif"
        fontWeight="800"
        fontSize="30"
        fill={textFill}
        letterSpacing="-0.5"
      >
        N
      </text>

      {/* ── Second "O" glyph (plain) ── */}
      <text
        x="84"
        y="27"
        fontFamily="Figtree, 'DM Sans', sans-serif"
        fontWeight="800"
        fontSize="30"
        fill={textFill}
        letterSpacing="-0.5"
      >
        O
      </text>

      {/* ── Teal underline accent ── */}
      <rect x="0" y="31" width="114" height="2.5" rx="1.25" fill={teal} />
    </svg>
  );
}
