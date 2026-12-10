import type * as React from "react"

import type { AvatarColor } from "@/data/lms"
import { cn, initials as toInitials } from "@/lib/utils"

interface AvatarProps extends Omit<React.ComponentProps<"span">, "color"> {
  name: string
  initials?: string
  /** Soft colour pair from data (bg + fg). Falls back to brand-soft / brand-ink. */
  color?: AvatarColor
  /** Diameter in px (default 34). */
  size?: number
  /** Square with rounded corners, for workspace marks. */
  shape?: "circle" | "rounded"
  /** Avatars sit next to the person's name, so they're hidden from screen readers unless `labelled`. */
  labelled?: boolean
}

export function Avatar({
  name,
  initials,
  color,
  size = 34,
  shape = "circle",
  labelled = false,
  className,
  style,
  ...props
}: AvatarProps) {
  return (
    <span
      {...(labelled ? { role: "img", "aria-label": name } : { "aria-hidden": true })}
      className={cn(
        "inline-grid shrink-0 place-items-center font-bold select-none",
        !color && "bg-brand-soft text-brand-ink",
        shape === "circle" ? "rounded-full" : "rounded-[9px] font-display",
        className
      )}
      style={{
        width: size,
        height: size,
        fontSize: Math.max(10, Math.round(size * 0.36)),
        // colour pairs come from data (lms.ts), not hard-coded here
        ...(color ? { backgroundColor: color.bg, color: color.fg } : null),
        ...style,
      }}
      {...props}
    >
      {initials ?? toInitials(name)}
    </span>
  )
}
