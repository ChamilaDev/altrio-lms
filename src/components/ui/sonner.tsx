import type * as React from "react"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

/** Toast: ink background, white text, check icon, bottom centre, 2.4s. Light theme only. */
const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      duration={2400}
      icons={{
        success: <CircleCheckIcon className="size-4 text-brand-3" />,
        info: <InfoIcon className="size-4 text-brand-3" />,
        warning: <TriangleAlertIcon className="size-4 text-amber-bg" />,
        error: <OctagonXIcon className="size-4 text-red-bg" />,
        loading: <Loader2Icon className="size-4 animate-spin text-brand-3" />,
      }}
      style={
        {
          "--normal-bg": "var(--ink)",
          "--normal-text": "var(--surface)",
          "--normal-border": "var(--ink)",
          "--border-radius": "12px",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "!font-sans !text-[14px] !font-medium !shadow-pop",
          description: "!text-brand-3",
          actionButton: "!bg-brand !text-primary-foreground",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
