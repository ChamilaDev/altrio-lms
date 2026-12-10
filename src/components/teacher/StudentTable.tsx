import { ArrowRightLeft, Check, Eye, MessageSquare, MoreHorizontal, RotateCcw, TriangleAlert, UserX, X } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { Avatar } from "@/components/shared/Avatar"
import { ProgressBar } from "@/components/shared/ProgressBar"
import { BATCH_TYPE_TONE, FEE_TAG } from "@/components/shared/status"
import { StatusTag } from "@/components/shared/StatusTag"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import type { Batch, Course, Tone } from "@/data/lms"
import { ease } from "@/lib/motion"
import { cn } from "@/lib/utils"
import type { Enrollment, WorkspaceStudent } from "@/store/workspace"

export type RowAction = "view" | "move" | "sms" | "deactivate" | "reactivate" | "approve" | "decline"

interface StudentTableProps {
  students: WorkspaceStudent[]
  batches: Batch[]
  courses: Course[]
  enrollments: Enrollment[]
  selected: Set<string>
  onToggle: (id: string) => void
  onToggleAll: (checked: boolean) => void
  onAction: (action: RowAction, student: WorkspaceStudent) => void
  /** What the current role may do from the row menu. */
  can: { assign: boolean; manage: boolean; sms: boolean; approve: boolean }
  highlightId?: string | null
}

const MAX_TAGS = 3

function Tags({ student, batches, courses, enrollments }: Pick<StudentTableProps, "batches" | "courses" | "enrollments"> & { student: WorkspaceStudent }) {
  const tags: { key: string; label: string; tone: Tone; title?: string }[] = [
    ...student.batchIds.flatMap((id) => {
      const b = batches.find((x) => x.id === id)
      return b ? [{ key: b.id, label: b.short, tone: BATCH_TYPE_TONE[b.type] }] : []
    }),
    ...enrollments
      .filter((e) => e.studentId === student.id && e.kind === "course")
      .flatMap((e) => {
        const c = courses.find((x) => x.id === e.refId)
        return c ? [{ key: c.id, label: c.title, tone: "neutral" as const, title: c.title }] : []
      }),
  ]
  if (tags.length === 0) return <span className="text-[13px] text-ink-3">No batch</span>
  const shown = tags.slice(0, MAX_TAGS)
  const rest = tags.length - shown.length
  return (
    <span className="flex flex-wrap gap-1">
      {shown.map((t) => (
        <StatusTag key={t.key} tone={t.tone} title={t.title} className="max-w-[10rem]">
          <span className="truncate">{t.label}</span>
        </StatusTag>
      ))}
      {rest > 0 && (
        <Badge variant="outline" title={tags.slice(MAX_TAGS).map((x) => x.title ?? x.label).join(", ")}>
          +{rest}
          <span className="sr-only"> more</span>
        </Badge>
      )}
    </span>
  )
}

function Attendance({ value }: { value: number | null }) {
  if (value === null) return <span className="text-ink-3">—</span>
  const low = value < 75
  return (
    <b className={cn("inline-flex items-center gap-1 font-semibold tabular-nums", low ? "text-red" : "text-ink")}>
      {low && <TriangleAlert className="size-3.5" aria-hidden />}
      {value}%{low && <span className="sr-only"> (below 75%)</span>}
    </b>
  )
}

function Fee({ student }: { student: WorkspaceStudent }) {
  if (student.fee === "none")
    return (
      <span className="text-ink-3">
        —<span className="sr-only">No fee</span>
      </span>
    )
  const t = FEE_TAG[student.fee]
  return <StatusTag tone={t.tone}>{t.label}</StatusTag>
}

function Progress({ value }: { value: number }) {
  return (
    <span className="flex items-center gap-2">
      <ProgressBar value={value} label="Course progress" className="min-w-16 flex-1" />
      <span className="w-9 text-[12px] text-ink-2 tabular-nums">{value}%</span>
    </span>
  )
}

function RowMenu({ student, can, onAction }: { student: WorkspaceStudent; can: StudentTableProps["can"]; onAction: StudentTableProps["onAction"] }) {
  const pending = student.status === "pending"
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${student.name}`} className="text-ink-3">
          <MoreHorizontal aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem onSelect={() => onAction("view", student)}>
          <Eye aria-hidden />
          View profile
        </DropdownMenuItem>
        {pending && can.approve && (
          <>
            <DropdownMenuItem onSelect={() => onAction("approve", student)}>
              <Check aria-hidden />
              Approve request
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => onAction("decline", student)}>
              <X aria-hidden />
              Decline request
            </DropdownMenuItem>
          </>
        )}
        {!pending && can.assign && (
          <DropdownMenuItem onSelect={() => onAction("move", student)}>
            <ArrowRightLeft aria-hidden />
            Move to batch…
          </DropdownMenuItem>
        )}
        {can.sms && (
          <DropdownMenuItem onSelect={() => onAction("sms", student)}>
            <MessageSquare aria-hidden />
            Send SMS…
          </DropdownMenuItem>
        )}
        {!pending && can.manage && (
          <>
            <DropdownMenuSeparator />
            {student.status === "inactive" ? (
              <DropdownMenuItem onSelect={() => onAction("reactivate", student)}>
                <RotateCcw aria-hidden />
                Reactivate
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem variant="destructive" onSelect={() => onAction("deactivate", student)}>
                <UserX aria-hidden />
                Deactivate
              </DropdownMenuItem>
            )}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Fade rows in/out. Table rows skip `layout` (transforms on <tr> misplace cells); cards use it. */
const rowMotion = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.25, ease },
} as const

export function StudentTable(props: StudentTableProps) {
  const { students, selected, onToggle, onToggleAll, onAction, can, highlightId } = props
  const selectedVisible = students.filter((s) => selected.has(s.id)).length
  const allState = selectedVisible === 0 ? false : selectedVisible === students.length ? true : "indeterminate"

  return (
    <>
      {/* ≥768px: table */}
      <div className="hidden md:block">
        <Table className="min-w-[980px]">
          <TableHeader>
            <TableRow>
              <TableHead className="w-[4%]">
                <Checkbox
                  checked={allState}
                  onCheckedChange={(v) => onToggleAll(v === true)}
                  aria-label={allState === true ? "Deselect all students shown" : "Select all students shown"}
                />
              </TableHead>
              <TableHead className="w-[25%]">Student</TableHead>
              <TableHead className="w-[19%]">Batches & courses</TableHead>
              <TableHead className="w-[12%]">Phone</TableHead>
              <TableHead className="w-[13%]">Course progress</TableHead>
              <TableHead className="w-[9%]">Attendance</TableHead>
              <TableHead className="w-[7%]">Dec fee</TableHead>
              <TableHead className="w-[8%]">Last active</TableHead>
              <TableHead className="w-[3%]">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <AnimatePresence initial={false}>
              {students.map((s) => {
                const on = selected.has(s.id)
                return (
                  <motion.tr
                    key={s.id}
                    {...rowMotion}
                    data-state={on ? "selected" : undefined}
                    className={cn(
                      "transition-colors hover:bg-sunken/45 data-[state=selected]:bg-brand-soft/60",
                      highlightId === s.id && "bg-green-bg/60"
                    )}
                  >
                    <TableCell>
                      <Checkbox checked={on} onCheckedChange={() => onToggle(s.id)} aria-label={`Select ${s.name}`} />
                    </TableCell>
                    <TableHead scope="row" className="h-auto py-3 text-[14px] font-normal text-ink">
                      <span className="flex items-center gap-2.5">
                        <Avatar name={s.name} initials={s.initials} color={s.color} size={34} />
                        <span className="flex min-w-0 flex-col">
                          <b className="truncate font-semibold">{s.name}</b>
                          <span className="truncate text-[12px] text-ink-3">
                            {s.status === "pending" ? "Pending" : s.id} · {s.school}
                          </span>
                        </span>
                      </span>
                    </TableHead>
                    <TableCell>
                      <Tags student={s} {...props} />
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-ink-2 tabular-nums">{s.phone}</TableCell>
                    <TableCell>
                      <Progress value={s.progress} />
                    </TableCell>
                    <TableCell>
                      <Attendance value={s.attendance} />
                    </TableCell>
                    <TableCell>
                      <Fee student={s} />
                    </TableCell>
                    <TableCell className="text-[13px] text-ink-3">{s.lastActive}</TableCell>
                    <TableCell className="pr-3">
                      <RowMenu student={s} can={can} onAction={onAction} />
                    </TableCell>
                  </motion.tr>
                )
              })}
            </AnimatePresence>
          </TableBody>
        </Table>
      </div>

      {/* <768px: stacked cards */}
      <div className="md:hidden">
        <div className="flex items-center gap-3 border-b border-line bg-sunken px-4 py-2.5">
          <Checkbox
            id="select-all-cards"
            checked={allState}
            onCheckedChange={(v) => onToggleAll(v === true)}
          />
          <label htmlFor="select-all-cards" className="text-[12px] font-semibold text-ink-3">
            Select all shown
          </label>
        </div>
        <ul className="flex flex-col divide-y divide-line">
          <AnimatePresence initial={false}>
            {students.map((s) => {
              const on = selected.has(s.id)
              return (
                <motion.li
                  key={s.id}
                  layout
                  {...rowMotion}
                  className={cn("flex flex-col gap-3 px-4 py-3.5", on && "bg-brand-soft/60", highlightId === s.id && "bg-green-bg/60")}
                >
                  <div className="flex items-center gap-3">
                    <Checkbox checked={on} onCheckedChange={() => onToggle(s.id)} aria-label={`Select ${s.name}`} />
                    <Avatar name={s.name} initials={s.initials} color={s.color} size={36} />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <b className="truncate font-semibold text-ink">{s.name}</b>
                      <span className="truncate text-[12px] text-ink-3">
                        {s.status === "pending" ? "Pending" : s.id} · {s.school}
                      </span>
                    </div>
                    <RowMenu student={s} can={can} onAction={onAction} />
                  </div>
                  <Tags student={s} {...props} />
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-[13px]">
                    <div className="col-span-2 flex flex-col gap-1">
                      <dt className="text-[12px] text-ink-3">Course progress</dt>
                      <dd>
                        <Progress value={s.progress} />
                      </dd>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <dt className="text-[12px] text-ink-3">Attendance</dt>
                      <dd>
                        <Attendance value={s.attendance} />
                      </dd>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <dt className="text-[12px] text-ink-3">Dec fee</dt>
                      <dd>
                        <Fee student={s} />
                      </dd>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <dt className="text-[12px] text-ink-3">Phone</dt>
                      <dd className="text-ink-2 tabular-nums">{s.phone}</dd>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <dt className="text-[12px] text-ink-3">Last active</dt>
                      <dd className="text-ink-2">{s.lastActive}</dd>
                    </div>
                  </dl>
                </motion.li>
              )
            })}
          </AnimatePresence>
        </ul>
      </div>
    </>
  )
}
