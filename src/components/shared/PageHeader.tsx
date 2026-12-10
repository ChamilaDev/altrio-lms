import { motion } from "motion/react"
import type * as React from "react"

import { rise } from "@/lib/motion"
import { cn } from "@/lib/utils"

interface PageHeaderProps {
  title: React.ReactNode
  /** Small line above the title, e.g. "Thursday, 10 December 2026". */
  eyebrow?: React.ReactNode
  description?: React.ReactNode
  /** Buttons on the right; they wrap under the title on narrow screens. */
  actions?: React.ReactNode
  className?: string
}

/**
 * Page intro under the top bar. The top bar owns the page's <h1>, so this renders an <h2>
 * styled as the page title (matches the reference designs).
 */
export function PageHeader({ title, eyebrow, description, actions, className }: PageHeaderProps) {
  return (
    <motion.div
      variants={rise}
      initial="hidden"
      animate="show"
      className={cn("flex flex-wrap items-end justify-between gap-4", className)}
    >
      <div className="flex min-w-0 flex-col gap-1">
        {eyebrow && <p className="text-[13px] text-ink-3">{eyebrow}</p>}
        <h2 className="text-h1 text-ink">{title}</h2>
        {description && <p className="max-w-2xl text-ink-3">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </motion.div>
  )
}
