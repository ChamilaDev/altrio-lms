import { Loader2, Radio } from "lucide-react"
import { useState } from "react"
import { Link } from "react-router-dom"
import { toast } from "sonner"

import { SectionCard } from "@/components/shared/SectionCard"
import { StatusTag } from "@/components/shared/StatusTag"
import { Button } from "@/components/ui/button"
import { DASHBOARD } from "@/data/lms"
import { useCan } from "@/hooks/use-can"
import { cn, DEMO_NOW, fakeDelay } from "@/lib/utils"

/** "4:00 pm" on the demo day → minutes from DEMO_NOW. */
function minutesUntil(time: string): number {
  const m = /^(\d{1,2}):(\d{2})\s*(am|pm)$/i.exec(time.trim())
  if (!m) return Infinity
  let h = Number(m[1]) % 12
  if (m[3].toLowerCase() === "pm") h += 12
  const start = new Date(DEMO_NOW)
  start.setHours(h, Number(m[2]), 0, 0)
  return Math.round((start.getTime() - DEMO_NOW.getTime()) / 60000)
}

function startsIn(mins: number): string {
  if (mins <= 0) return "Live now"
  if (mins < 60) return `Starts in ${mins} min`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return `Starts in ${h} h${m ? ` ${m} min` : ""}`
}

const mode = (where: string) => (where.includes("+") ? "Hybrid" : /zoom|meet|online|youtube/i.test(where) ? "Online" : "In person")

export function TodayClasses() {
  const allowed = useCan()
  const [starting, setStarting] = useState(false)
  const classes = DASHBOARD.today
  const nextIndex = classes.findIndex((c) => minutesUntil(c.time) > -90)
  const totalStudents = classes.reduce((n, c) => n + c.students, 0)

  async function goLive(batch: string) {
    setStarting(true)
    await fakeDelay(500, 800)
    setStarting(false)
    toast.success(`Live class started for ${batch} · students notified`)
  }

  return (
    <SectionCard title="Today’s classes" subtitle={`${classes.length} classes · ${totalStudents} students`} bodyClassName="px-2 pt-1.5 pb-2.5">
      <ul className="flex flex-col">
        {classes.map((c, i) => {
          const [clock, ampm] = c.time.split(" ")
          const next = i === nextIndex
          const mins = minutesUntil(c.time)
          return (
            <li key={c.time + c.batch} className={cn("flex flex-wrap items-center gap-x-3.5 gap-y-2 rounded-[12px] p-3", next && "bg-brand-soft")}>
              <div className="flex w-[58px] flex-col">
                <b className="font-display text-[17px] font-semibold tabular-nums">{clock}</b>
                <span className="text-[12px] text-ink-3 uppercase">{ampm}</span>
              </div>
              <div className="flex min-w-0 flex-1 basis-48 flex-col">
                <b className="font-semibold text-ink">{c.batch}</b>
                <span className="text-[12px] text-ink-3">
                  {c.topic} · {c.where} · {c.students} students
                </span>
              </div>
              <div className="ml-auto flex items-center gap-2">
                {next ? (
                  <>
                    <StatusTag tone={mins < 60 ? "red" : "violet"} dot>
                      {startsIn(mins)}
                    </StatusTag>
                    {allowed("live.run") && (
                      <Button size="sm" onClick={() => goLive(c.batch)} disabled={starting}>
                        {starting ? <Loader2 className="animate-spin" aria-hidden /> : <Radio aria-hidden />}
                        {starting ? "Starting…" : "Go live"}
                      </Button>
                    )}
                  </>
                ) : (
                  <>
                    <StatusTag tone="neutral">{mode(c.where)}</StatusTag>
                    <Button asChild size="sm" variant="secondary">
                      <Link to="/t/live" aria-label={`Details for ${c.batch} at ${c.time}`}>
                        Details
                      </Link>
                    </Button>
                  </>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </SectionCard>
  )
}
