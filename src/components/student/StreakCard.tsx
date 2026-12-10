import { Clock, Flame } from "lucide-react"

import { useLearning } from "@/store/learning"

const hm = (min: number) => {
  const h = Math.floor(min / 60)
  const m = min % 60
  return m ? `${h}h ${m}m` : `${h}h`
}

/** Study streak and this week's study time, as two glassy tiles on the deep hero. */
export function StreakCard() {
  const streak = useLearning((s) => s.streakDays)
  const best = useLearning((s) => s.bestStreak)
  const week = useLearning((s) => s.weekMinutes)
  const goal = useLearning((s) => s.weekGoalMinutes)
  const pct = Math.min(100, Math.round((week / goal) * 100))

  const tiles = [
    { icon: Flame, value: `${streak} days`, label: `Study streak · best ${best}`, tile: "bg-gold/20 text-gold" },
    { icon: Clock, value: hm(week), label: `This week · goal ${hm(goal)}`, tile: "bg-surface/15 text-primary-foreground" },
  ]
  return (
    <ul className="flex min-w-[220px] flex-col gap-2.5" aria-label="Your study">
      {tiles.map((t, i) => (
        <li key={t.label} className="flex items-center gap-3 rounded-[14px] border border-surface/10 bg-surface/8 px-3.5 py-3 backdrop-blur-sm">
          <span className={`grid size-9 shrink-0 place-items-center rounded-[10px] ${t.tile}`}>
            <t.icon className="size-[18px]" aria-hidden />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <b className="font-display text-[18px] font-semibold">{t.value}</b>
            <span className="text-[12px] text-deep-ink">{t.label}</span>
            {i === 1 && (
              <span
                className="mt-1.5 h-1 overflow-hidden rounded-full bg-surface/15"
                role="progressbar"
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Weekly goal"
              >
                <span className="block h-full origin-left animate-grow-x rounded-full bg-brand-3" style={{ width: `${pct}%` }} />
              </span>
            )}
          </span>
        </li>
      ))}
    </ul>
  )
}
