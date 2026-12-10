import { Loader2, Video } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import { StatusTag } from "@/components/shared/StatusTag"
import { Button } from "@/components/ui/button"
import { fakeDelay } from "@/lib/utils"

export interface TodayClass {
  time: string
  title: string
  by: string
  live: boolean
}

/** Today's classes with a Join button for the next live one. */
export function TodayClasses({ items }: { items: TodayClass[] }) {
  const [joining, setJoining] = useState(false)
  const next = items.find((c) => c.live)
  const nextTime = next?.time.split(" ")[0]

  async function join() {
    if (!next) return
    setJoining(true)
    await fakeDelay(500, 800)
    setJoining(false)
    toast.success(`Opening ${next.title} in Zoom · attendance marked`)
  }

  if (!items.length) return <p className="px-5 pb-5 text-[13px] text-ink-3">No classes today. Enjoy the break.</p>

  return (
    <div className="flex flex-col px-5 pb-5">
      <ul className="flex flex-col">
        {items.map((c) => {
          const [t, ap] = c.time.split(" ")
          return (
            <li key={c.title} className="flex items-center gap-3 border-b border-line py-3 last:border-b-0">
              <span className="flex w-[50px] shrink-0 flex-col">
                <b className="font-display text-[15px] text-ink tabular-nums">{t}</b>
                <span className="text-[11.5px] text-ink-3">{ap}</span>
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <b className="truncate text-[13.5px] font-semibold text-ink">{c.title}</b>
                <span className="truncate text-[12px] text-ink-3">{c.by}</span>
              </span>
              {c.live ? (
                <StatusTag tone="red" dot>
                  Live
                </StatusTag>
              ) : (
                <StatusTag tone="neutral">Recording</StatusTag>
              )}
            </li>
          )
        })}
      </ul>
      {next && (
        <Button className="mt-2" onClick={join} disabled={joining}>
          {joining ? <Loader2 className="animate-spin" aria-hidden /> : <Video aria-hidden />}
          {joining ? "Opening…" : `Join ${nextTime} class`}
        </Button>
      )}
    </div>
  )
}
