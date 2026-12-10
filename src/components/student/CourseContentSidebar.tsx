import { Check, Lock } from "lucide-react"

import { cn } from "@/lib/utils"

import type { PlayerLesson } from "./player-meta"

interface CourseContentProps {
  lessons: PlayerLesson[]
  done: string[]
  currentId: string
  onPick: (lesson: PlayerLesson) => void
}

/** Units and lessons with done / current / locked states. Locked lessons can't be opened. */
export function CourseContentList({ lessons, done, currentId, onPick }: CourseContentProps) {
  const units = lessons.reduce<{ id: string; title: string; items: PlayerLesson[] }[]>((acc, l) => {
    const u = acc.find((x) => x.id === l.unitId)
    if (u) u.items.push(l)
    else acc.push({ id: l.unitId, title: l.unitTitle, items: [l] })
    return acc
  }, [])

  return (
    <div className="flex flex-col px-2 pt-1.5 pb-2.5">
      {units.map((u) => {
        const nDone = u.items.filter((l) => done.includes(l.id)).length
        return (
          <section key={u.id} aria-labelledby={`unit-${u.id}`}>
            <div className="flex items-center justify-between px-2.5 pt-3 pb-1.5">
              <h4 id={`unit-${u.id}`} className="text-[11px] font-bold tracking-[0.06em] text-ink-3 uppercase">
                {u.title}
              </h4>
              <span className="text-[12px] text-ink-3 tabular-nums" aria-label={`${nDone} of ${u.items.length} done`}>
                {nDone}/{u.items.length}
              </span>
            </div>
            <ul className="flex flex-col gap-0.5">
              {u.items.map((l) => {
                const on = l.id === currentId
                const isDone = done.includes(l.id)
                const status = l.locked ? `Locked. ${l.lockNote ?? ""}` : isDone ? "Done" : on ? "Playing now" : "Not started"
                return (
                  <li key={l.id}>
                    <button
                      type="button"
                      onClick={() => onPick(l)}
                      aria-disabled={l.locked || undefined}
                      aria-current={on ? "true" : undefined}
                      aria-label={`${l.title}. ${l.meta}. ${status}`}
                      title={l.locked ? l.lockNote : undefined}
                      className={cn(
                        "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors",
                        on ? "bg-brand-soft" : !l.locked && "hover:bg-hover",
                        l.locked && "cursor-not-allowed opacity-55"
                      )}
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "grid size-5.5 shrink-0 place-items-center rounded-full border-[1.5px]",
                          isDone && !l.locked ? "border-brand bg-brand text-primary-foreground" : on ? "border-brand text-brand" : "border-line-2 text-ink-4"
                        )}
                      >
                        {l.locked ? <Lock className="size-2.75" /> : isDone ? <Check className="size-3" strokeWidth={3} /> : on ? <span className="size-1.5 rounded-full bg-brand" /> : null}
                      </span>
                      <span className="flex min-w-0 flex-col">
                        <span className={cn("text-[13px] text-ink", on ? "font-bold" : "font-medium")}>{l.title}</span>
                        <span className="text-[12px] text-ink-3">{l.sub}</span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
