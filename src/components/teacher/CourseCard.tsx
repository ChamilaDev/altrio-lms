import { Users } from "lucide-react"
import { motion } from "motion/react"
import { Link } from "react-router-dom"

import { StatusTag } from "@/components/shared/StatusTag"
import type { Batch, Course } from "@/data/lms"
import { lift, rise } from "@/lib/motion"

import { CourseCover } from "./CourseCover"
import { priceLabel } from "./course-meta"

const MotionLink = motion.create(Link)

interface CourseCardProps {
  course: Course
  batches: Batch[]
}

/** Library card: generated cover, title, lessons, students, batch tags, access and price. Opens the builder. */
export function CourseCard({ course, batches }: CourseCardProps) {
  const inBatches = batches.filter((b) => course.batchIds.includes(b.id))
  return (
    <MotionLink
      to={`/t/courses/${course.id}`}
      variants={rise}
      {...lift}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-xs transition-colors hover:border-brand-line"
    >
      <CourseCover course={course} />
      <div className="flex flex-1 flex-col gap-2.5 p-3.5">
        <div className="flex flex-col gap-0.5">
          <h3 className="text-h3 text-ink group-hover:text-brand-ink">{course.title}</h3>
          <p className="text-[12.5px] text-ink-3">{course.lessonsLabel}</p>
        </div>
        <p className="flex items-center gap-1.5 text-[12.5px] text-ink-2">
          <Users className="size-3.5 text-ink-3" aria-hidden />
          <span className="tabular-nums">{course.students.toLocaleString("en-US")}</span> students
        </p>
        <div className="flex flex-wrap gap-1">
          {inBatches.length ? (
            inBatches.map((b) => (
              <StatusTag key={b.id} tone="neutral">
                {b.short}
              </StatusTag>
            ))
          ) : (
            <StatusTag tone="neutral">No batch</StatusTag>
          )}
        </div>
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-2.5 text-[12.5px]">
          <span className="truncate text-ink-3">{course.access}</span>
          <b className="shrink-0 font-semibold text-ink tabular-nums">{priceLabel(course.price)}</b>
        </div>
      </div>
    </MotionLink>
  )
}
