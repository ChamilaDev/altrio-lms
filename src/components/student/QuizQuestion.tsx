import { Check, ChevronLeft, ChevronRight, Flag, Sparkles, X } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { StatusTag } from "@/components/shared/StatusTag"
import { Button } from "@/components/ui/button"
import { pop } from "@/lib/motion"
import { cn } from "@/lib/utils"

export interface QuizQ {
  text: string
  options: string[]
  answer: number
  why: string
  figure?: string
}

interface QuizQuestionProps {
  q: QuizQ
  index: number
  total: number
  picked: number | null
  /** Answer revealed: after Check answer, or in review. */
  revealed: boolean
  review: boolean
  flagged: boolean
  canCheck: boolean
  onPick: (option: number) => void
  onCheck: () => void
  onFlag: () => void
  onPrev: () => void
  onNext: () => void
  /** Label for the next button on the last question. */
  lastLabel: string
}

const KEYS = ["A", "B", "C", "D"]

/** A wire of length L stretched to 2L at the same volume. */
function StretchedWire() {
  return (
    <svg width="320" height="80" viewBox="0 0 320 80" role="img" aria-label="A wire of length L and cross-section A is stretched to length 2L with the same volume" className="max-w-full">
      <rect x="20" y="20" width="120" height="22" rx="11" fill="var(--brand-3)" />
      <text x="80" y="64" textAnchor="middle" fontSize="13" fill="var(--ink-2)">
        L, area A
      </text>
      <path d="M150 31h24m-6-6 6 6-6 6" stroke="var(--ink-3)" strokeWidth="2" fill="none" />
      <rect x="186" y="25" width="120" height="12" rx="6" fill="var(--brand)" />
      <text x="246" y="64" textAnchor="middle" fontSize="13" fill="var(--ink-2)">
        2L, same volume
      </text>
    </svg>
  )
}

const FIGURES: Record<string, () => React.JSX.Element> = { "stretched-wire": StretchedWire }

export function QuizQuestion({
  q,
  index,
  total,
  picked,
  revealed,
  review,
  flagged,
  canCheck,
  onPick,
  onCheck,
  onFlag,
  onPrev,
  onNext,
  lastLabel,
}: QuizQuestionProps) {
  const Figure = q.figure ? FIGURES[q.figure] : undefined
  const last = index === total - 1

  return (
    <section aria-labelledby="q-text" className="rounded-xl border border-line bg-surface px-5 py-6 shadow-xs sm:px-7">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] text-ink-3">
          Question <b className="text-ink">{index + 1}</b> of {total} · 1 mark
        </span>
        {!review && (
          <Button variant="ghost" size="sm" onClick={onFlag} aria-pressed={flagged} className={cn(flagged && "text-amber")}>
            <Flag aria-hidden className={cn(flagged && "fill-current")} />
            {flagged ? "Flagged" : "Flag for review"}
          </Button>
        )}
        {review && picked === null && <StatusTag tone="neutral">Not answered</StatusTag>}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={index} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.18 }}>
          <p id="q-text" className="mt-3.5 font-display text-[20px] leading-[1.45] font-medium text-ink">
            {q.text}
          </p>
          {Figure && (
            <div className="mt-3.5 grid place-items-center rounded-xl bg-sunken p-4">
              <Figure />
            </div>
          )}

          <div role="radiogroup" aria-labelledby="q-text" className="mt-5 flex flex-col gap-2.5">
            {q.options.map((o, i) => {
              const sel = picked === i
              const right = revealed && i === q.answer
              const wrong = revealed && sel && !right
              return (
                <button
                  key={i}
                  type="button"
                  role="radio"
                  aria-checked={sel}
                  disabled={revealed}
                  onClick={() => onPick(i)}
                  className={cn(
                    "flex items-center gap-3.5 rounded-[14px] border-[1.5px] px-4 py-3.5 text-left text-[15px] text-ink transition-colors disabled:cursor-default",
                    right ? "border-green bg-green-bg" : wrong ? "border-red bg-red-bg" : sel ? "border-brand bg-brand-soft" : "border-line-2 bg-surface hover:border-brand-line"
                  )}
                >
                  <span
                    className={cn(
                      "grid size-7.5 shrink-0 place-items-center rounded-[9px] font-bold",
                      sel ? "bg-brand text-primary-foreground" : "bg-sunken text-ink-2"
                    )}
                  >
                    {KEYS[i]}
                  </span>
                  <span className="flex-1">{o}</span>
                  {right && (
                    <StatusTag tone="green">
                      <Check aria-hidden className="size-3" />
                      Correct
                    </StatusTag>
                  )}
                  {wrong && (
                    <StatusTag tone="red">
                      <X aria-hidden className="size-3" />
                      Your answer
                    </StatusTag>
                  )}
                </button>
              )
            })}
          </div>

          <div aria-live="polite">
            {revealed && (
              <motion.div variants={pop} initial="hidden" animate="show" className="mt-4 flex flex-col gap-1.5 rounded-xl border border-brand-line bg-brand-soft px-4 py-3.5">
                <b className="flex items-center gap-1.5 text-[13px] text-brand-ink">
                  <Sparkles aria-hidden className="size-3.5" />
                  {picked === null ? "Explanation" : picked === q.answer ? "Correct · explanation" : `The answer is ${KEYS[q.answer]} · explanation`}
                </b>
                <p className="text-[14px] leading-relaxed text-ink-2">{q.why}</p>
              </motion.div>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="mt-5.5 flex items-center justify-between gap-2 border-t border-line pt-4.5">
        <Button variant="secondary" onClick={onPrev} disabled={index === 0}>
          <ChevronLeft aria-hidden />
          Previous
        </Button>
        <div className="flex gap-2">
          {canCheck && (
            <Button variant="soft" onClick={onCheck}>
              Check answer
            </Button>
          )}
          <Button onClick={onNext}>
            {last ? lastLabel : "Next"}
            {!last && <ChevronRight aria-hidden />}
          </Button>
        </div>
      </div>
    </section>
  )
}
