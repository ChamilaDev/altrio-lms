import { StatusTag } from "@/components/shared/StatusTag"
import { COURSE_STATUS_TAG } from "@/components/shared/status"
import type { Course } from "@/data/lms"
import { cn } from "@/lib/utils"

interface CourseCoverProps {
  course: Course
  className?: string
  /** Show the level and status tags (cards); hide them for small thumbnails. */
  tags?: boolean
}

/** Generated cover: the course's cover colour pair and glyph from data, with level + status tags. */
export function CourseCover({ course, className, tags = true }: CourseCoverProps) {
  const status = COURSE_STATUS_TAG[course.status]
  return (
    <div
      className={cn("relative flex h-[120px] flex-col justify-between overflow-hidden p-3", className)}
      // cover colours come from data (lms.ts)
      style={{ backgroundColor: course.cover.bg, color: course.cover.fg }}
    >
      {tags && (
        <div className="relative flex items-start justify-between gap-2">
          <span className="inline-flex h-[22px] items-center rounded-sm bg-surface/20 px-2 text-[12px] font-semibold text-current backdrop-blur-sm">
            {course.level}
          </span>
          <StatusTag tone={status.tone} dot>
            {status.label}
          </StatusTag>
        </div>
      )}
      <span aria-hidden className="relative self-end font-display text-[30px] leading-none font-bold opacity-90">
        {course.glyph}
      </span>
      {/* soft ring decoration, drawn in the cover's own foreground colour */}
      <span aria-hidden className="pointer-events-none absolute -bottom-10 -left-8 size-32 rounded-full border-[14px] border-current opacity-10" />
    </div>
  )
}
