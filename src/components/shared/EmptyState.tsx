import type { LucideIcon } from "lucide-react"
import { Inbox } from "lucide-react"
import { motion } from "motion/react"
import type * as React from "react"

import { pop } from "@/lib/motion"
import { cn } from "@/lib/utils"

interface EmptyStateProps {
  icon?: LucideIcon
  title: string
  description?: React.ReactNode
  action?: React.ReactNode
  /** `card` draws its own card; `plain` sits inside an existing card or table. */
  variant?: "card" | "plain"
  className?: string
}

export function EmptyState({ icon: Icon = Inbox, title, description, action, variant = "plain", className }: EmptyStateProps) {
  return (
    <motion.div
      variants={pop}
      initial="hidden"
      animate="show"
      className={cn(
        "flex flex-col items-center gap-2 px-6 py-10 text-center",
        variant === "card" && "rounded-xl border border-line bg-surface py-14 shadow-xs",
        className
      )}
    >
      <span className="mb-1 grid size-12 place-items-center rounded-[12px] bg-brand-soft text-brand-ink">
        <Icon className="size-6" aria-hidden />
      </span>
      <h3 className="text-h3 text-ink">{title}</h3>
      {description && <p className="max-w-sm text-[13px] text-ink-3">{description}</p>}
      {action && <div className="mt-3 flex flex-wrap justify-center gap-2">{action}</div>}
    </motion.div>
  )
}
