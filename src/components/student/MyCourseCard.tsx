import { motion } from "motion/react"
import { Link } from "react-router-dom"

import { ProgressBar } from "@/components/shared/ProgressBar"
import { lift, rise } from "@/lib/motion"

export interface MyCourse {
  id: string
  title: string
  workspace: string
  glyph: string
  next: string
  progress: number
  /** CSS background from data (a gradient or a colour). */
  cover: string
  coverFg?: string
  to: string
}

const MotionLink = motion.create(Link)

/** Course tile: cover with workspace tag + glyph, title, next lesson and progress. */
export function MyCourseCard({ course }: { course: MyCourse }) {
  const done = course.progress >= 100
  return (
    <MotionLink
      to={course.to}
      variants={rise}
      {...lift}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-xs transition-colors hover:border-brand-line"
    >
      <div
        className="relative h-[92px] p-3.5"
        // cover colours come from data (lms.ts)
        style={{ background: course.cover, color: course.coverFg ?? "var(--primary-foreground)" }}
      >
        <span className="inline-flex h-[22px] items-center rounded-sm bg-surface/90 px-2 text-[12px] font-semibold text-ink">{course.workspace}</span>
        <span aria-hidden className="absolute right-4 bottom-2 font-display text-[34px] leading-none font-bold opacity-90">
          {course.glyph}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3.5">
        <h4 className="font-display text-[16px] font-semibold text-ink group-hover:text-brand-ink">{course.title}</h4>
        <p className="text-[12.5px] text-ink-3">{done || /^Next:|ready/i.test(course.next) ? course.next : `Next: ${course.next}`}</p>
        <div className="mt-auto flex items-center gap-2.5">
          <ProgressBar value={course.progress} tone={done ? "green" : "brand"} label={`${course.title}: ${course.progress}% done`} className="flex-1" />
          <b className="text-[12px] text-ink tabular-nums">{course.progress}%</b>
        </div>
      </div>
    </MotionLink>
  )
}
