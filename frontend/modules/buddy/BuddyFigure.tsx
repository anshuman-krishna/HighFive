import { useId } from "react";

export type BuddyAct = "idle" | "wave" | "clap" | "jump" | "dance" | "sad" | "look" | "point";
export type BuddyFace = "open" | "happy" | "sad";

type Props = {
  act?: BuddyAct;
  face?: BuddyFace;
  size?: number;
  className?: string;
};

/**
 * hiffy: a pebble-shaped buddy with a visor face, a glowing antenna bead and
 * two mitten hands, so it can sign (and high five) along with you.
 */
export function BuddyFigure({ act = "idle", face = "open", size = 84, className = "" }: Props) {
  const uid = useId().replace(/:/g, "");
  const body = `hf-body-${uid}`;
  const visor = `hf-visor-${uid}`;
  const glow = `hf-glow-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className={`hf-bot ${className}`}
      data-act={act}
      data-face={face}
      aria-hidden
    >
      <defs>
        <linearGradient id={body} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#d9ceff" />
          <stop offset="0.55" stopColor="#9aa9ff" />
          <stop offset="1" stopColor="#5b7bff" />
        </linearGradient>
        <linearGradient id={visor} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a2f3d" />
          <stop offset="1" stopColor="#151821" />
        </linearGradient>
        <radialGradient id={glow}>
          <stop offset="0" stopColor="#ffd6bd" />
          <stop offset="1" stopColor="#ff9f6e" />
        </radialGradient>
      </defs>

      <ellipse className="hf-bot-shadow" cx="60" cy="113" rx="25" ry="3.6" fill="#1a1d26" opacity="0.14" />

      <g className="hf-bot-all">
        <g className="hf-bot-feet" fill="#4459d9">
          <ellipse cx="47" cy="104" rx="9" ry="5" />
          <ellipse cx="73" cy="104" rx="9" ry="5" />
        </g>

        <g className="hf-bot-arm hf-bot-arm-left">
          <path d="M30 70 Q22 73 19 79" stroke="#6f87ff" strokeWidth="6" strokeLinecap="round" fill="none" />
          <ellipse cx="17" cy="83" rx="7.5" ry="8.5" fill={`url(#${body})`} stroke="#5b7bff" strokeWidth="1.4" />
          <ellipse cx="22.5" cy="78.5" rx="2.6" ry="3.4" fill="#c9bfff" stroke="#5b7bff" strokeWidth="1.2" />
          <path d="M14 86.5v-4.5M17.5 88v-5" stroke="#5b7bff" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
        </g>
        <g className="hf-bot-arm hf-bot-arm-right">
          <path d="M90 70 Q98 73 101 79" stroke="#6f87ff" strokeWidth="6" strokeLinecap="round" fill="none" />
          <ellipse cx="103" cy="83" rx="7.5" ry="8.5" fill={`url(#${body})`} stroke="#5b7bff" strokeWidth="1.4" />
          <ellipse cx="97.5" cy="78.5" rx="2.6" ry="3.4" fill="#c9bfff" stroke="#5b7bff" strokeWidth="1.2" />
          <path d="M106 86.5v-4.5M102.5 88v-5" stroke="#5b7bff" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
        </g>

        <g className="hf-bot-body">
          <g className="hf-bot-antenna">
            <path d="M60 27 C60 21 61 17 63 13" stroke="#6f87ff" strokeWidth="3" strokeLinecap="round" fill="none" />
            <circle className="hf-bot-bead-glow" cx="63.5" cy="10.5" r="7" fill="#ffb38a" opacity="0.35" />
            <circle cx="63.5" cy="10.5" r="4.6" fill={`url(#${glow})`} />
          </g>

          <path
            d="M60 25 C85 25 97 43 97 66 C97 91 82 105 60 105 C38 105 23 91 23 66 C23 43 35 25 60 25 Z"
            fill={`url(#${body})`}
          />
          <path
            d="M40 34 C46 29 54 27.5 61 28"
            stroke="#fff"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.55"
            fill="none"
          />
          <ellipse cx="60" cy="90" rx="19" ry="10" fill="#7cd6b6" opacity="0.5" />
          <path d="M53 90.5h14M56 95h8" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />

          <rect x="34" y="43" width="52" height="32" rx="16" fill={`url(#${visor})`} />
          <rect x="37" y="45.5" width="18" height="4" rx="2" fill="#ffffff" opacity="0.08" />

          <g className="hf-bot-face">
            <g className="hf-bot-eyes hf-face-open">
              <rect x="47" y="53" width="7.5" height="11.5" rx="3.75" fill="#a6f4dc" />
              <rect x="65.5" y="53" width="7.5" height="11.5" rx="3.75" fill="#a6f4dc" />
              <circle cx="52" cy="56" r="1.4" fill="#fff" opacity="0.85" />
              <circle cx="70.5" cy="56" r="1.4" fill="#fff" opacity="0.85" />
            </g>
            <g className="hf-face-happy" stroke="#a6f4dc" strokeWidth="3" strokeLinecap="round" fill="none">
              <path d="M46.5 61 Q50.75 54.5 55 61" />
              <path d="M65 61 Q69.25 54.5 73.5 61" />
            </g>
            <g className="hf-face-sad" stroke="#a6f4dc" strokeWidth="3" strokeLinecap="round" fill="none">
              <path d="M46.5 57 Q50.75 61.5 55 58.5" />
              <path d="M65 58.5 Q69.25 61.5 73.5 57" />
            </g>
            <path className="hf-mouth-smile" d="M56 68.5 Q60 71.5 64 68.5" stroke="#a6f4dc" strokeWidth="2" strokeLinecap="round" fill="none" />
            <path className="hf-mouth-sad" d="M56.5 70.5 Q60 68 63.5 70.5" stroke="#a6f4dc" strokeWidth="2" strokeLinecap="round" fill="none" />
          </g>

          <circle cx="31.5" cy="74" r="4.2" fill="#ffb9a0" opacity="0.75" />
          <circle cx="88.5" cy="74" r="4.2" fill="#ffb9a0" opacity="0.75" />
        </g>
      </g>
    </svg>
  );
}
