import { motion } from "motion/react"
import type * as React from "react"
import { useId } from "react"

import { rise } from "@/lib/motion"
import { cn } from "@/lib/utils"

interface SectionCardProps {
  title: React.ReactNode
  subtitle?: React.ReactNode
  /** Right side of the header: a button, link or segmented control. */
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
  bodyClassName?: string
}

/**
 * Card with a 16/20 header and bottom border (DESIGN.md). Renders a <section> labelled by its title.
 * Uses the `rise` variant: put it inside a parent with `stagger()` + initial/animate, or it simply shows.
 */
export function SectionCard({ title, subtitle, action, children, className, bodyClassName }: SectionCardProps) {
  const id = useId()
  return (
    <motion.section
      variants={rise}
      aria-labelledby={id}
      className={cn("flex min-w-0 flex-col rounded-xl border border-line bg-surface shadow-xs", className)}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex min-w-0 flex-col">
          <h3 id={id} className="flex items-center gap-2 text-h3 text-ink">
            {title}
          </h3>
          {subtitle && <span className="text-[12px] text-ink-3">{subtitle}</span>}
        </div>
        {action}
      </div>
      <div className={cn("min-w-0 flex-1", bodyClassName)}>{children}</div>
    </motion.section>
  )
}
