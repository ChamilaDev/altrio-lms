import { cn } from "@/lib/utils"

export interface RubricRow {
  label: string
  max: number
  steps: number[]
}

interface RubricScorerProps {
  rubric: RubricRow[]
  scores: (number | null)[]
  onChange: (index: number, value: number) => void
}

/** One row of point buttons per marking-scheme criterion. */
export function RubricScorer({ rubric, scores, onChange }: RubricScorerProps) {
  return (
    <div className="flex flex-col gap-3.5">
      {rubric.map((r, ri) => {
        const got = scores[ri]
        return (
          <div key={r.label} role="group" aria-labelledby={`rubric-${ri}`} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2 text-[12.5px]">
              <span id={`rubric-${ri}`} className="text-ink-2">
                {r.label}
              </span>
              <b className="text-ink tabular-nums">
                {got ?? "–"} / {r.max}
              </b>
            </div>
            <div className="flex gap-1">
              {r.steps.map((v) => {
                const on = got === v
                return (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={on}
                    aria-label={`${v} of ${r.max} marks`}
                    onClick={() => onChange(ri, v)}
                    className={cn(
                      "h-[30px] flex-1 rounded-lg border text-[13px] font-bold tabular-nums transition-colors",
                      on ? "border-brand bg-brand text-primary-foreground" : "border-line-2 bg-surface text-ink-2 hover:border-brand-line hover:text-brand-ink"
                    )}
                  >
                    {v}
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
