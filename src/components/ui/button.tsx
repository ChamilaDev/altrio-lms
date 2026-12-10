import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

/**
 * DESIGN.md buttons: 40px radius 10 (sm 32/8, lg 48/12). Press scale .98.
 * Variants: primary (default), secondary, ghost, soft, destructive, link.
 * `outline` is an alias of secondary so shadcn internals keep working.
 */
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 border border-transparent font-semibold whitespace-nowrap transition-[color,background-color,border-color,box-shadow,transform] duration-150 outline-none select-none active:not-aria-[haspopup]:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-red [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-brand text-primary-foreground shadow-xs hover:bg-brand-hover",
        secondary:
          "border-line-2 bg-surface text-ink shadow-xs hover:bg-sunken aria-expanded:bg-sunken",
        outline:
          "border-line-2 bg-surface text-ink shadow-xs hover:bg-sunken aria-expanded:bg-sunken",
        ghost: "text-ink-2 hover:bg-hover hover:text-ink aria-expanded:bg-hover aria-expanded:text-ink",
        soft: "bg-brand-soft text-brand-ink hover:bg-brand-line/60 aria-expanded:bg-brand-line/60",
        destructive: "bg-red-bg text-red hover:bg-red-bg/70",
        link: "h-auto! border-0 px-0! text-brand underline-offset-4 hover:underline active:scale-100",
      },
      size: {
        default: "h-10 rounded-lg px-4 text-[14px]",
        sm: "h-8 gap-1.5 rounded-md px-3 text-[13px] [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-12 rounded-[12px] px-5 text-[15px] [&_svg:not([class*='size-'])]:size-[18px]",
        icon: "size-[38px] rounded-lg",
        "icon-sm": "size-8 rounded-md",
        "icon-lg": "size-12 rounded-[12px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
