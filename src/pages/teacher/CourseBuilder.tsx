import { BookX, Check, ChevronRight, Eye, Loader2, Lock, MousePointerClick, Save } from "lucide-react"
import { motion } from "motion/react"
import { useState } from "react"
import { Link, useParams } from "react-router-dom"
import { toast } from "sonner"

import { EmptyState } from "@/components/shared/EmptyState"
import { StatusTag } from "@/components/shared/StatusTag"
import { COURSE_STATUS_TAG } from "@/components/shared/status"
import { CourseSettingsPanel } from "@/components/teacher/CourseSettingsPanel"
import { CurriculumTree } from "@/components/teacher/CurriculumTree"
import { LESSON_TYPES, publishedMeta, releaseKind } from "@/components/teacher/course-meta"
import { LessonEditor } from "@/components/teacher/LessonEditor"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import type { Course, LessonType } from "@/data/lms"
import { useCan } from "@/hooks/use-can"
import { rise, stagger } from "@/lib/motion"
import { cn, fakeDelay, formatDate, plural } from "@/lib/utils"
import { getCourseSettings, useCourses } from "@/store/courses"

export default function TCourseBuilder() {
  const { id = "" } = useParams()
  const course = useCourses((s) => s.courses.find((c) => c.id === id))

  if (!course) {
    return (
      <EmptyState
        icon={BookX}
        title="Course not found"
        description="It may have been deleted, or the link is wrong."
        action={
          <Button asChild>
            <Link to="/t/courses">Back to courses</Link>
          </Button>
        }
      />
    )
  }
  // remount per course so selection and unsaved state start fresh
  return <Builder key={course.id} course={course} />
}

function Builder({ course }: { course: Course }) {
  const addLesson = useCourses((s) => s.addLesson)
  const addUnit = useCourses((s) => s.addUnit)
  const removeLesson = useCourses((s) => s.removeLesson)
  const moveLesson = useCourses((s) => s.moveLesson)
  const updateLesson = useCourses((s) => s.updateLesson)
  const allowed = useCan()
  const canEdit = allowed("courses.edit")

  const units = course.units ?? []
  const lessons = units.flatMap((u) => u.lessons.map((l) => ({ lesson: l, unit: u })))
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const current = lessons.find((x) => x.lesson.id === selectedId) ?? lessons[0] ?? null

  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [justSaved, setJustSaved] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const touch = () => {
    setDirty(true)
    setJustSaved(false)
  }

  const status = COURSE_STATUS_TAG[course.status]
  const drafts = lessons.filter((x) => x.lesson.draft).length

  function handleAddLesson(type: LessonType) {
    const unit = units.at(-1) ?? addUnit(course.id, "Unit 1")
    const meta = LESSON_TYPES[type]
    const lesson = addLesson(course.id, unit.id, { title: `New ${meta.noun}`, type, meta: meta.label, draft: true })
    setSelectedId(lesson.id)
    touch()
    toast.success(`New ${meta.noun} added to ${unit.title.split(" · ")[0]}`)
  }

  function handleAddUnit() {
    const unit = addUnit(course.id, `Unit ${units.length + 1} · New unit`)
    touch()
    toast.success(`${unit.title.split(" · ")[0]} added`)
  }

  function handleDelete() {
    if (!current) return
    const { lesson } = current
    const index = lessons.findIndex((x) => x.lesson.id === lesson.id)
    const next = lessons[index + 1] ?? lessons[index - 1]
    removeLesson(course.id, lesson.id)
    setSelectedId(next?.lesson.id ?? null)
    touch()
    toast(`“${lesson.title}” deleted`)
  }

  async function save() {
    setSaving(true)
    await fakeDelay(500, 800)
    // saving publishes draft lessons
    const content = useCourses.getState().content
    for (const { lesson } of lessons) {
      if (lesson.draft) updateLesson(course.id, lesson.id, { draft: false, meta: publishedMeta(lesson, content[lesson.id]) })
    }
    setSaving(false)
    setDirty(false)
    setJustSaved(true)
    toast.success(course.status === "published" ? "Changes saved · students see them now" : "Changes saved · publish the course when it’s ready")
  }

  return (
    <motion.div variants={stagger(0.06)} initial="hidden" animate="show" className="flex flex-col gap-5">
      <motion.div variants={rise} className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1.5">
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center gap-1 text-[13px] text-ink-3">
              <li>
                <Link to="/t/courses" className="rounded hover:text-brand-ink hover:underline">
                  Courses
                </Link>
              </li>
              <li aria-hidden>
                <ChevronRight className="size-3.5" />
              </li>
              <li aria-current="page" className="truncate text-ink-2">
                {course.title}
              </li>
            </ol>
          </nav>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-h1 text-ink">{course.title}</h2>
            <StatusTag tone={status.tone} dot>
              {status.label}
            </StatusTag>
            {/weekly/i.test(course.lessonsLabel) && <StatusTag tone="neutral">Weekly drip · Thursdays</StatusTag>}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" onClick={() => setPreviewOpen(true)}>
            <Eye aria-hidden />
            Preview as student
          </Button>
          <Button onClick={save} disabled={!canEdit || saving} aria-describedby="save-state">
            {saving ? <Loader2 className="animate-spin" aria-hidden /> : justSaved ? <Check aria-hidden /> : <Save aria-hidden />}
            {saving ? "Saving…" : justSaved ? "Saved" : "Save changes"}
          </Button>
          <span id="save-state" className="sr-only" aria-live="polite">
            {dirty ? "You have unsaved changes" : justSaved ? "All changes saved" : ""}
          </span>
        </div>
      </motion.div>

      {(dirty || drafts > 0) && !saving && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="-mt-2 text-[12.5px] text-ink-3"
        >
          {dirty ? "Unsaved changes." : ""} {drafts > 0 && `${plural(drafts, "draft lesson")} will go live when you save.`}
        </motion.p>
      )}

      <div className="grid items-start gap-[18px] lg:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[320px_minmax(0,1fr)_280px]">
        <motion.div variants={rise} className="lg:sticky lg:top-[84px]">
          <CurriculumTree
            course={course}
            selectedId={current?.lesson.id ?? null}
            onSelect={(lessonId) => {
              setSelectedId(lessonId)
              // on phones the editor sits under the curriculum: bring it into view
              if (window.matchMedia("(max-width: 1023px)").matches)
                requestAnimationFrame(() => document.getElementById("editor-title")?.scrollIntoView({ behavior: "smooth", block: "start" }))
            }}
            onAddLesson={handleAddLesson}
            onAddUnit={handleAddUnit}
            onMove={(unitId, from, to) => {
              moveLesson(course.id, unitId, from, to)
              touch()
            }}
            canEdit={canEdit}
          />
        </motion.div>

        <motion.div variants={rise} className="min-w-0">
          {current ? (
            <LessonEditor
              key={current.lesson.id}
              course={course}
              lesson={current.lesson}
              unitTitle={current.unit.title}
              canEdit={canEdit}
              onTouched={touch}
              onDelete={handleDelete}
            />
          ) : (
            <EmptyState
              icon={MousePointerClick}
              title="No lessons yet"
              description="Use “Add lesson” in the curriculum to add a video, YouTube link, notes or a quiz."
            />
          )}
        </motion.div>

        <motion.div variants={rise} className="lg:col-span-2 xl:col-span-1">
          <CourseSettingsPanel
            course={course}
            canEdit={canEdit}
            onTouched={touch}
            className="grid gap-3.5 md:grid-cols-2 xl:flex xl:flex-col"
          />
        </motion.div>
      </div>

      <StudentPreview course={course} open={previewOpen} onOpenChange={setPreviewOpen} />
    </motion.div>
  )
}

/** What a student in the course sees: drafts hidden, scheduled and locked lessons marked. */
function StudentPreview({ course, open, onOpenChange }: { course: Course; open: boolean; onOpenChange: (o: boolean) => void }) {
  const settings = getCourseSettings(useCourses((s) => s.settings), course.id)
  const units = course.units ?? []

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full gap-0 overflow-y-auto p-0 sm:max-w-[400px]">
        <SheetHeader className="border-b border-line">
          <SheetTitle>Student view</SheetTitle>
          <SheetDescription>{course.title} as a student in the course sees it. Drafts are hidden.</SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-4 p-4">
          {units.length === 0 && <p className="text-[13px] text-ink-3">Nothing to show yet.</p>}
          {units.map((u) => {
            const visible = u.lessons.filter((l) => !l.draft)
            return (
              <section key={u.id} aria-label={u.title} className="flex flex-col gap-1">
                <h3 className="group-label px-1">{u.title}</h3>
                {visible.length === 0 && <p className="px-1 text-[12.5px] text-ink-3">No published lessons.</p>}
                <ul className="flex flex-col gap-1">
                  {visible.map((l, i) => {
                    const t = LESSON_TYPES[l.type]
                    const kind = releaseKind(l.release)
                    const locked = kind === "scheduled" || (kind === "after" && i > 0) || (settings.lockNextUntilDone && i > 0)
                    const note =
                      kind === "scheduled" && typeof l.release === "object"
                        ? `Opens ${formatDate(l.release.date)}`
                        : locked
                          ? "Unlocks after the previous lesson"
                          : l.meta
                    return (
                      <li key={l.id} className={cn("flex items-center gap-2.5 rounded-lg p-2", locked ? "opacity-70" : "bg-sunken")}>
                        <span className={cn("grid size-7 shrink-0 place-items-center rounded-lg", t.tile)}>
                          <t.icon className="size-3.5" aria-hidden />
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="truncate text-[13px] font-semibold text-ink">{l.title}</span>
                          <span className="truncate text-[12px] text-ink-3">{note}</span>
                        </span>
                        {locked && <Lock className="size-3.5 shrink-0 text-ink-3" aria-label="Locked" />}
                      </li>
                    )
                  })}
                </ul>
              </section>
            )
          })}
        </div>
      </SheetContent>
    </Sheet>
  )
}
