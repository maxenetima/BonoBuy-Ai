import React from "react";

type Tone = "neutral" | "success" | "warning" | "danger" | "accent";

const TONE_STYLES: Record<Tone, { bg: string; color: string; border: string }> = {
  neutral: { bg: "rgba(154,169,194,0.12)", color: "#9AA9C2", border: "rgba(154,169,194,0.28)" },
  success: { bg: "rgba(24,201,139,0.14)", color: "#18C98B", border: "rgba(24,201,139,0.35)" },
  warning: { bg: "rgba(245,185,66,0.14)", color: "#F5B942", border: "rgba(245,185,66,0.35)" },
  danger: { bg: "rgba(240,91,112,0.14)", color: "#F05B70", border: "rgba(240,91,112,0.35)" },
  accent: { bg: "rgba(128,101,255,0.16)", color: "#A996FF", border: "rgba(128,101,255,0.4)" },
};

export const StatusBadge: React.FC<{ label: string; tone?: Tone }> = ({
  label,
  tone = "neutral",
}) => {
  const s = TONE_STYLES[tone];
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "2px 8px",
        borderRadius: 999,
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: "0.02em",
        background: s.bg,
        color: s.color,
        border: `1px solid ${s.border}`,
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </span>
  );
};
