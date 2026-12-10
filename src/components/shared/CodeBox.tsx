import { Check, Copy } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface CodeBoxProps {
  code: string
  /** What the code is, used in the button label and toast. Default "Class code". */
  label?: string
  className?: string
}

/** Dashed code box with a Copy button (class codes, invite links). */
export function CodeBox({ code, label = "Class code", className }: CodeBoxProps) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      toast.success(`${label} ${code} copied`)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error("Couldn't copy. Select the code and copy it manually.")
    }
  }

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-lg border border-dashed border-brand-line bg-surface py-1.5 pr-1.5 pl-3.5",
        className
      )}
    >
      <b className="font-display text-[18px] tracking-[0.08em] text-ink select-all">{code}</b>
      <Button type="button" variant="soft" size="sm" onClick={copy} aria-label={copied ? `${label} copied` : `Copy ${label.toLowerCase()}`}>
        {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
        <span aria-hidden>{copied ? "Copied" : "Copy"}</span>
      </Button>
    </div>
  )
}
