import { BookOpen, CirclePlay, FileText, ListChecks, Plus, Search, SquarePlay, type LucideIcon } from "lucide-react"
import { motion } from "motion/react"
import { useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"

import { ChipGroup } from "@/components/shared/ChipGroup"
import { EmptyState } from "@/components/shared/EmptyState"
import { PageHeader } from "@/components/shared/PageHeader"
import { TONE_TILE } from "@/components/shared/status"
import { CourseCard } from "@/components/teacher/CourseCard"
import { NewCourseDialog } from "@/components/teacher/NewCourseDialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Course, Tone } from "@/data/lms"
import { useCan } from "@/hooks/use-can"
import { rise, stagger } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { useCourses } from "@/store/courses"
import { useWorkspace } from "@/store/workspace"

type StatusFilter = "all" | Course["status"]

export default function TCourses() {
  const courses = useCourses((s) => s.courses)
  const stats = useCourses((s) => s.libraryStats)
  const batches = useWorkspace((s) => s.batches)
  const allowed = useCan()
  const canCreate = allowed("courses.edit")
  const [params, setParams] = useSearchParams()

  const [status, setStatus] = useState<StatusFilter>("all")
  const [query, setQuery] = useState("")
  const [newOpen, setNewOpen] = useState(false)

  const statCards: { icon: LucideIcon; tone: Tone; value: number; caption: string }[] = [
    { icon: SquarePlay, tone: "violet", value: stats.videos, caption: "videos · 31.2 GB" },
    { icon: CirclePlay, tone: "red", value: stats.youtubeLinks, caption: "YouTube links" },
    { icon: FileText, tone: "blue", value: stats.pdfs, caption: "notes & PDFs" },
    { icon: ListChecks, tone: "green", value: stats.questions, caption: "questions in the bank" },
  ]

  const chips = useMemo(() => {
    const count = (s: Course["status"]) => courses.filter((c) => c.status === s).length
    return [
      { value: "all" as StatusFilter, label: "All", count: courses.length },
      { value: "published" as StatusFilter, label: "Published", count: count("published") },
      { value: "draft" as StatusFilter, label: "Drafts", count: count("draft") },
      { value: "private" as StatusFilter, label: "Private", count: count("private") },
    ]
  }, [courses])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return courses.filter(
      (c) => (status === "all" || c.status === status) && (!q || `${c.title} ${c.level}`.toLowerCase().includes(q))
    )
  }, [courses, status, query])

  // "New course" from the Create menu arrives as ?new=1
  const newFromUrl = params.get("new") === "1" && canCreate
  const dialogOpen = newOpen || newFromUrl
  const onNewOpenChange = (open: boolean) => {
    setNewOpen(open)
    if (!open && params.has("new")) setParams((p) => (p.delete("new"), p), { replace: true })
  }
  const createCourse = () => setNewOpen(true)

  return (
    <motion.div variants={stagger(0.06)} initial="hidden" animate="show" className="flex flex-col gap-5">
      <PageHeader
        title="Courses"
        description="Build once, then add a course to any batch or sell it on its own."
        actions={
          <Button onClick={createCourse} disabled={!canCreate}>
            <Plus aria-hidden />
            New course
          </Button>
        }
      />

      <motion.ul variants={stagger()} aria-label="Content library" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {statCards.map((s) => (
          <motion.li
            key={s.caption}
            variants={rise}
            className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3.5 shadow-xs"
          >
            <span className={cn("grid size-10 shrink-0 place-items-center rounded-[10px]", TONE_TILE[s.tone])}>
              <s.icon className="size-[18px]" aria-hidden />
            </span>
            <span className="flex min-w-0 flex-col">
              <b className="font-display text-[20px] leading-tight font-bold text-ink tabular-nums">{s.value.toLocaleString("en-US")}</b>
              <span className="truncate text-[12.5px] text-ink-3">{s.caption}</span>
            </span>
          </motion.li>
        ))}
      </motion.ul>

      <motion.div variants={rise} className="flex flex-wrap items-center justify-between gap-3">
        <ChipGroup options={chips} value={status} onChange={setStatus} label="Course status" />
        <div className="relative w-full sm:w-[260px]">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-3" aria-hidden />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses"
            aria-label="Search courses"
            className="pl-9"
          />
        </div>
      </motion.div>

      {visible.length ? (
        <motion.ul
          key={status}
          variants={stagger()}
          initial="hidden"
          animate="show"
          aria-label="Courses"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {visible.map((c) => (
            <li key={c.id}>
              <CourseCard course={c} batches={batches} />
            </li>
          ))}
        </motion.ul>
      ) : (
        <EmptyState
          icon={BookOpen}
          title={query ? `No courses match “${query.trim()}”` : "No courses here yet"}
          description={query ? "Try a different word, or clear the search." : "Start a course and add videos, notes and quizzes."}
          action={
            query ? (
              <Button variant="secondary" onClick={() => setQuery("")}>
                Clear search
              </Button>
            ) : (
              canCreate && (
                <Button onClick={createCourse}>
                  <Plus aria-hidden />
                  New course
                </Button>
              )
            )
          }
        />
      )}

      <NewCourseDialog open={dialogOpen} onOpenChange={onNewOpenChange} />
    </motion.div>
  )
}
