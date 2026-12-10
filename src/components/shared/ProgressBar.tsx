import { motion } from "motion/react"

import { ease, inView } from "@/lib/motion"
import { cn } from "@/lib/utils"

const FILL = {
  brand: "bg-brand",
  green: "bg-green",
  amber: "bg-amber",
  red: "bg-red",
  light: "bg-brand-3",
} as const

const TRACK = {
  default: "bg-hover",
  deep: "bg-surface/15",
} as const

interface ProgressBarProps {
  /** 0–100 */
  value: number
  tone?: keyof typeof FILL
  track?: keyof typeof TRACK
  /** Accessible name, e.g. "Course progress". */
  label?: string
  className?: string
}

/** 6px bar that grows from the left the first time it scrolls into view (transform only). */
export function ProgressBar({ value, tone = "brand", track = "default", label, className }: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, Math.round(value)))
  return (
    <div
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={cn("h-1.5 w-full overflow-hidden rounded-full", TRACK[track], className)}
    >
      <motion.div
        className={cn("h-full rounded-full", FILL[tone])}
        style={{ width: `${pct}%`, originX: 0 }}
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={inView}
        transition={{ duration: 1, ease }}
      />
    </div>
  )
}
