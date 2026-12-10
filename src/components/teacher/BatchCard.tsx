import { Clock, Users } from "lucide-react"
import { motion } from "motion/react"

import { ProgressBar } from "@/components/shared/ProgressBar"
import { StatusTag } from "@/components/shared/StatusTag"
import { BATCH_TYPE_TONE, JOIN_MODE_LABEL } from "@/components/shared/status"
import type { Batch } from "@/data/lms"
import { lift, rise } from "@/lib/motion"
import { cn } from "@/lib/utils"

import { feeLabel, JOIN_MODE_TONE, whenLine } from "./batch-meta"

interface BatchCardProps {
  batch: Batch
  selected: boolean
  onSelect: () => void
}

/** Selectable batch card: icon with the short code, type + join tags, schedule, students, fee and a fill bar. */
export function BatchCard({ batch, selected, onSelect }: BatchCardProps) {
  // "2027 A/L Theory" → 27, "O/L Grade 11" → 11, "Olympiad team" → OT
  const mark =
    batch.short.match(/\d{2,}/)?.[0].slice(-2) ??
    batch.short
      .split(/\s+/)
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase()
  return (
    <motion.button
      type="button"
      variants={rise}
      {...lift}
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "flex w-full flex-col gap-3 rounded-xl border bg-surface p-4 text-left shadow-xs transition-[border-color,box-shadow]",
        selected ? "border-brand ring-3 ring-brand-soft" : "border-line hover:border-brand-line"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-[10px] font-display text-[14px] font-bold"
          // batch colours come from data
          style={{ backgroundColor: batch.color.bg, color: batch.color.fg }}
        >
          {mark}
        </span>
        <span className="flex flex-wrap justify-end gap-1.5">
          <StatusTag tone={BATCH_TYPE_TONE[batch.type]}>{batch.type}</StatusTag>
          <StatusTag tone={JOIN_MODE_TONE[batch.joinMode]}>{JOIN_MODE_LABEL[batch.joinMode]}</StatusTag>
        </span>
      </div>

      <div className="flex min-w-0 flex-col gap-1">
        <h3 className="text-h3 text-ink">{batch.name}</h3>
        <p className="flex items-center gap-1.5 text-[12.5px] text-ink-3">
          <Clock className="size-3.5 shrink-0" aria-hidden />
          <span className="truncate">{whenLine(batch)}</span>
        </p>
      </div>

      <div className="flex items-center justify-between gap-2 text-[13px]">
        <span className="inline-flex items-center gap-1.5 text-ink-2">
          <Users className="size-3.5 text-ink-3" aria-hidden />
          <b className="font-semibold text-ink tabular-nums">{batch.students}</b> students
        </span>
        <span className="font-semibold text-ink tabular-nums">{feeLabel(batch.monthlyFee)}</span>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-[12px] text-ink-3">
          <span>{batch.progressLabel}</span>
          <span className="font-semibold text-ink-2 tabular-nums">{batch.progress}%</span>
        </div>
        <ProgressBar value={batch.progress} label={`${batch.progressLabel}: ${batch.progress}%`} />
      </div>
    </motion.button>
  )
}
