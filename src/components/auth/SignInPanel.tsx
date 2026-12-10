import { Wallet } from "lucide-react"
import { motion } from "motion/react"
import type * as React from "react"

import { Avatar } from "@/components/shared/Avatar"
import { ProgressBar } from "@/components/shared/ProgressBar"
import { StatusTag } from "@/components/shared/StatusTag"
import { BATCHES, DASHBOARD, DEMO_ACCOUNTS, FEES_DEC_2026, STUDENT_ME } from "@/data/lms"
import { float, rise } from "@/lib/motion"
import { cn, formatLKR } from "@/lib/utils"

const CARD = "absolute rounded-xl bg-surface text-ink shadow-[0_30px_60px_-20px_rgb(0_0_0/0.5)]"

/** Rises in once, then floats gently on a loop. The outer element handles the entrance so the two don't fight. */
function FloatingCard({
  className,
  delay,
  duration,
  floatDelay,
  children,
}: {
  className: string
  delay: number
  duration: number
  floatDelay: number
  children: React.ReactNode
}) {
  return (
    <motion.div variants={rise} custom={delay} initial="hidden" animate="show" className={cn(CARD, className)}>
      <motion.div {...float(duration, floatDelay)}>{children}</motion.div>
    </motion.div>
  )
}

/** Right-hand deep panel on /login: headline + three floating preview cards. Hidden under 1024px. */
export function SignInPanel() {
  const batch = BATCHES[0] // 2027 A/L Physics — Theory
  const live = DASHBOARD.today[0]
  const feesPct = Math.round((FEES_DEC_2026.collected / FEES_DEC_2026.expected) * 100)
  const result = STUDENT_ME.latestResult
  const student = DEMO_ACCOUNTS[1]
  const resultPct = Math.round((result.score / result.of) * 100)
  const lessons = 12

  return (
    <section
      aria-label="About Altrio LMS"
      className="relative hidden flex-col justify-center gap-9 overflow-hidden bg-deep p-12 text-primary-foreground lg:flex xl:p-16"
    >
      <div aria-hidden className="absolute -top-[140px] -right-[140px] size-[480px] rounded-full border border-brand-3/20" />
      <div aria-hidden className="absolute -top-10 -right-10 size-[280px] rounded-full border border-brand-3/20" />

      <motion.div variants={rise} custom={0.1} initial="hidden" animate="show" className="relative flex max-w-[520px] flex-col gap-3">
        <span className="self-start rounded-sm bg-deep-2 px-2 py-1 text-[12px] font-semibold text-brand-3">
          For tuition classes, institutes and schools
        </span>
        <h2 className="font-display text-[34px] leading-[1.12] font-semibold tracking-[-0.02em] xl:text-[40px]">
          Run every class, batch and paper in one workspace
        </h2>
        <p className="text-[16px] text-deep-ink">
          Add students, build courses with videos, YouTube links, notes and quizzes, track fees and attendance, and
          give your staff exactly the access they need.
        </p>
      </motion.div>

      {/* Decorative previews: the same facts are in the app, so screen readers skip them. */}
      <div aria-hidden className="relative h-[330px] max-w-[620px]">
        <FloatingCard className="top-0 left-0 w-[330px] p-[18px]" delay={0.2} duration={6} floatDelay={0}>
          <div className="flex items-center justify-between gap-2">
            <b className="text-[13px] font-semibold">{batch.name}</b>
            <StatusTag tone="green" dot>
              Live at {live.time.replace(" pm", "").replace(" am", "")}
            </StatusTag>
          </div>
          <div className="mt-3.5 flex gap-3.5">
            {[
              [batch.students, "students"],
              ["91%", "attendance"],
              [lessons, "lessons"],
            ].map(([v, l]) => (
              <div key={l} className="flex flex-col">
                <span className="text-kpi text-[26px]">{v}</span>
                <span className="text-[12px] text-ink-3">{l}</span>
              </div>
            ))}
          </div>
          <ProgressBar value={batch.progress} className="mt-3.5" />
          <span className="mt-1.5 block text-[12px] text-ink-3">Unit 5 · Electricity · {batch.progress}% covered</span>
        </FloatingCard>

        <FloatingCard className="top-[110px] right-0 w-[300px] p-4" delay={0.3} duration={7} floatDelay={1.2}>
          <div className="flex items-center gap-2.5">
            <span className="grid size-[38px] place-items-center rounded-lg bg-green-bg text-green">
              <Wallet className="size-[18px]" />
            </span>
            <div className="flex flex-col">
              <b className="text-[13px] font-semibold">December fees</b>
              <span className="text-[12px] text-ink-3">{formatLKR(FEES_DEC_2026.collected)} collected</span>
            </div>
          </div>
          <ProgressBar value={feesPct} tone="green" className="mt-3" />
          <span className="mt-1.5 block text-[12px] text-ink-3">{feesPct}% paid · 61 reminders sent</span>
        </FloatingCard>

        <FloatingCard className="top-[236px] left-[60px] w-[300px] p-3.5" delay={0.4} duration={6.5} floatDelay={0.6}>
          <div className="flex items-center gap-2.5">
            <Avatar name={student.name} initials={student.initials} color={student.color} size={34} />
            <div className="flex min-w-0 flex-1 flex-col">
              <b className="text-[13px] font-semibold">{student.name.split(" ")[0]} submitted Paper 14</b>
              <span className="text-[12px] text-ink-3">
                MCQ auto-marked · {result.score} / {result.of}
              </span>
            </div>
            <StatusTag tone="violet">{resultPct}%</StatusTag>
          </div>
        </FloatingCard>
      </div>
    </section>
  )
}
