import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

/**
 * Tags: 22px, radius 6, 12px 600. Variants follow the `Tone` type in data/lms.ts.
 * green = paid/active/correct · amber = due/pending/draft · red = overdue/inactive/wrong
 * blue = upload/revision · teal = O/L/team · violet = batch/quiz · neutral = info
 */
const badgeVariants = cva(
  "inline-flex h-[22px] w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-sm border border-transparent px-2 text-[12px] leading-none font-semibold whitespace-nowrap [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        violet: "bg-brand-soft text-brand-ink",
        green: "bg-green-bg text-green",
        amber: "bg-amber-bg text-amber",
        red: "bg-red-bg text-red",
        blue: "bg-blue-bg text-blue",
        teal: "bg-teal-bg text-teal",
        neutral: "bg-sunken text-ink-2",
        outline: "border-line-2 bg-surface text-ink-2",
      },
    },
    defaultVariants: {
      variant: "violet",
    },
  }
)

function Badge({
  className,
  variant = "violet",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
