import { cn } from "@/lib/utils"

export interface ChipOption<T extends string> {
  value: T
  label: string
  count?: number
}

interface ChipGroupProps<T extends string> {
  options: readonly ChipOption<T>[]
  value: T
  onChange: (value: T) => void
  /** Accessible name for the group, e.g. "Status". */
  label: string
  className?: string
}

/** 32px pill filters; the selected chip is ink with white text (aria-pressed toggles). */
export function ChipGroup<T extends string>({ options, value, onChange, label, className }: ChipGroupProps<T>) {
  return (
    <div role="group" aria-label={label} className={cn("flex flex-wrap gap-1.5", className)}>
      {options.map((o) => {
        const on = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.value)}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] font-semibold whitespace-nowrap transition-colors",
              on
                ? "border-ink bg-ink text-primary-foreground"
                : "border-line-2 bg-surface text-ink-2 hover:border-brand-line hover:text-brand-ink"
            )}
          >
            {o.label}
            {o.count !== undefined && <span className="tabular-nums opacity-60">{o.count.toLocaleString("en-US")}</span>}
          </button>
        )
      })}
    </div>
  )
}
