import type { LucideIcon } from "lucide-react"
import { motion } from "motion/react"
import type * as React from "react"

import { ProgressBar } from "@/components/shared/ProgressBar"
import { rise } from "@/lib/motion"
import { cn } from "@/lib/utils"

interface StatCardProps {
  icon?: LucideIcon
  label: string
  value: React.ReactNode
  /** Line under the value, e.g. "+18 this month". */
  hint?: React.ReactNode
  hintTone?: "muted" | "green" | "red" | "amber"
  /** Optional bar between the value and the hint (e.g. fees collected). */
  progress?: { value: number; tone?: "brand" | "green" | "amber" | "red"; label?: string }
  /** `brand` is the violet highlight tile (e.g. "To grade"). */
  variant?: "default" | "brand"
  /** Smaller value for long figures such as "LKR 1.18M". */
  compact?: boolean
  className?: string
  children?: React.ReactNode
}

const HINT_TONE = {
  muted: "text-ink-3",
  green: "font-semibold text-green",
  red: "font-semibold text-red",
  amber: "font-semibold text-amber",
} as const

/**
 * KPI tile from the dashboard reference. Uses the `rise` variant, so put a row of them inside a
 * `motion.div` with `variants={stagger()} initial="hidden" animate="show"` for the stagger.
 */
export function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  hintTone = "muted",
  progress,
  variant = "default",
  compact = false,
  className,
  children,
}: StatCardProps) {
  const brand = variant === "brand"
  return (
    <motion.div
      variants={rise}
      className={cn(
        "flex flex-col gap-2 rounded-xl border p-[18px] shadow-xs",
        brand ? "border-brand bg-brand text-primary-foreground" : "border-line bg-surface",
        className
      )}
    >
      <span className={cn("flex items-center gap-2 text-[13px]", brand ? "text-brand-line" : "text-ink-3")}>
        {Icon && <Icon className="size-4" aria-hidden />}
        {label}
      </span>
      <span className={cn("text-kpi", compact && "py-[3px] text-[24px]")}>{value}</span>
      {progress && <ProgressBar value={progress.value} tone={progress.tone} label={progress.label ?? label} />}
      {hint && <span className={cn("text-[12px]", brand ? "font-semibold" : HINT_TONE[hintTone])}>{hint}</span>}
      {children}
    </motion.div>
  )
}
