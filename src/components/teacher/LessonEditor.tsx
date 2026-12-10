import { FileText, Link2, Paperclip, Trash2, X } from "lucide-react"
import { useId, useState } from "react"
import { toast } from "sonner"

import { Segmented } from "@/components/shared/Segmented"
import { StatusTag } from "@/components/shared/StatusTag"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import type { Course, Lesson } from "@/data/lms"
import { cn, formatDate, formatTime } from "@/lib/utils"
import { getCourseSettings, useCourses, type LessonContent, type Release } from "@/store/courses"

import { LESSON_TYPES, releaseHelp, releaseKind, type ReleaseKind } from "./course-meta"
import { McqEditor, UploadField, YouTubeField } from "./LessonTypeFields"

const RELEASE_OPTIONS = [
  { value: "now", label: "Now" },
  { value: "scheduled", label: "Scheduled" },
  { value: "after", label: "After previous" },
] as const

/** Demo dates stay in December 2026 – January 2027. */
const DATE_MIN = "2026-12-10T00:00"
const DATE_MAX = "2027-01-31T23:59"
const DEFAULT_DATE = "2026-12-17T18:00"

const PLATFORMS = ["Zoom", "Google Meet", "Main hall (in person)", "Main hall + Zoom"]

const EMPTY: LessonContent = {}

interface LessonEditorProps {
  course: Course
  lesson: Lesson
  unitTitle: string
  canEdit: boolean
  /** Called after any change, so the page can show unsaved changes. */
  onTouched: () => void
  onDelete: () => void
}

/** Centre panel: title, a body that changes by lesson type, notes, attachments, release and lesson switches. */
export function LessonEditor({ course, lesson, unitTitle, canEdit, onTouched, onDelete }: LessonEditorProps) {
  const updateLesson = useCourses((s) => s.updateLesson)
  const updateContent = useCourses((s) => s.updateContent)
  const setRelease = useCourses((s) => s.setRelease)
  const updateSettings = useCourses((s) => s.updateSettings)
  const content = useCourses((s) => s.content[lesson.id]) ?? EMPTY
  const settings = getCourseSettings(useCourses((s) => s.settings), course.id)

  const meta = LESSON_TYPES[lesson.type]
  const ids = { title: useId(), notes: useId(), date: useId(), body: useId(), where: useId(), when: useId(), link: useId() }
  const [linkOpen, setLinkOpen] = useState(false)
  const [link, setLink] = useState("")

  const kind = releaseKind(lesson.release)
  const scheduledDate = typeof lesson.release === "object" ? lesson.release.date : DEFAULT_DATE

  const patchLesson = (patch: Partial<Lesson>) => {
    updateLesson(course.id, lesson.id, patch)
    onTouched()
  }
  const patchContent = (patch: Partial<LessonContent>) => {
    updateContent(lesson.id, patch)
    onTouched()
  }
  const release = (r: Release) => {
    setRelease(course.id, lesson.id, r)
    onTouched()
  }

  function pickRelease(k: ReleaseKind) {
    if (k === "now") release("now")
    else if (k === "after") release("afterPrevious")
    else release({ date: scheduledDate })
  }

  function addAttachment(name: string) {
    const clean = name.trim()
    if (!clean) return
    patchContent({ attachments: [...(content.attachments ?? []), clean] })
    toast.success(`${clean} attached`)
  }

  const questions = content.questions ?? []
  const isQuiz = lesson.type === "quiz" || lesson.type === "paper"

  return (
    <section aria-labelledby="editor-title" className="@container overflow-hidden rounded-xl border border-line bg-surface shadow-xs">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className={cn("grid size-8 shrink-0 place-items-center rounded-[9px]", meta.tile)}>
            <meta.icon className="size-4" aria-hidden />
          </span>
          <div className="flex min-w-0 flex-col">
            <h2 id="editor-title" className="truncate text-h3 text-ink">
              {lesson.title || "Untitled lesson"}
            </h2>
            <span className="truncate text-[12px] text-ink-3">
              {meta.label} · {unitTitle}
            </span>
          </div>
          {lesson.draft && <StatusTag tone="amber">Draft</StatusTag>}
        </div>
        <Button variant="ghost" size="icon" onClick={onDelete} disabled={!canEdit} aria-label={`Delete lesson “${lesson.title}”`}>
          <Trash2 aria-hidden />
        </Button>
      </div>

      <div className="flex flex-col gap-5 p-4 sm:p-5">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={ids.title}>Lesson title</Label>
          <Input
            id={ids.title}
            value={lesson.title}
            disabled={!canEdit}
            maxLength={90}
            onChange={(e) => patchLesson({ title: e.target.value })}
            aria-invalid={!lesson.title.trim()}
            aria-describedby={!lesson.title.trim() ? `${ids.title}-err` : undefined}
          />
          {!lesson.title.trim() && (
            <p id={`${ids.title}-err`} className="text-[12.5px] font-medium text-red">
              Give the lesson a title so students can find it.
            </p>
          )}
        </div>

        {lesson.type === "youtube" && (
          <YouTubeField
            url={lesson.youtubeUrl ?? ""}
            title={lesson.title}
            disabled={!canEdit}
            onSave={(url) => patchLesson({ youtubeUrl: url, meta: lesson.draft ? lesson.meta : "YouTube · 9 min" })}
          />
        )}

        {lesson.type === "video" && (
          <UploadField kind="video" file={content.file} disabled={!canEdit} onUploaded={(file) => patchContent({ file })} />
        )}

        {(lesson.type === "pdf" || lesson.type === "assignment" || lesson.type === "paper") && (
          <div className="flex flex-col gap-1.5">
            <span className="text-[13px] font-semibold text-ink">
              {lesson.type === "assignment" ? "Question sheet" : lesson.type === "paper" ? "Paper + marking scheme" : "Notes file"}
            </span>
            <UploadField
              kind="document"
              file={content.file}
              downloadable={content.downloadable}
              disabled={!canEdit}
              onUploaded={(file) => patchContent({ file })}
              onDownloadableChange={(on) => patchContent({ downloadable: on })}
            />
          </div>
        )}

        {isQuiz && (
          <McqEditor
            questions={questions}
            timeLimit={content.timeLimit ?? 30}
            disabled={!canEdit}
            onChange={(qs) => patchContent({ questions: qs })}
            onTimeLimitChange={(m) => patchContent({ timeLimit: m })}
          />
        )}

        {lesson.type === "live" && (
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={ids.when}>Starts</Label>
              <Input
                id={ids.when}
                type="datetime-local"
                min={DATE_MIN}
                max={DATE_MAX}
                disabled={!canEdit}
                defaultValue="2026-12-17T16:00"
                onChange={(e) => {
                  if (!e.target.value) return
                  patchLesson({ meta: `Live · ${formatDate(e.target.value)}, ${formatTime(e.target.value)}` })
                }}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={ids.where}>Where</Label>
              <Select value={content.where ?? "Zoom"} onValueChange={(v) => patchContent({ where: v })} disabled={!canEdit}>
                <SelectTrigger id={ids.where} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PLATFORMS.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <p className="text-[12.5px] text-ink-3 sm:col-span-2">
              Students get a reminder 30 minutes before. Attendance is taken automatically for online joins.
            </p>
          </div>
        )}

        {lesson.type === "text" && (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={ids.body}>Lesson page</Label>
            <Textarea
              id={ids.body}
              value={content.body ?? ""}
              disabled={!canEdit}
              onChange={(e) => patchContent({ body: e.target.value })}
              placeholder="Write the lesson. Paste images straight in when the editor goes live."
              className="min-h-40"
            />
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <Label htmlFor={ids.notes}>Notes for students</Label>
          <Textarea
            id={ids.notes}
            value={content.notes ?? ""}
            disabled={!canEdit}
            onChange={(e) => patchContent({ notes: e.target.value })}
            placeholder="What should students do with this lesson?"
            className="min-h-[92px]"
          />
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-semibold text-ink" id={`${ids.link}-label`}>
            Attachments
          </span>
          <ul className="flex flex-wrap gap-2" aria-labelledby={`${ids.link}-label`}>
            {(content.attachments ?? []).map((a, i) => (
              <li key={`${a}-${i}`} className="inline-flex h-8 items-center gap-1.5 rounded-sm bg-sunken pr-1 pl-2.5 text-[12.5px] font-semibold text-ink-2">
                {/^https?:/.test(a) ? <Link2 className="size-3.5" aria-hidden /> : <FileText className="size-3.5" aria-hidden />}
                <span className="max-w-[14rem] truncate">{a}</span>
                <button
                  type="button"
                  disabled={!canEdit}
                  onClick={() => patchContent({ attachments: content.attachments?.filter((_, j) => j !== i) })}
                  aria-label={`Remove ${a}`}
                  className="grid size-6 place-items-center rounded text-ink-3 hover:bg-hover hover:text-ink"
                >
                  <X className="size-3.5" aria-hidden />
                </button>
              </li>
            ))}
            <li>
              <Popover open={linkOpen} onOpenChange={setLinkOpen}>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-8 border border-dashed border-line-2" disabled={!canEdit}>
                    <Paperclip aria-hidden />
                    Add file or link
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="start" className="w-[300px]">
                  <form
                    className="flex flex-col gap-2.5"
                    onSubmit={(e) => {
                      e.preventDefault()
                      addAttachment(link)
                      setLink("")
                      setLinkOpen(false)
                    }}
                  >
                    <Label htmlFor={ids.link}>Link or file name</Label>
                    <Input id={ids.link} value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://… or Worksheet.pdf" autoFocus />
                    <div className="flex items-center justify-between gap-2">
                      <label className="cursor-pointer text-[12.5px] font-semibold text-brand-ink hover:underline">
                        Upload a file
                        <input
                          type="file"
                          className="sr-only"
                          onChange={(e) => {
                            const f = e.target.files?.[0]
                            if (f) addAttachment(f.name)
                            e.target.value = ""
                            setLinkOpen(false)
                          }}
                        />
                      </label>
                      <Button type="submit" size="sm" disabled={!link.trim()}>
                        Add
                      </Button>
                    </div>
                  </form>
                </PopoverContent>
              </Popover>
            </li>
          </ul>
        </div>

        <div className="grid gap-5 border-t border-line pt-4 @xl:grid-cols-2">
          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-semibold text-ink">Release</span>
            <Segmented options={RELEASE_OPTIONS} value={kind} onChange={canEdit ? pickRelease : () => {}} label="Release" className="self-start" />
            {kind === "scheduled" && (
              <div className="flex flex-col gap-1">
                <Label htmlFor={ids.date} className="sr-only">
                  Opens on
                </Label>
                <Input
                  id={ids.date}
                  type="datetime-local"
                  min={DATE_MIN}
                  max={DATE_MAX}
                  value={scheduledDate}
                  disabled={!canEdit}
                  onChange={(e) => e.target.value && release({ date: e.target.value })}
                  className="w-full max-w-[260px]"
                />
              </div>
            )}
            <p className="text-[12.5px] text-ink-3" aria-live="polite">
              {releaseHelp(lesson.release)}
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <label className="flex items-center justify-between gap-3 text-[13px] text-ink">
              <span>Student comments &amp; Q&amp;A</span>
              <Switch
                checked={settings.allowComments}
                disabled={!canEdit}
                onCheckedChange={(on) => {
                  updateSettings(course.id, { allowComments: on })
                  onTouched()
                }}
              />
            </label>
            <label className="flex items-center justify-between gap-3 text-[13px] text-ink">
              <span>Must finish to unlock next lesson</span>
              <Switch
                checked={settings.lockNextUntilDone}
                disabled={!canEdit}
                onCheckedChange={(on) => {
                  updateSettings(course.id, { lockNextUntilDone: on })
                  onTouched()
                }}
              />
            </label>
            <p className="text-[12px] text-ink-3">These apply to every lesson in this course.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
