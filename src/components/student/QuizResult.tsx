import { ArrowRight, Flame, RotateCcw } from "lucide-react"
import { motion } from "motion/react"
import { Link } from "react-router-dom"

import { StatusTag } from "@/components/shared/StatusTag"
import { Button } from "@/components/ui/button"
import { rise } from "@/lib/motion"

import { ResultRing } from "./ResultRing"

interface QuizResultProps {
  name: string
  score: number
  of: number
  unanswered: number
  classAvg: number
  durationSec: number
  streak: number
  streakBumped: boolean
  attemptsLeft: number
  backTo: string
  onReview: () => void
  onRetry: () => void
}

const minSec = (sec: number) => `${Math.floor(sec / 60)} min ${sec % 60} s`

/** Score ring, headline and next steps after a quiz is submitted. */
export function QuizResult({ name, score, of, unanswered, classAvg, durationSec, streak, streakBumped, attemptsLeft, backTo, onReview, onRetry }: QuizResultProps) {
  const pct = Math.round((score / of) * 100)
  const first = name.split(" ")[0]
  const title = pct >= 70 ? `Nice work, ${first}` : pct >= 50 ? `Good effort, ${first}` : `Keep practising, ${first}`
  const vsAvg = pct > classAvg ? `above the class average of ${classAvg}%` : pct === classAvg ? `right on the class average of ${classAvg}%` : `below the class average of ${classAvg}%`
  const wrong = of - score - unanswered

  return (
    <motion.section
      variants={rise}
      initial="hidden"
      animate="show"
      aria-labelledby="result-title"
      className="flex flex-col items-center gap-3.5 rounded-xl border border-line bg-[linear-gradient(180deg,var(--brand-soft),var(--surface)_60%)] px-6 py-10 text-center shadow-xs"
    >
      <ResultRing score={score} of={of} size={140} stroke={14} track="var(--surface)" label={`${score}/${of}`} labelClassName="text-[30px]" />
      <h2 id="result-title" className="text-h1 text-ink">
        {title}
      </h2>
      <p className="max-w-[460px] text-ink-2">
        You scored {pct}%, {vsAvg}.{" "}
        {streakBumped ? (
          <>
            Your streak is now <b className="text-ink">{streak} days</b>.
          </>
        ) : (
          <>You’re on a {streak}-day streak.</>
        )}
      </p>
      <div className="flex flex-wrap justify-center gap-2.5">
        <StatusTag tone="green">{score} correct</StatusTag>
        <StatusTag tone="red">{wrong} wrong</StatusTag>
        {unanswered > 0 && <StatusTag tone="amber">{unanswered} not answered</StatusTag>}
        <StatusTag tone="neutral">{minSec(durationSec)}</StatusTag>
        {streakBumped && (
          <StatusTag tone="amber">
            <Flame aria-hidden className="size-3" />
            Streak +1
          </StatusTag>
        )}
      </div>
      <div className="mt-2 flex flex-wrap justify-center gap-2.5">
        <Button variant="secondary" onClick={onReview}>
          Review answers
        </Button>
        {attemptsLeft > 0 && (
          <Button variant="secondary" onClick={onRetry}>
            <RotateCcw aria-hidden />
            Try again ({attemptsLeft} left)
          </Button>
        )}
        <Button asChild>
          <Link to={backTo}>
            Back to course
            <ArrowRight aria-hidden />
          </Link>
        </Button>
      </div>
    </motion.section>
  )
}
