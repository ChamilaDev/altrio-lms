import { motion } from "motion/react"
import { useId } from "react"

import { ease } from "@/lib/motion"
import { cn } from "@/lib/utils"

interface SegmentedProps<T extends string> {
  options: readonly { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  /** Accessible name for the group, e.g. "Metric". */
  label: string
  size?: "sm" | "default"
  className?: string
}

/** Segmented control on sunken with a white active pill that slides between options. */
export function Segmented<T extends string>({ options, value, onChange, label, size = "default", className }: SegmentedProps<T>) {
  const pillId = useId()
  return (
    <div role="group" aria-label={label} className={cn("inline-flex gap-0.5 rounded-lg bg-sunken p-[3px]", className)}>
      {options.map((o) => {
        const on = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.value)}
            className={cn(
              "relative rounded-md px-3 font-semibold whitespace-nowrap transition-colors",
              size === "sm" ? "h-7 text-[12.5px]" : "h-[30px] text-[13px]",
              on ? "text-ink" : "text-ink-3 hover:text-ink"
            )}
          >
            {on && (
              <motion.span
                layoutId={pillId}
                className="absolute inset-0 rounded-md bg-surface shadow-xs"
                transition={{ duration: 0.25, ease }}
              />
            )}
            <span className="relative">{o.label}</span>
          </button>
        )
      })}
    </div>
  )
}
