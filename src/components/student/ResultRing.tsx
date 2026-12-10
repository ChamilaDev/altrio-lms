import { motion } from "motion/react"

import { ease } from "@/lib/motion"
import { cn } from "@/lib/utils"

interface ResultRingProps {
  score: number
  of: number
  size?: number
  stroke?: number
  /** Centre text; defaults to the percentage. */
  label?: string
  labelClassName?: string
  track?: string
}

/** Score ring that draws itself on mount. The score is also given as text for screen readers. */
export function ResultRing({ score, of, size = 84, stroke = 10, label, labelClassName, track = "var(--brand-soft)" }: ResultRingProps) {
  const r = (size - stroke) / 2
  const pct = of ? score / of : 0
  return (
    <span className="relative inline-grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--brand)"
          strokeWidth={stroke}
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: pct }}
          transition={{ duration: 1.1, ease, delay: 0.2 }}
        />
      </svg>
      <span className={cn("absolute font-display text-[17px] font-semibold text-ink tabular-nums", labelClassName)} aria-hidden>
        {label ?? `${Math.round(pct * 100)}%`}
      </span>
      <span className="sr-only">
        {score} out of {of}, {Math.round(pct * 100)} percent
      </span>
    </span>
  )
}
