import { Plus, X } from "lucide-react"
import { useId } from "react"

import { ProgressBar } from "@/components/shared/ProgressBar"
import { StatusTag } from "@/components/shared/StatusTag"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import type { Course } from "@/data/lms"
import { getCourseSettings, useCourses, type CourseSettings } from "@/store/courses"
import { cn } from "@/lib/utils"
import { useWorkspace } from "@/store/workspace"

const RULES: { value: CourseSettings["completionRule"]; label: string }[] = [
  { value: "all-lessons", label: "Finish every lesson" },
  { value: "lessons-and-quizzes", label: "Lessons + pass unit quizzes" },
  { value: "final-paper", label: "Pass the final paper" },
]

const STATUSES: { value: Course["status"]; label: string; help: string }[] = [
  { value: "published", label: "Published", help: "Students with access can open it." },
  { value: "draft", label: "Draft", help: "Only you and your staff can see it." },
  { value: "private", label: "Private", help: "Hidden from the catalog; invited students only." },
]

function accessLabel(batchIds: string[], sell: boolean) {
  if (batchIds.length && sell) return "Batches + sold separately"
  if (batchIds.length) return "Batch members"
  if (sell) return "Sold separately"
  return "Not shared yet"
}

/** Demo progress numbers: Current Electricity matches the reference, the rest are steady per course. */
function progressFor(course: Course) {
  if (course.id === "elec") return { completion: 61, quiz: 76, waiting: 14 }
  const n = [...course.id].reduce((a, c) => a + c.charCodeAt(0), 0)
  return { completion: 40 + (n % 45), quiz: 62 + (n % 27), waiting: n % 12 }
}

interface CourseSettingsPanelProps {
  course: Course
  canEdit: boolean
  onTouched: () => void
  className?: string
}

/** Right column: who can access, price, progress so far, completion and visibility. */
export function CourseSettingsPanel({ course, canEdit, onTouched, className }: CourseSettingsPanelProps) {
  const batches = useWorkspace((s) => s.batches)
  const updateCourse = useCourses((s) => s.updateCourse)
  const updateSettings = useCourses((s) => s.updateSettings)
  const settings = getCourseSettings(useCourses((s) => s.settings), course.id)
  const ids = { price: useId(), rule: useId(), pass: useId(), status: useId() }

  const inBatches = batches.filter((b) => course.batchIds.includes(b.id))
  const others = batches.filter((b) => !course.batchIds.includes(b.id))
  const progress = progressFor(course)
  const status = STATUSES.find((s) => s.value === course.status) ?? STATUSES[0]

  function setBatches(batchIds: string[]) {
    const price = settings.sellSeparately ? course.price : batchIds.length ? "included" : "free"
    updateCourse(course.id, { batchIds, price, access: accessLabel(batchIds, settings.sellSeparately) })
    onTouched()
  }

  function setSell(on: boolean) {
    updateSettings(course.id, { sellSeparately: on })
    const price = on ? (typeof course.price === "number" ? course.price : 3000) : course.batchIds.length ? "included" : "free"
    updateCourse(course.id, { price, access: accessLabel(course.batchIds, on) })
    onTouched()
  }

  return (
    <aside aria-label="Course settings" className={cn("flex flex-col gap-3.5", className)}>
      <section aria-labelledby="access-title" className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4 shadow-xs">
        <h2 id="access-title" className="text-h3 text-ink">
          Who can access
        </h2>
        <ul className="flex flex-wrap gap-1.5" aria-label="Batches with access">
          {inBatches.map((b) => (
            <li key={b.id}>
              <StatusTag tone="violet" className="pr-0.5">
                {b.short}
                <button
                  type="button"
                  disabled={!canEdit}
                  onClick={() => setBatches(course.batchIds.filter((x) => x !== b.id))}
                  aria-label={`Remove ${b.short}`}
                  className="grid size-[18px] place-items-center rounded-sm hover:bg-surface/60 disabled:hidden"
                >
                  <X className="size-3" aria-hidden />
                </button>
              </StatusTag>
            </li>
          ))}
          {inBatches.length === 0 && <li className="text-[12.5px] text-ink-3">No batches yet.</li>}
          {others.length > 0 && canEdit && (
            <li>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-[22px] px-1.5 text-[12px]">
                    <Plus aria-hidden />
                    Batch
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuLabel>Give a batch access</DropdownMenuLabel>
                  {others.map((b) => (
                    <DropdownMenuItem key={b.id} onSelect={() => setBatches([...course.batchIds, b.id])}>
                      {b.name}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </li>
          )}
        </ul>
        <label className="flex items-center justify-between gap-3 text-[13px] text-ink">
          <span>Also sell separately</span>
          <Switch checked={settings.sellSeparately} onCheckedChange={setSell} disabled={!canEdit} />
        </label>
        {settings.sellSeparately && (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={ids.price}>Price</Label>
            <div className="relative">
              <span aria-hidden className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[13px] font-semibold text-ink-3">
                LKR
              </span>
              <Input
                id={ids.price}
                inputMode="numeric"
                disabled={!canEdit}
                value={typeof course.price === "number" ? course.price.toLocaleString("en-US") : ""}
                onChange={(e) => {
                  const n = Number(e.target.value.replace(/\D/g, "").slice(0, 6))
                  updateCourse(course.id, { price: n })
                  onTouched()
                }}
                className="pl-11 tabular-nums"
                aria-describedby={`${ids.price}-hint`}
              />
            </div>
            <p id={`${ids.price}-hint`} className="text-[12px] text-ink-3">
              One-time payment for lifetime access.
            </p>
          </div>
        )}
      </section>

      <section aria-labelledby="progress-title" className="flex flex-col gap-2.5 rounded-xl border border-line bg-surface p-4 shadow-xs">
        <h2 id="progress-title" className="text-h3 text-ink">
          Progress so far
        </h2>
        {course.students > 0 ? (
          <>
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-ink-2">Avg. completion</span>
              <b className="text-ink tabular-nums">{progress.completion}%</b>
            </div>
            <ProgressBar value={progress.completion} label="Average completion" />
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-ink-2">Avg. quiz score</span>
              <b className="text-ink tabular-nums">{progress.quiz}%</b>
            </div>
            <ProgressBar value={progress.quiz} tone="teal" label="Average quiz score" />
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-ink-2">Questions waiting</span>
              <b className="text-ink tabular-nums">{progress.waiting}</b>
            </div>
          </>
        ) : (
          <p className="text-[13px] text-ink-3">No students yet. Progress shows here once a batch starts the course.</p>
        )}
      </section>

      <section aria-labelledby="completion-title" className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4 shadow-xs">
        <h2 id="completion-title" className="text-h3 text-ink">
          Completion
        </h2>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={ids.rule}>Course is complete when students</Label>
          <Select
            value={settings.completionRule}
            disabled={!canEdit}
            onValueChange={(v) => {
              updateSettings(course.id, { completionRule: v as CourseSettings["completionRule"] })
              onTouched()
            }}
          >
            <SelectTrigger id={ids.rule} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {RULES.map((r) => (
                <SelectItem key={r.value} value={r.value}>
                  {r.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <label className="flex items-center justify-between gap-3 text-[13px] text-ink">
          <span>Certificate on completion</span>
          <Switch
            checked={settings.certificate}
            disabled={!canEdit}
            onCheckedChange={(on) => {
              updateSettings(course.id, { certificate: on })
              onTouched()
            }}
          />
        </label>
        <div className="flex items-center justify-between gap-3 text-[13px]">
          <Label htmlFor={ids.pass} className="font-normal">
            Pass mark for unit quizzes
          </Label>
          <span className="flex items-center gap-1">
            <Input
              id={ids.pass}
              type="number"
              min={30}
              max={100}
              step={5}
              disabled={!canEdit}
              value={settings.passMark}
              onChange={(e) => {
                updateSettings(course.id, { passMark: Math.min(100, Math.max(0, Number(e.target.value) || 0)) })
                onTouched()
              }}
              className="h-8 w-16 px-2 text-center font-semibold tabular-nums"
            />
            <span className="text-ink-3">%</span>
          </span>
        </div>
      </section>

      <section aria-labelledby="status-title" className="flex flex-col gap-2 rounded-xl border border-line bg-surface p-4 shadow-xs">
        <h2 id="status-title" className="text-h3 text-ink">
          Visibility
        </h2>
        <Label htmlFor={ids.status} className="sr-only">
          Course status
        </Label>
        <Select
          value={course.status}
          disabled={!canEdit}
          onValueChange={(v) => {
            updateCourse(course.id, { status: v as Course["status"] })
            onTouched()
          }}
        >
          <SelectTrigger id={ids.status} className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUSES.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-[12px] text-ink-3">{status.help}</p>
      </section>
    </aside>
  )
}
