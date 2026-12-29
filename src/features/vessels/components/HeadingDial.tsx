import { Box, Typography } from "@mui/material";
import { MONO_FONT } from "../../../shared/constants/typography";

interface HeadingDialProps {
  heading: number;
  color: string;
}

const CARDINAL_TICKS = [0, 90, 180, 270] as const;
const INTERCARDINAL_TICKS = [45, 135, 225, 315] as const;

export function HeadingDial({ heading, color }: HeadingDialProps) {
  return (
    <Box
      sx={{
        position: "relative",
        width: 52,
        height: 52,
        flexShrink: 0,
        borderRadius: "50%",
        border: "1px solid rgba(255,255,255,0.14)",
        bgcolor: "rgba(255,255,255,0.03)",
      }}
    >
      <svg viewBox="0 0 52 52" width="52" height="52" style={{ display: "block" }}>
        {CARDINAL_TICKS.map((deg) => (
          <line
            key={deg}
            x1="26"
            y1="3"
            x2="26"
            y2="7"
            stroke="rgba(255,255,255,0.35)"
            strokeWidth="1.5"
            transform={`rotate(${deg} 26 26)`}
          />
        ))}
        {INTERCARDINAL_TICKS.map((deg) => (
          <line
            key={deg}
            x1="26"
            y1="4"
            x2="26"
            y2="6"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth="1"
            transform={`rotate(${deg} 26 26)`}
          />
        ))}
        <g transform={`rotate(${heading} 26 26)`} style={{ transition: "transform 0.4s ease" }}>
          <path d="M26 9 L29.5 26 L26 23 L22.5 26 Z" fill={color} />
        </g>
        <circle cx="26" cy="26" r="2" fill="rgba(255,255,255,0.5)" />
      </svg>
      <Typography
        sx={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 7,
          textAlign: "center",
          fontFamily: MONO_FONT,
          fontSize: "0.55rem",
          lineHeight: 1,
          color: "rgba(255,255,255,0.65)",
        }}
      >
        {String(Math.round(heading)).padStart(3, "0")}°
      </Typography>
    </Box>
  );
}
