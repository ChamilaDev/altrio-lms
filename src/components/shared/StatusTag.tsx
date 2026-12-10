import type * as React from "react"

import { Badge } from "@/components/ui/badge"
import type { Tone } from "@/data/lms"
import { cn } from "@/lib/utils"

interface StatusTagProps extends React.ComponentProps<"span"> {
  tone?: Tone
  /** Small leading dot in the current colour (the text still carries the meaning). */
  dot?: boolean
}

/** 22px tag coloured by tone. Always pass a text label: colour is never the only signal. */
export function StatusTag({ tone = "neutral", dot = false, className, children, ...props }: StatusTagProps) {
  return (
    <Badge variant={tone} className={cn(dot && "gap-1.5", className)} {...props}>
      {dot && <span aria-hidden className="size-1.5 rounded-full bg-current" />}
      {children}
    </Badge>
  )
}
