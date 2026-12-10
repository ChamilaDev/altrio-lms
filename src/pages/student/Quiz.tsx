import { Clock, Loader2, SearchX } from "lucide-react"
import { motion } from "motion/react"
import { useEffect, useEffectEvent, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { toast } from "sonner"

import { EmptyState } from "@/components/shared/EmptyState"
import { QuestionGrid } from "@/components/student/QuestionGrid"
import { QuizQuestion } from "@/components/student/QuizQuestion"
import { QuizResult } from "@/components/student/QuizResult"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { QUIZ_RESISTANCE, STUDENT_ME } from "@/data/lms"
import { rise, stagger } from "@/lib/motion"
import { cn, fakeDelay, plural } from "@/lib/utils"
import { useLearning, type QuizAttempt } from "@/store/learning"

const QUIZ = QUIZ_RESISTANCE
const TOTAL = QUIZ.questions.length
const LIMIT = QUIZ.minutes * 60
const KEY = QUIZ.id

type Phase = "taking" | "result" | "review"

const emptyAnswers = () => Array<number | null>(TOTAL).fill(null)
const timer = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`

export default function SQuiz() {
  const { id } = useParams()
  if (id !== KEY) {
    return (
      <EmptyState
        icon={SearchX}
        title="Quiz not found"
        description="This quiz isn’t open, or the link is wrong."
        action={
          <Button asChild>
            <Link to="/s/courses/elec">Back to course</Link>
          </Button>
        }
      />
    )
  }
  return <QuizRunner />
}

function QuizRunner() {
  const record = useLearning((s) => s.recordQuizAttempt)
  const completeLesson = useLearning((s) => s.completeLesson)
  const allAttempts = useLearning((s) => s.quizAttempts)
  const attempts = allAttempts.filter((a) => a.quizId === KEY)

  // Out of attempts: open on the last result instead of a fresh quiz.
  const [last, setLast] = useState<QuizAttempt | null>(() => {
    const mine = useLearning.getState().quizAttempts.filter((a) => a.quizId === KEY)
    return mine.length >= QUIZ.attemptsAllowed ? mine[mine.length - 1] : null
  })
  const [phase, setPhase] = useState<Phase>(last ? "result" : "taking")
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<(number | null)[]>(() => last?.answers ?? emptyAnswers())
  const [checked, setChecked] = useState<Set<number>>(new Set())
  const [flagged, setFlagged] = useState<Set<number>>(new Set())
  const [left, setLeft] = useState(LIMIT)
  const [confirm, setConfirm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [streakBefore, setStreakBefore] = useState<number | null>(null)
  const streak = useLearning((s) => s.streakDays)

  const q = QUIZ.questions[index]
  const answered = answers.filter((a) => a !== null).length
  const correct = QUIZ.questions.map((x) => x.answer)

  const submit = async (auto = false) => {
    setConfirm(false)
    setSubmitting(true)
    const before = useLearning.getState().streakDays
    await fakeDelay(500, 700)
    const score = answers.reduce<number>((n, a, i) => n + (a === correct[i] ? 1 : 0), 0)
    const attempt = record({ quizId: KEY, answers, flagged: [...flagged], score, of: TOTAL, durationSec: LIMIT - left })
    completeLesson("elec", "u1l3")
    setStreakBefore(before)
    setLast(attempt)
    setSubmitting(false)
    setPhase("result")
    window.scrollTo({ top: 0, behavior: "smooth" })
    toast.success(auto ? "Time’s up. Your quiz was submitted" : "Quiz submitted", { description: `${score} / ${TOTAL} · saved to your results` })
  }

  /** One second off the clock; at zero the quiz submits itself. */
  const tick = useEffectEvent(() => {
    if (submitting) return
    if (left <= 1) {
      setLeft(0)
      void submit(true)
    } else setLeft(left - 1)
  })

  useEffect(() => {
    if (phase !== "taking") return
    const iv = window.setInterval(tick, 1000)
    return () => window.clearInterval(iv)
  }, [phase])

  const retry = () => {
    setLast(null)
    setAnswers(emptyAnswers())
    setChecked(new Set())
    setFlagged(new Set())
    setLeft(LIMIT)
    setIndex(0)
    setStreakBefore(null)
    setPhase("taking")
  }

  const go = (n: number) => setIndex(Math.max(0, Math.min(TOTAL - 1, n)))
  const toggle = (set: Set<number>, i: number) => {
    const next = new Set(set)
    if (next.has(i)) next.delete(i)
    else next.add(i)
    return next
  }

  /* ---------------- Result ---------------- */

  if (phase === "result" && last) {
    const unanswered = last.answers.filter((a) => a === null).length
    return (
      <div className="mx-auto flex w-full max-w-[1080px] flex-col gap-4">
        <QuizResult
          name={STUDENT_ME.name}
          score={last.score}
          of={last.of}
          unanswered={unanswered}
          classAvg={QUIZ.demoResult.classAvg}
          durationSec={last.durationSec}
          streak={streak}
          streakBumped={streakBefore !== null && streak > streakBefore}
          attemptsLeft={QUIZ.attemptsAllowed - attempts.length}
          backTo="/s/courses/elec?lesson=u1l3"
          onReview={() => {
            setAnswers(last.answers)
            setIndex(0)
            setPhase("review")
          }}
          onRetry={retry}
        />
      </div>
    )
  }

  /* ---------------- Taking / review ---------------- */

  const review = phase === "review"
  const revealed = review || checked.has(index)
  const warn = left <= 60 ? "red" : left <= 300 ? "amber" : "violet"

  return (
    <motion.div variants={stagger(0.06)} initial="hidden" animate="show" className="mx-auto flex w-full max-w-[1080px] flex-col gap-4.5">
      <motion.div variants={rise} className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <span className="text-[12px] text-ink-3">{QUIZ.course}</span>
          <h2 className="text-h1 text-ink">{QUIZ.title}</h2>
        </div>
        {review ? (
          <div className="flex items-center gap-2.5">
            <span className="text-[14px] text-ink-2">
              Reviewing · <b className="text-ink tabular-nums">{last?.score} / {TOTAL}</b>
            </span>
            <Button variant="secondary" onClick={() => setPhase("result")}>
              Back to result
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-2.5">
            <span
              role="timer"
              aria-label={`${Math.ceil(left / 60)} minutes left`}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[15px] transition-colors",
                warn === "red" ? "bg-red-bg text-red" : warn === "amber" ? "bg-amber-bg text-amber" : "bg-brand-soft text-brand-ink"
              )}
            >
              <Clock aria-hidden className="size-4" />
              <b className="tabular-nums">{timer(left)}</b> left
            </span>
            <Button variant="secondary" onClick={() => setConfirm(true)} disabled={submitting}>
              {submitting && <Loader2 aria-hidden className="animate-spin" />}
              Submit quiz
            </Button>
          </div>
        )}
      </motion.div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_260px]">
        <motion.div variants={rise} className="min-w-0">
          <QuizQuestion
            q={q}
            index={index}
            total={TOTAL}
            picked={answers[index]}
            revealed={revealed}
            review={review}
            flagged={flagged.has(index)}
            canCheck={!review && QUIZ.instantFeedback && answers[index] !== null && !checked.has(index)}
            onPick={(o) => setAnswers((a) => a.map((v, i) => (i === index ? o : v)))}
            onCheck={() => setChecked((c) => new Set(c).add(index))}
            onFlag={() => setFlagged((f) => toggle(f, index))}
            onPrev={() => go(index - 1)}
            onNext={() => (index === TOTAL - 1 ? (review ? setPhase("result") : setConfirm(true)) : go(index + 1))}
            lastLabel={review ? "Back to result" : "Finish"}
          />
        </motion.div>

        <motion.aside variants={rise} aria-label="Question map" className="rounded-xl border border-line bg-surface p-4.5 shadow-xs">
          <b className="text-[13px] text-ink">Questions</b>
          <QuestionGrid total={TOTAL} current={index} answers={answers} flagged={flagged} correct={review ? correct : undefined} onPick={go} />
          <div className="mt-4 flex flex-col gap-1 rounded-lg bg-sunken p-3">
            <span className="text-[12px] text-ink-3">{QUIZ.instantFeedback ? "Instant feedback is on" : "Feedback after submitting"}</span>
            <span className="text-[12px] text-ink-2">
              Your teacher allows checking each answer. Attempts: {Math.min(QUIZ.attemptsAllowed, attempts.length + (review ? 0 : 1))} of {QUIZ.attemptsAllowed}.
            </span>
          </div>
        </motion.aside>
      </div>

      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Submit the quiz?</DialogTitle>
            <DialogDescription>
              {answered === TOTAL
                ? "You’ve answered every question."
                : `${plural(TOTAL - answered, "question")} ${TOTAL - answered === 1 ? "is" : "are"} not answered and will be marked wrong.`}
              {flagged.size > 0 && ` ${plural(flagged.size, "question")} ${flagged.size === 1 ? "is" : "are"} still flagged for review.`} You have {timer(left)} left.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setConfirm(false)}>
              Keep going
            </Button>
            <Button onClick={() => void submit()} disabled={submitting}>
              {submitting && <Loader2 aria-hidden className="animate-spin" />}
              Submit quiz
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
