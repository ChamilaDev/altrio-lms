import { ChevronDown, ChevronUp, GripVertical, ListTree, Plus } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { EmptyState } from "@/components/shared/EmptyState"
import { StatusTag } from "@/components/shared/StatusTag"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { Course, LessonType } from "@/data/lms"
import { ease } from "@/lib/motion"
import { cn, plural } from "@/lib/utils"

import { LESSON_TYPE_ORDER, LESSON_TYPES } from "./course-meta"

interface CurriculumTreeProps {
  course: Course
  selectedId: string | null
  onSelect: (lessonId: string) => void
  onAddLesson: (type: LessonType) => void
  onAddUnit: () => void
  onMove: (unitId: string, from: number, to: number) => void
  canEdit: boolean
}

/** Units → lessons with type icons, up/down reordering, an add-unit button and the add-lesson menu. */
export function CurriculumTree({ course, selectedId, onSelect, onAddLesson, onAddUnit, onMove, canEdit }: CurriculumTreeProps) {
  const units = course.units ?? []
  const lessonCount = units.reduce((n, u) => n + u.lessons.length, 0)
  const lastUnit = units.at(-1)

  return (
    <section aria-labelledby="curriculum-title" className="overflow-hidden rounded-xl border border-line bg-surface shadow-xs">
      <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
        <div className="flex flex-col">
          <h2 id="curriculum-title" className="text-h3 text-ink">
            Curriculum
          </h2>
          <span className="text-[12px] text-ink-3">
            {plural(lessonCount, "lesson")} · {plural(units.length, "unit")}
          </span>
        </div>
        <Button variant="secondary" size="icon-sm" onClick={onAddUnit} disabled={!canEdit} aria-label="Add unit">
          <Plus aria-hidden />
        </Button>
      </div>

      <div className="flex flex-col p-2">
        {units.length === 0 && (
          <EmptyState
            variant="plain"
            icon={ListTree}
            title="No units yet"
            description="Add a unit, then fill it with videos, notes and quizzes."
            action={
              canEdit && (
                <Button variant="soft" size="sm" onClick={onAddUnit}>
                  <Plus aria-hidden />
                  Add unit
                </Button>
              )
            }
          />
        )}

        {units.map((u) => (
          <div key={u.id} role="group" aria-labelledby={`unit-${u.id}`} className="mb-1.5 flex flex-col gap-0.5">
            <div className="flex items-center gap-2 px-2 pt-2 pb-1.5 text-[13px]">
              <b id={`unit-${u.id}`} className="flex-1 text-ink">
                {u.title}
              </b>
              <span className="text-[12px] text-ink-3 tabular-nums">{u.lessons.length}</span>
            </div>

            {u.lessons.length === 0 && (
              <p className="mx-2 rounded-lg border border-dashed border-line-2 px-3 py-2.5 text-[12.5px] text-ink-3">
                No lessons yet. Use “Add lesson” below.
              </p>
            )}

            <AnimatePresence initial={false}>
              {u.lessons.map((l, i) => {
                const meta = LESSON_TYPES[l.type]
                const on = l.id === selectedId
                return (
                  <motion.div
                    key={l.id}
                    layout="position"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.22, ease }}
                    className={cn(
                      "group/row relative flex items-center rounded-[9px] transition-colors",
                      on ? "bg-brand-soft" : "hover:bg-hover"
                    )}
                  >
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => onSelect(l.id)}
                      className="flex min-w-0 flex-1 items-center gap-2 rounded-[9px] p-2 text-left"
                    >
                      <GripVertical className="size-3.5 shrink-0 text-ink-4" aria-hidden />
                      <span className={cn("grid size-[26px] shrink-0 place-items-center rounded-[7px]", meta.tile)}>
                        <meta.icon className="size-3.5" aria-hidden />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className={cn("truncate text-[13px] text-ink", on ? "font-semibold" : "font-medium")}>{l.title}</span>
                        <span className="truncate text-[12px] text-ink-3">
                          <span className="sr-only">{meta.label}, </span>
                          {l.meta}
                        </span>
                      </span>
                      {l.draft && <StatusTag tone="amber">Draft</StatusTag>}
                    </button>
                    {canEdit && (
                      <span
                        className={cn(
                          "flex shrink-0 flex-col pr-1 opacity-0 transition-opacity group-focus-within/row:opacity-100 group-hover/row:opacity-100",
                          on && "opacity-100"
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => onMove(u.id, i, i - 1)}
                          disabled={i === 0}
                          aria-label={`Move “${l.title}” up`}
                          className="grid size-5 place-items-center rounded text-ink-3 hover:bg-surface hover:text-ink disabled:pointer-events-none disabled:opacity-30"
                        >
                          <ChevronUp className="size-3.5" aria-hidden />
                        </button>
                        <button
                          type="button"
                          onClick={() => onMove(u.id, i, i + 1)}
                          disabled={i === u.lessons.length - 1}
                          aria-label={`Move “${l.title}” down`}
                          className="grid size-5 place-items-center rounded text-ink-3 hover:bg-surface hover:text-ink disabled:pointer-events-none disabled:opacity-30"
                        >
                          <ChevronDown className="size-3.5" aria-hidden />
                        </button>
                      </span>
                    )}
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>
        ))}

        {lastUnit && (
          <div className="p-1">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="soft" className="w-full" disabled={!canEdit}>
                  <Plus aria-hidden />
                  <span className="truncate">Add lesson to {lastUnit.title.split(" · ")[0]}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="start" className="w-(--radix-dropdown-menu-trigger-width) min-w-[260px] p-1.5">
                <DropdownMenuLabel className="sr-only">Lesson type</DropdownMenuLabel>
                {LESSON_TYPE_ORDER.map((type) => {
                  const t = LESSON_TYPES[type]
                  return (
                    <DropdownMenuItem key={type} onSelect={() => onAddLesson(type)} className="items-center gap-2.5 py-2">
                      <span className={cn("grid size-7 shrink-0 place-items-center rounded-lg", t.tile)}>
                        <t.icon className="size-3.5" aria-hidden />
                      </span>
                      <span className="flex min-w-0 flex-col">
                        <span className="text-[13px] font-semibold text-ink">{t.label}</span>
                        <span className="text-[12px] text-ink-3">{t.desc}</span>
                      </span>
                    </DropdownMenuItem>
                  )
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>
    </section>
  )
}
