import { AnimatePresence, motion } from "motion/react"

import { ProgressBar } from "@/components/shared/ProgressBar"
import { rise } from "@/lib/motion"
import { formatLKR } from "@/lib/utils"
import type { computeSummary } from "@/store/payments"

interface FeeSummaryCardProps {
  monthName: string
  dueLabel: string
  totals: ReturnType<typeof computeSummary>
  freeStudents: number
}

/** Pops the value in when it changes (e.g. after Mark paid). */
function Live({ value, className }: { value: string; className?: string }) {
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={value}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.25 }}
        className={className}
      >
        {value}
      </motion.span>
    </AnimatePresence>
  )
}

/** Deep-purple collection card: collected of expected, bar, then paid %, unpaid, outstanding and free. */
export function FeeSummaryCard({ monthName, dueLabel, totals, freeStudents }: FeeSummaryCardProps) {
  const stats = [
    { label: "Paid", value: `${totals.pct}%` },
    { label: "Students unpaid", value: totals.unpaidStudents.toLocaleString("en-US") },
    { label: "Outstanding", value: formatLKR(totals.outstanding) },
    { label: "Free / scholarship", value: String(freeStudents) },
  ]
  return (
    <motion.section
      variants={rise}
      aria-labelledby="collection-title"
      className="relative flex flex-col overflow-hidden rounded-xl bg-deep p-5 text-primary-foreground shadow-xs sm:p-6"
    >
      <span aria-hidden className="pointer-events-none absolute -top-16 -right-16 size-56 rounded-full bg-deep-2 opacity-60" />
      <div className="relative flex flex-wrap items-center justify-between gap-2">
        <h3 id="collection-title" className="text-[13px] font-semibold text-brand-3">
          {monthName} collection
        </h3>
        <span className="inline-flex h-[22px] items-center rounded-sm bg-surface/12 px-2 text-[12px] font-semibold">{dueLabel}</span>
      </div>
      <div className="relative mt-2.5 flex flex-wrap items-end gap-x-3 gap-y-1" aria-live="polite">
        <Live value={formatLKR(totals.collected)} className="font-display text-[34px] leading-none font-semibold tracking-[-0.02em] tabular-nums sm:text-[40px]" />
        <span className="pb-1 text-[13px] text-deep-ink">of {formatLKR(totals.expected)} expected</span>
      </div>
      <ProgressBar value={totals.pct} tone="light" track="deep" label={`${totals.pct}% of ${monthName} fees collected`} className="relative mt-4 h-2" />
      <dl className="relative mt-5 grid pt-0 lg:mt-auto lg:pt-5 grid-cols-2 gap-x-7 gap-y-3 sm:flex sm:flex-wrap">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col">
            <dt className="text-[12px] text-deep-ink">{s.label}</dt>
            <dd className="font-display text-[20px] font-semibold tabular-nums">
              <Live value={s.value} />
            </dd>
          </div>
        ))}
      </dl>
    </motion.section>
  )
}
