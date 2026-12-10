import { motion } from "motion/react"

import { ease } from "@/lib/motion"
import { cn } from "@/lib/utils"

interface ScoreHistogramProps {
  data: { range: string; n: number }[]
  /** Bars from this index on are the top bands (drawn in full brand). */
  highlightFrom?: number
  height?: number
}

/** Score bands as bars that grow from the baseline. Counts are printed above each bar and read out per band. */
export function ScoreHistogram({ data, highlightFrom = data.length - 2, height = 150 }: ScoreHistogramProps) {
  const max = Math.max(1, ...data.map((d) => d.n))
  return (
    <ol className="flex items-end gap-2.5" style={{ height: height + 22 }} aria-label="Students per score band">
      {data.map((d, i) => (
        <li key={d.range} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
          <span className="text-[12px] font-semibold text-ink-2 tabular-nums" aria-hidden>
            {d.n}
          </span>
          <motion.span
            aria-hidden
            className={cn("block w-full rounded-t-md", i >= highlightFrom ? "bg-brand" : "bg-brand-3")}
            style={{ height: Math.max(3, Math.round((d.n / max) * height)), originY: 1 }}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 0.7, ease, delay: i * 0.05 }}
          />
          <span className="w-full truncate pt-1 text-center text-[12px] text-ink-3" aria-hidden>
            {d.range}
          </span>
          <span className="sr-only">
            {d.range}: {d.n} students
          </span>
        </li>
      ))}
    </ol>
  )
}
