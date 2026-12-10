import * as React from "react"

import { cn } from "@/lib/utils"

/** Shared field look: 40px, radius 10, line-2 border, violet focus ring with a 3px brand-soft halo. */
export const fieldClasses =
  "w-full min-w-0 rounded-lg border border-line-2 bg-surface px-3 text-[14.5px] text-ink shadow-xs transition-[border-color,box-shadow] outline-none placeholder:text-ink-3 focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand-soft focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-sunken disabled:opacity-60 aria-invalid:border-red aria-invalid:ring-3 aria-invalid:ring-red-bg"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        fieldClasses,
        "h-10 py-2 file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-ink",
        className
      )}
      {...props}
    />
  )
}

export { Input }
