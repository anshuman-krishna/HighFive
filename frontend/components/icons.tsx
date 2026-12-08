// a small family of two-tone icons. every one sits on a 24px grid with a
// soft fill and a rounded 2px stroke, so they read as a set.

import type { SVGProps } from "react";

export type IconName =
  | "path"
  | "hand"
  | "chat"
  | "game"
  | "trophy"
  | "grid"
  | "abc"
  | "cards"
  | "sticker"
  | "target"
  | "bag"
  | "family"
  | "school"
  | "flame"
  | "coin"
  | "bolt"
  | "sound"
  | "mute"
  | "snow"
  | "star"
  | "pencil"
  | "chart"
  | "print"
  | "scissors"
  | "calendar"
  | "medal"
  | "spark"
  | "user"
  | "wave"
  | "check"
  | "lock"
  | "arrow"
  | "swords"
  | "heart";

type Props = SVGProps<SVGSVGElement> & { name: IconName; size?: number; fill?: string };

const S = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export function Icon({ name, size = 20, fill = "currentColor", ...rest }: Props) {
  const soft = { fill, opacity: 0.22 };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden {...rest}>
      {GLYPHS[name](soft)}
    </svg>
  );
}

type Soft = { fill: string; opacity: number };

const GLYPHS: Record<IconName, (soft: Soft) => JSX.Element> = {
  path: (f) => (
    <>
      <path d="M6 21c0-5 12-4 12-9S8 8 8 4" {...S} />
      <circle cx="8" cy="4" r="2.4" {...f} />
      <path d="M15 2.5v6" {...S} />
      <path d="M15 3h5l-1.5 1.8L20 6.6h-5" {...S} fill={f.fill} fillOpacity={f.opacity} />
      <circle cx="6" cy="21" r="1.2" fill="currentColor" />
    </>
  ),
  hand: (f) => (
    <>
      <path d="M7 12V6.5a1.5 1.5 0 0 1 3 0V11m0-5.5V4.5a1.5 1.5 0 0 1 3 0V11m0-5a1.5 1.5 0 0 1 3 0v6m0-3.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-.6a6 6 0 0 1-4.6-2.2L4 15.6a1.6 1.6 0 0 1 2.4-2.1L7 14" {...S} />
      <path d="M8 14h10v1a6 6 0 0 1-6 6h-1a4 4 0 0 1-3-1.4z" {...f} />
    </>
  ),
  chat: (f) => (
    <>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4h0A2.5 2.5 0 0 1 4 13.5z" {...f} />
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5z" {...S} />
      <path d="M8.5 9.5h.01M12 9.5h.01M15.5 9.5h.01" {...S} strokeWidth={2.6} />
    </>
  ),
  game: (f) => (
    <>
      <path d="M7 7h10a5 5 0 0 1 4.8 6.4l-1 3.4a2.4 2.4 0 0 1-4 1L15 16H9l-1.8 1.8a2.4 2.4 0 0 1-4-1l-1-3.4A5 5 0 0 1 7 7z" {...f} />
      <path d="M7 7h10a5 5 0 0 1 4.8 6.4l-1 3.4a2.4 2.4 0 0 1-4 1L15 16H9l-1.8 1.8a2.4 2.4 0 0 1-4-1l-1-3.4A5 5 0 0 1 7 7z" {...S} />
      <path d="M8 10v3M6.5 11.5h3M15.5 10.5h.01M17.5 12.5h.01" {...S} />
    </>
  ),
  trophy: (f) => (
    <>
      <path d="M7 4h10v5a5 5 0 0 1-10 0z" {...f} />
      <path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4.5a1 1 0 0 0-1 1 4 4 0 0 0 4 4M17 6h2.5a1 1 0 0 1 1 1 4 4 0 0 1-4 4M12 14v3M8.5 20h7M9.5 17h5v3h-5z" {...S} />
    </>
  ),
  grid: (f) => (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="2.2" {...f} />
      <rect x="13.5" y="13.5" width="7" height="7" rx="2.2" {...f} />
      <rect x="3.5" y="3.5" width="7" height="7" rx="2.2" {...S} />
      <rect x="13.5" y="3.5" width="7" height="7" rx="2.2" {...S} />
      <rect x="3.5" y="13.5" width="7" height="7" rx="2.2" {...S} />
      <rect x="13.5" y="13.5" width="7" height="7" rx="2.2" {...S} />
    </>
  ),
  abc: (f) => (
    <>
      <rect x="2.5" y="5" width="19" height="14" rx="3.5" {...f} />
      <path d="M5.5 15.5l2-7 2 7M6.2 13.3h2.6M12 8.5h2a1.7 1.7 0 0 1 0 3.4h-2zm0 3.4h2.4a1.8 1.8 0 0 1 0 3.6H12zM20 9a2.6 2.6 0 1 0 0 5.6" {...S} strokeWidth={1.8} />
    </>
  ),
  cards: (f) => (
    <>
      <rect x="7" y="3" width="13" height="16" rx="2.5" transform="rotate(8 13.5 11)" {...f} />
      <rect x="4" y="5" width="13" height="16" rx="2.5" {...S} fill="var(--icon-bg, #fff)" />
      <path d="M8 10.5l2.2 2.2L14 9" {...S} />
    </>
  ),
  sticker: (f) => (
    <>
      <path d="M5 3.5h14A1.5 1.5 0 0 1 20.5 5v8.5L13.5 20.5H5A1.5 1.5 0 0 1 3.5 19V5A1.5 1.5 0 0 1 5 3.5z" {...f} />
      <path d="M13.5 20.5H5A1.5 1.5 0 0 1 3.5 19V5A1.5 1.5 0 0 1 5 3.5h14A1.5 1.5 0 0 1 20.5 5v8.5zM13.5 20.5v-4.5a2.5 2.5 0 0 1 2.5-2.5h4.5" {...S} />
      <path d="M9 10.5h.01M14.5 10.5h.01M9 13.5c1.6 1.4 3.9 1.4 5.5 0" {...S} />
    </>
  ),
  target: (f) => (
    <>
      <circle cx="12" cy="12" r="8.5" {...f} />
      <circle cx="12" cy="12" r="8.5" {...S} />
      <circle cx="12" cy="12" r="4.5" {...S} />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" />
    </>
  ),
  bag: (f) => (
    <>
      <path d="M5 8h14l-1 11.2a2 2 0 0 1-2 1.8H8a2 2 0 0 1-2-1.8z" {...f} />
      <path d="M5 8h14l-1 11.2a2 2 0 0 1-2 1.8H8a2 2 0 0 1-2-1.8zM9 10V6.5a3 3 0 0 1 6 0V10" {...S} />
    </>
  ),
  family: (f) => (
    <>
      <circle cx="8" cy="7" r="3" {...f} />
      <circle cx="8" cy="7" r="3" {...S} />
      <circle cx="17" cy="9" r="2.3" {...S} />
      <path d="M2.5 20a5.5 5.5 0 0 1 11 0M13.5 16.2A4 4 0 0 1 21 18.5" {...S} />
    </>
  ),
  school: (f) => (
    <>
      <path d="M12 4l9.5 4.5L12 13 2.5 8.5z" {...f} />
      <path d="M12 4l9.5 4.5L12 13 2.5 8.5zM6.5 10.5v5c0 1.5 2.5 3 5.5 3s5.5-1.5 5.5-3v-5M21.5 8.5V14" {...S} />
    </>
  ),
  flame: (f) => (
    <>
      <path d="M12 21.5a7 7 0 0 0 7-7c0-4-3-6.5-4-10-1.5 2-2 3.5-2 5-1.3-1-2-2.5-2-4C8 7.5 5 10.5 5 14.5a7 7 0 0 0 7 7z" {...f} />
      <path d="M12 21.5a7 7 0 0 0 7-7c0-4-3-6.5-4-10-1.5 2-2 3.5-2 5-1.3-1-2-2.5-2-4C8 7.5 5 10.5 5 14.5a7 7 0 0 0 7 7z" {...S} />
      <path d="M12 21.5a3 3 0 0 1-3-3c0-2 1.6-3 3-5 1.4 2 3 3 3 5a3 3 0 0 1-3 3z" {...S} />
    </>
  ),
  coin: (f) => (
    <>
      <circle cx="12" cy="12" r="9" {...f} />
      <circle cx="12" cy="12" r="9" {...S} />
      <path d="M9.6 13.6V9.3a.9.9 0 0 1 1.8 0V12m0-3.6V8a.9.9 0 0 1 1.8 0v4m0-3.3a.9.9 0 0 1 1.8 0V13a3.3 3.3 0 0 1-3.3 3.3h-.4a3 3 0 0 1-2.3-1.1l-.9-1.1" {...S} strokeWidth={1.5} />
    </>
  ),
  bolt: (f) => (
    <>
      <path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z" {...f} />
      <path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z" {...S} />
    </>
  ),
  sound: (f) => (
    <>
      <path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4z" {...f} />
      <path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4zM15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" {...S} />
    </>
  ),
  mute: (f) => (
    <>
      <path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4z" {...f} />
      <path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4zM16 9.5l5 5M21 9.5l-5 5" {...S} />
    </>
  ),
  snow: () => <path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6M9.5 4.5 12 6.5l2.5-2M9.5 19.5 12 17.5l2.5 2" {...S} />,
  star: (f) => (
    <>
      <path d="M12 3.2l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.6l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z" {...f} />
      <path d="M12 3.2l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.6l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z" {...S} />
    </>
  ),
  pencil: (f) => (
    <>
      <path d="M15.5 4.5l4 4L9 19l-5 1 1-5z" {...f} />
      <path d="M15.5 4.5l4 4L9 19l-5 1 1-5zM13 7l4 4" {...S} />
    </>
  ),
  chart: (f) => (
    <>
      <rect x="4" y="12" width="4" height="8" rx="1.2" {...f} />
      <rect x="10" y="7" width="4" height="13" rx="1.2" {...f} />
      <path d="M4 20h16M6 20v-7M12 20V8M18 20V4" {...S} />
    </>
  ),
  print: (f) => (
    <>
      <rect x="3.5" y="9" width="17" height="8" rx="2" {...f} />
      <path d="M7 9V3.5h10V9M7 15h10v5.5H7zM3.5 15V11a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v4" {...S} />
    </>
  ),
  scissors: (f) => (
    <>
      <circle cx="6.5" cy="6.5" r="3" {...f} />
      <circle cx="6.5" cy="17.5" r="3" {...f} />
      <circle cx="6.5" cy="6.5" r="3" {...S} />
      <circle cx="6.5" cy="17.5" r="3" {...S} />
      <path d="M9 8.2L20 17M9 15.8L20 7" {...S} />
      <circle cx="13.4" cy="12" r="0.9" fill="currentColor" />
    </>
  ),
  calendar: (f) => (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="3" {...f} />
      <rect x="3.5" y="5" width="17" height="15.5" rx="3" {...S} />
      <path d="M8 3v4M16 3v4M3.5 10h17M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" {...S} />
    </>
  ),
  medal: (f) => (
    <>
      <circle cx="12" cy="15" r="5.5" {...f} />
      <path d="M8.5 10.7 5.5 3h4l2.5 5M15.5 10.7 18.5 3h-4L12 8" {...S} />
      <circle cx="12" cy="15" r="5.5" {...S} />
      <path d="M12 12.5v5M10.5 13.5 12 12.5" {...S} strokeWidth={1.6} />
    </>
  ),
  spark: () => <path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8" {...S} />,
  user: (f) => (
    <>
      <circle cx="12" cy="8" r="4" {...f} />
      <circle cx="12" cy="8" r="4" {...S} />
      <path d="M4 21a8 8 0 0 1 16 0" {...S} />
    </>
  ),
  wave: (f) => (
    <>
      <path d="M8 13V6.5a1.4 1.4 0 0 1 2.8 0V11m0-5.5V4.4a1.4 1.4 0 0 1 2.8 0V11m0-4.6a1.4 1.4 0 0 1 2.8 0V12m0-2.6a1.4 1.4 0 0 1 2.8 0V14a7 7 0 0 1-7 7h-.4a6 6 0 0 1-4.7-2.3L4.4 16a1.5 1.5 0 0 1 2.3-2L8 15" {...S} />
      <path d="M2.5 7.5c.4-1.6 1.4-2.8 2.8-3.5M3 11c.2-.8.6-1.4 1.2-1.9" {...S} />
      <path d="M9 15h10a7 7 0 0 1-7 6h-.5a6 6 0 0 1-4.5-2z" {...f} />
    </>
  ),
  check: () => <path d="M5 12.5l4.5 4.5L19 7.5" {...S} strokeWidth={2.6} />,
  lock: (f) => (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" {...f} />
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" {...S} />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" {...S} />
    </>
  ),
  arrow: () => <path d="M5 12h14M13 6l6 6-6 6" {...S} />,
  swords: (f) => (
    <>
      <path d="M3.5 3.5h4l9 9-4 4-9-9z" {...f} />
      <path d="M3.5 3.5h4l9 9M3.5 3.5v4l9 9M20.5 3.5h-4l-5 5M20.5 3.5v4l-5 5M14 17l3 3M17 14l3 3M7 17l-3 3M10 14l-3 3" {...S} />
    </>
  ),
  heart: (f) => (
    <>
      <path d="M12 20s-7.5-4.5-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10C19.5 15.5 12 20 12 20z" {...f} />
      <path d="M12 20s-7.5-4.5-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10C19.5 15.5 12 20 12 20z" {...S} />
    </>
  ),
};
