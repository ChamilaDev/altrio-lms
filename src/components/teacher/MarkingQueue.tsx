import { CheckCheck, ChevronLeft, ChevronRight, Loader2, ZoomIn, ZoomOut } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useState } from "react"
import { toast } from "sonner"

import { Avatar } from "@/components/shared/Avatar"
import { EmptyState } from "@/components/shared/EmptyState"
import { StatusTag } from "@/components/shared/StatusTag"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { PAPER_14 } from "@/data/lms"
import { ease } from "@/lib/motion"
import { cn, fakeDelay } from "@/lib/utils"
import { useGrading, type Submission } from "@/store/grading"

import { ANSWER_SHEETS } from "./assessment-meta"
import { RubricScorer } from "./RubricScorer"

const { structured } = PAPER_14
const FEEDBACK_SUGGESTIONS = ["Good loop equations.", "Always write the unit (A) with your final answer.", "Show each step when you solve the equations."]

interface MarkingQueueProps {
  paperId: string
  canMark: boolean
}

/** Part B marking: student list, answer-sheet viewer and the rubric with feedback and Save & next. */
export function MarkingQueue({ paperId, canMark }: MarkingQueueProps) {
  const submissions = useGrading((s) => s.submissions)
  const marks = useGrading((s) => s.marks)
  const releaseWhenDone = useGrading((s) => !!s.releaseWhenDone[paperId])
  const released = useGrading((s) => !!s.released[paperId])
  const setReleaseWhenDone = useGrading((s) => s.setReleaseWhenDone)
  const releaseResults = useGrading((s) => s.releaseResults)

  const queue = submissions.filter((s) => s.paperId === paperId)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const current = queue.find((s) => s.id === selectedId) ?? queue.find((s) => !marks[s.id]) ?? queue[0] ?? null
  const allMarked = queue.length > 0 && queue.every((s) => marks[s.id])

  function toggleRelease(on: boolean) {
    setReleaseWhenDone(paperId, on)
    if (on && allMarked && !released) {
      releaseResults(paperId)
      toast.success("Results released · students can see their marks now")
    } else if (on) {
      toast.success("Results go out automatically when the queue is marked")
    } else {
      toast("Results will wait until you release them")
    }
  }

  function next(after: Submission) {
    const i = queue.findIndex((s) => s.id === after.id)
    const rest = [...queue.slice(i + 1), ...queue.slice(0, i)]
    const nextUp = rest.find((s) => !useGrading.getState().marks[s.id])
    if (nextUp) setSelectedId(nextUp.id)
    else toast.success("Queue cleared · every answer here is marked")
  }

  return (
    <section aria-labelledby="queue-title" className="overflow-hidden rounded-xl border border-line bg-surface shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex flex-col">
          <h3 id="queue-title" className="text-h3 text-ink">
            Marking queue · Part B structured
          </h3>
          <span className="text-[12.5px] text-ink-3">
            {structured.question} · {structured.marks} marks
          </span>
        </div>
        <div className="flex items-center gap-3">
          {released && (
            <StatusTag tone="green" dot>
              Results released
            </StatusTag>
          )}
          <label className="flex items-center gap-2 text-[13px] font-semibold text-ink">
            Release results when done
            <Switch checked={releaseWhenDone} onCheckedChange={toggleRelease} disabled={!canMark} />
          </label>
        </div>
      </div>

      {queue.length === 0 ? (
        <EmptyState variant="plain" icon={CheckCheck} title="Nothing to mark" description="New structured answers land here as students submit." />
      ) : (
        <div className="grid lg:grid-cols-[240px_minmax(0,1fr)_300px]">
          <ul aria-label="Answers to mark" className="flex gap-1 overflow-x-auto border-b border-line p-2 lg:flex-col lg:overflow-visible lg:border-r lg:border-b-0">
            {queue.map((s) => {
              const on = s.id === current?.id
              const mark = marks[s.id]
              return (
                <li key={s.id} className="shrink-0 lg:shrink">
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => setSelectedId(s.id)}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-[9px] p-2 text-left transition-colors",
                      on ? "bg-brand-soft" : "hover:bg-hover"
                    )}
                  >
                    <Avatar name={s.name} initials={s.initials} color={s.color} size={30} />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <b className="truncate text-[13px] font-semibold text-ink">{s.name}</b>
                      <span className="text-[12px] text-ink-3">{s.submittedAt}</span>
                    </span>
                    <AnimatePresence>
                      {mark && (
                        <motion.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.2, ease }}>
                          <StatusTag tone="green">
                            {mark.total}/{structured.marks}
                          </StatusTag>
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </button>
                </li>
              )
            })}
          </ul>

          {current && (
            <MarkingPanel key={current.id} submission={current} canMark={canMark} onSaved={() => next(current)} />
          )}
        </div>
      )}
    </section>
  )
}

function MarkingPanel({ submission, canMark, onSaved }: { submission: Submission; canMark: boolean; onSaved: () => void }) {
  const saved = useGrading((s) => s.marks[submission.id])
  const saveMark = useGrading((s) => s.saveMark)
  const [scores, setScores] = useState<(number | null)[]>(saved?.scores ?? structured.rubric.map(() => null))
  const [feedback, setFeedback] = useState(saved?.feedback ?? "")
  const [page, setPage] = useState(1)
  const [zoom, setZoom] = useState(false)
  const [saving, setSaving] = useState(false)

  const sheet = ANSWER_SHEETS[submission.name] ?? { lines: ["(answer sheet scan)"], note: "" }
  const complete = scores.every((v) => v !== null)
  const total = scores.reduce<number>((a, v) => a + (v ?? 0), 0)
  const first = submission.name.split(" ")[0]

  async function save() {
    if (!complete) return
    setSaving(true)
    await fakeDelay(350, 600)
    const wasReleased = !!useGrading.getState().released[submission.paperId]
    saveMark(submission.id, scores as number[], feedback.trim())
    setSaving(false)
    toast.success(`${first}: ${total}/${structured.marks} saved`)
    if (!wasReleased && useGrading.getState().released[submission.paperId]) {
      toast.success("Queue marked · results released to students")
    }
    onSaved()
  }

  return (
    <>
      <div className="flex min-w-0 flex-col gap-3 bg-sunken p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
          <b className="text-ink">
            {first}’s answer sheet · page {page} of 2
          </b>
          <div className="flex items-center gap-1.5">
            <Button variant="secondary" size="icon-sm" onClick={() => setPage(1)} disabled={page === 1} aria-label="Previous page">
              <ChevronLeft aria-hidden />
            </Button>
            <Button variant="secondary" size="icon-sm" onClick={() => setPage(2)} disabled={page === 2} aria-label="Next page">
              <ChevronRight aria-hidden />
            </Button>
            <Button variant="secondary" size="icon-sm" onClick={() => setZoom((z) => !z)} aria-pressed={zoom} aria-label={zoom ? "Zoom out" : "Zoom in"}>
              {zoom ? <ZoomOut aria-hidden /> : <ZoomIn aria-hidden />}
            </Button>
          </div>
        </div>
        <div className="overflow-auto rounded-[12px] border border-line bg-surface shadow-xs" style={{ maxHeight: 340 }}>
          <div
            className={cn(
              "flex origin-top-left flex-col px-6 py-4 font-display text-[15px] leading-8 text-ink transition-transform duration-300",
              zoom && "scale-[1.35]"
            )}
            style={{ backgroundImage: "linear-gradient(transparent 31px, var(--line) 32px)", backgroundSize: "100% 32px", minHeight: 260 }}
          >
            {page === 1 ? (
              <>
                <span className="text-[12px] tracking-wide text-ink-3 uppercase">Q2</span>
                {sheet.lines.map((l) => (
                  <span key={l} className="italic">
                    {l}
                  </span>
                ))}
                {sheet.note && <span className="mt-1 font-sans text-[13px] font-semibold text-red">{sheet.note}</span>}
              </>
            ) : (
              <>
                <span className="text-[12px] tracking-wide text-ink-3 uppercase">Q3</span>
                <span className="italic text-ink-3">Question 3 is marked by Ishara in her queue.</span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3.5 border-t border-line p-4 sm:p-5 lg:border-t-0 lg:border-l">
        <b className="text-[13px] text-ink">Marking scheme</b>
        <RubricScorer rubric={structured.rubric} scores={scores} onChange={(i, v) => setScores((s) => s.map((x, j) => (j === i ? v : x)))} />
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="feedback">Feedback</Label>
          <Textarea
            id="feedback"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder={`What should ${first} do next time?`}
            className="min-h-[70px]"
          />
          <div className="flex flex-wrap gap-1">
            {FEEDBACK_SUGGESTIONS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFeedback((v) => (v.includes(f) ? v : `${v} ${f}`.trim()))}
                className="rounded-full bg-sunken px-2 py-0.5 text-[11.5px] font-medium text-ink-2 hover:bg-hover hover:text-ink"
              >
                + {f.replace(/\.$/, "")}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-line pt-3">
          <span className="text-[13px] text-ink-2" aria-live="polite">
            Total <b className="font-display text-[22px] text-ink tabular-nums">{total}</b> / {structured.marks}
          </span>
          <Button onClick={save} disabled={!canMark || !complete || saving} aria-describedby={!complete ? "rubric-hint" : undefined}>
            {saving && <Loader2 className="animate-spin" aria-hidden />}
            {saving ? "Saving…" : saved ? "Update & next" : "Save & next"}
          </Button>
        </div>
        {!complete && (
          <p id="rubric-hint" className="-mt-2 text-[12px] text-ink-3">
            Pick a mark for each part of the scheme.
          </p>
        )}
      </div>
    </>
  )
}
