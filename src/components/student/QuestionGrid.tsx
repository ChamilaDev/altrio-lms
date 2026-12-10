import { cn } from "@/lib/utils"

interface QuestionGridProps {
  total: number
  current: number
  answers: (number | null)[]
  flagged: Set<number>
  /** In review the grid shows right / wrong instead of answered. */
  correct?: number[]
  onPick: (index: number) => void
}

/** 5-column question map: answered / current / flagged, or right / wrong in review. */
export function QuestionGrid({ total, current, answers, flagged, correct, onPick }: QuestionGridProps) {
  const review = !!correct
  const answered = answers.filter((a) => a !== null).length

  return (
    <div>
      <ol aria-label="Questions" className="mt-3 grid grid-cols-5 gap-2">
        {Array.from({ length: total }, (_, i) => {
          const on = i === current
          const has = answers[i] !== null
          const right = review && answers[i] === correct[i]
          const wrong = review && has && !right
          const states = [
            on && "current",
            review ? (right ? "correct" : has ? "wrong" : "not answered") : has ? "answered" : "not answered",
            !review && flagged.has(i) && "flagged for review",
          ].filter(Boolean)
          return (
            <li key={i}>
              <button
                type="button"
                onClick={() => onPick(i)}
                aria-current={on ? "step" : undefined}
                aria-label={`Question ${i + 1}, ${states.join(", ")}`}
                className={cn(
                  "relative h-9 w-full rounded-[9px] border-[1.5px] text-[13px] font-bold tabular-nums transition-colors",
                  review
                    ? right
                      ? "border-green bg-green-bg text-green"
                      : wrong
                        ? "border-red bg-red-bg text-red"
                        : "border-line-2 bg-surface text-ink-3"
                    : has
                      ? "border-brand bg-brand text-primary-foreground"
                      : on
                        ? "border-brand bg-brand-soft text-brand-ink"
                        : "border-line-2 bg-surface text-ink-2 hover:border-brand-line",
                  on && (review || has) && "ring-2 ring-brand ring-offset-2 ring-offset-surface"
                )}
              >
                {i + 1}
                {!review && flagged.has(i) && (
                  <span aria-hidden className="absolute -top-1 -right-1 size-2.5 rounded-full border-2 border-surface bg-amber" />
                )}
              </button>
            </li>
          )
        })}
      </ol>

      <ul className="mt-4 flex flex-col gap-1.5 text-[12px] text-ink-3">
        {review ? (
          <>
            <li className="flex items-center gap-2">
              <span aria-hidden className="size-3 rounded border-[1.5px] border-green bg-green-bg" />
              Correct · {correct.filter((c, i) => answers[i] === c).length}
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden className="size-3 rounded border-[1.5px] border-red bg-red-bg" />
              Wrong · {answers.filter((a, i) => a !== null && a !== correct[i]).length}
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden className="size-3 rounded border-[1.5px] border-line-2" />
              Not answered · {total - answered}
            </li>
          </>
        ) : (
          <>
            <li className="flex items-center gap-2">
              <span aria-hidden className="size-3 rounded bg-brand" />
              Answered · {answered}
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden className="size-3 rounded border-[1.5px] border-line-2" />
              Not answered · {total - answered}
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden className="size-2.5 rounded-full bg-amber" />
              Flagged to review · {flagged.size}
            </li>
          </>
        )}
      </ul>
    </div>
  )
}
