import { Gauge, Maximize, Pause, Play, Settings2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef } from "react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

import {
  clock,
  QUALITIES,
  SPEEDS,
  type Chapter,
  type Quality,
} from "./player-meta";

interface VideoStageProps {
  title: string;
  time: number;
  duration: number;
  playing: boolean;
  speed: number;
  quality: Quality;
  chapters: Chapter[];
  /** "Sanduni Silva · DPA-27-0142" */
  watermark: string;
  onToggle: () => void;
  onSeek: (sec: number) => void;
  onSpeed: (speed: number) => void;
  onQuality: (q: Quality) => void;
}

/** Where the watermark sits: it moves corner to corner every 30 s of playback so it can't be cropped out. */
const CORNERS = [
  "top-3.5 left-3.5",
  "top-3.5 right-3.5",
  "bottom-20 right-3.5",
  "bottom-20 left-3.5",
];

const pill =
  "inline-flex h-7 items-center gap-1 rounded-md bg-white/15 px-2 text-[12px] font-semibold text-white tabular-nums transition-colors hover:bg-white/25 focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:outline-none";

/** Simulated lesson video: drawn board, watermark, chapter markers, play/pause, speed and quality. */
export function VideoStage({
  title,
  time,
  duration,
  playing,
  speed,
  quality,
  chapters,
  watermark,
  onToggle,
  onSeek,
  onSpeed,
  onQuality,
}: VideoStageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const pct = duration ? (time / duration) * 100 : 0;
  const chapter = [...chapters].reverse().find((c) => time >= c.at * duration);
  const corner = CORNERS[Math.floor(time / 30) % CORNERS.length];

  const fullscreen = () => {
    const el = ref.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen?.();
  };

  return (
    <div
      ref={ref}
      role="region"
      aria-label={`Video: ${title}`}
      className="relative aspect-video overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_30%_40%,var(--deep-2),var(--deep)_70%)] select-none"
    >
      {/* The "video": a hand-drawn Kirchhoff board. */}
      <button
        type="button"
        onClick={onToggle}
        aria-label={playing ? "Pause video" : "Play video"}
        className="absolute inset-0 block size-full cursor-pointer focus-visible:outline-none"
      >
        <svg viewBox="0 0 640 360" className="size-full" aria-hidden>
          <g transform="translate(0 -28)">
            <g
              className="text-brand-3"
              stroke="currentColor"
              strokeWidth="2.5"
              fill="none"
              opacity=".85"
            >
              <path d="M160 110h140v-30M300 80h40M340 80v30h140v140H160V110" />
              <path d="M320 110v140" />
              <rect x="200" y="98" width="50" height="24" rx="3" />
              <rect x="390" y="98" width="50" height="24" rx="3" />
              <rect x="308" y="160" width="24" height="50" rx="3" />
              <path d="M150 170v40M170 180v20" />
            </g>
            <g className="fill-brand-3 font-display" fontSize="15">
              <text x="210" y="90">
                2 Ω
              </text>
              <text x="400" y="90">
                3 Ω
              </text>
              <text x="340" y="190">
                4 Ω
              </text>
              <text x="120" y="195">
                12 V
              </text>
            </g>
          </g>
          <g
            className="fill-gold"
            fontFamily="'Segoe Print', cursive"
            fontSize="17"
          >
            <motion.text
              x="400"
              y="262"
              animate={{ opacity: time > duration * 0.29 ? 1 : 0.25 }}
            >
              ΣV = 0 around a loop
            </motion.text>
            <motion.text
              x="180"
              y="262"
              animate={{ opacity: time > duration * 0.16 ? 1 : 0.25 }}
            >
              I₁ →
            </motion.text>
          </g>
        </svg>
      </button>

      <AnimatePresence>
        {!playing && (
          <motion.span
            key="big-play"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 0.18 }}
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-deep shadow-lg"
          >
            <Play className="size-7 translate-x-0.5 fill-current" />
          </motion.span>
        )}
      </AnimatePresence>

      <span
        className={cn(
          "pointer-events-none absolute rounded-md bg-black/45 px-2 py-1 text-[11px] font-semibold text-white/90 transition-all duration-700",
          corner,
        )}
      >
        Watermarked · {watermark}
      </span>

      {/* Controls */}
      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 bg-gradient-to-b from-transparent to-black/70 px-3 pt-8 pb-3 text-white sm:px-4.5">
        <div className="relative h-4">
          <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-white/25">
            <span
              className="absolute inset-y-0 left-0 rounded-full bg-brand-3"
              style={{ width: `${pct}%` }}
            />
          </div>
          <input
            type="range"
            min={0}
            max={duration}
            step={1}
            value={Math.floor(time)}
            onChange={(e) => onSeek(Number(e.target.value))}
            aria-label="Seek"
            aria-valuetext={`${clock(time)} of ${clock(duration)}${chapter ? `, ${chapter.title}` : ""}`}
            className="absolute inset-0 w-full cursor-pointer opacity-0"
          />
          {chapters.map((c) => (
            <button
              key={c.title}
              type="button"
              title={`${c.title} · ${clock(c.at * duration)}`}
              aria-label={`Jump to ${c.title}, ${clock(c.at * duration)}`}
              onClick={() => onSeek(Math.round(c.at * duration))}
              className="group absolute top-1/2 z-10 grid h-4 w-3 -translate-x-1/2 -translate-y-1/2 place-items-center focus-visible:outline-none"
              style={{ left: `${c.at * 100}%` }}
            >
              <span className="h-3 w-[3px] rounded-sm bg-gold transition-transform group-hover:scale-y-150 group-focus-visible:scale-y-150 group-focus-visible:ring-2 group-focus-visible:ring-white" />
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onToggle}
            aria-label={playing ? "Pause" : "Play"}
            className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-deep transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black focus-visible:outline-none"
          >
            {playing ? (
              <Pause className="size-4 fill-current" aria-hidden />
            ) : (
              <Play
                className="size-4 translate-x-px fill-current"
                aria-hidden
              />
            )}
          </button>
          <span className="text-[12px] tabular-nums">
            {clock(time)}{" "}
            <span className="text-white/60">/ {clock(duration)}</span>
          </span>
          {chapter && (
            <span className="hidden truncate text-[12px] text-white/75 sm:inline">
              · {chapter.title}
            </span>
          )}
          <span className="grow" />

          <DropdownMenu>
            <DropdownMenuTrigger
              className={pill}
              aria-label={`Playback speed, ${speed}×`}
            >
              <Gauge aria-hidden className="size-3.5" />
              {speed}×
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36">
              <DropdownMenuLabel>Speed</DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={String(speed)}
                onValueChange={(v) => onSpeed(Number(v))}
              >
                {SPEEDS.map((s) => (
                  <DropdownMenuRadioItem key={s} value={String(s)}>
                    {s === 1 ? "Normal" : `${s}×`}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger
              className={pill}
              aria-label={`Quality, ${quality}`}
            >
              <Settings2 aria-hidden className="size-3.5" />
              {quality.match(/\d+p/)?.[0]}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel>Quality</DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={quality}
                onValueChange={(v) => onQuality(v as Quality)}
              >
                {QUALITIES.map((q) => (
                  <DropdownMenuRadioItem key={q} value={q}>
                    {q}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <button
            type="button"
            onClick={fullscreen}
            aria-label="Full screen"
            className={cn(pill, "hidden sm:inline-flex")}
          >
            <Maximize aria-hidden className="size-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
