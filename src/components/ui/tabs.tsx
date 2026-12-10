import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Tabs as TabsPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

/**
 * Two looks from DESIGN.md:
 * - `segmented` (default): sunken track with a white active pill.
 * - `chips`: 32px pills; selected = ink bg, white text.
 * Put a count inside a trigger with <span data-count>12</span>.
 */
function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      className={cn("group/tabs flex gap-4 data-horizontal:flex-col", className)}
      {...props}
    />
  )
}

const tabsListVariants = cva("group/tabs-list inline-flex w-fit items-center", {
  variants: {
    variant: {
      segmented: "h-10 gap-0.5 rounded-lg bg-sunken p-1",
      chips: "flex-wrap gap-2",
      underline: "w-full gap-1 overflow-x-auto border-b border-line px-3",
    },
  },
  defaultVariants: {
    variant: "segmented",
  },
})

function TabsList({
  className,
  variant = "segmented",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> &
  VariantProps<typeof tabsListVariants>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    />
  )
}

function TabsTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "inline-flex items-center justify-center gap-1.5 text-[13px] font-semibold whitespace-nowrap transition-[color,background-color,border-color,box-shadow] outline-none focus-visible:ring-3 focus-visible:ring-brand-soft disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        "[&_[data-count]]:rounded-full [&_[data-count]]:px-1.5 [&_[data-count]]:text-[11px] [&_[data-count]]:tabular-nums",
        // segmented
        "group-data-[variant=segmented]/tabs-list:h-8 group-data-[variant=segmented]/tabs-list:rounded-md group-data-[variant=segmented]/tabs-list:px-3 group-data-[variant=segmented]/tabs-list:text-ink-3 group-data-[variant=segmented]/tabs-list:hover:text-ink",
        "group-data-[variant=segmented]/tabs-list:data-active:bg-surface group-data-[variant=segmented]/tabs-list:data-active:text-ink group-data-[variant=segmented]/tabs-list:data-active:shadow-xs",
        "group-data-[variant=segmented]/tabs-list:[&_[data-count]]:bg-hover group-data-[variant=segmented]/tabs-list:data-active:[&_[data-count]]:bg-brand-soft group-data-[variant=segmented]/tabs-list:data-active:[&_[data-count]]:text-brand-ink",
        // chips
        "group-data-[variant=chips]/tabs-list:h-8 group-data-[variant=chips]/tabs-list:rounded-full group-data-[variant=chips]/tabs-list:border group-data-[variant=chips]/tabs-list:border-line-2 group-data-[variant=chips]/tabs-list:bg-surface group-data-[variant=chips]/tabs-list:px-3.5 group-data-[variant=chips]/tabs-list:text-ink-2 group-data-[variant=chips]/tabs-list:hover:bg-sunken",
        "group-data-[variant=chips]/tabs-list:data-active:border-ink group-data-[variant=chips]/tabs-list:data-active:bg-ink group-data-[variant=chips]/tabs-list:data-active:text-primary-foreground",
        "group-data-[variant=underline]/tabs-list:h-11 group-data-[variant=underline]/tabs-list:px-3.5 group-data-[variant=underline]/tabs-list:text-[14px] group-data-[variant=underline]/tabs-list:text-ink-3 group-data-[variant=underline]/tabs-list:hover:text-ink group-data-[variant=underline]/tabs-list:data-active:text-brand-ink group-data-[variant=underline]/tabs-list:data-active:shadow-[inset_0_-2px_0_var(--brand)]",
        "group-data-[variant=chips]/tabs-list:[&_[data-count]]:bg-sunken group-data-[variant=chips]/tabs-list:data-active:[&_[data-count]]:bg-ink-2",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn("flex-1 outline-none", className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }
