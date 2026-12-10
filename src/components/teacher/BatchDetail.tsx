import { BookOpen, MapPin, Pencil, UserPlus } from "lucide-react"
import { Link } from "react-router-dom"
import { toast } from "sonner"

import { Avatar } from "@/components/shared/Avatar"
import { CodeBox } from "@/components/shared/CodeBox"
import { Segmented } from "@/components/shared/Segmented"
import { StatusTag } from "@/components/shared/StatusTag"
import { JOIN_MODE_LABEL } from "@/components/shared/status"
import { Button } from "@/components/ui/button"
import type { Batch, JoinMode } from "@/data/lms"
import { useCan } from "@/hooks/use-can"
import { ROLE_LABEL } from "@/lib/permissions"
import { cn, plural } from "@/lib/utils"
import { useCourses } from "@/store/courses"
import { useWorkspace } from "@/store/workspace"

import { batchCode, feeLabel, JOIN_MODE_HELP } from "./batch-meta"

const JOIN_OPTIONS = (["open", "approval", "invite"] as const).map((value) => ({ value, label: JOIN_MODE_LABEL[value] }))

interface BatchDetailProps {
  batch: Batch
  onEdit: () => void
  /** Heading level id so the panel can be labelled by its title. */
  titleId?: string
  className?: string
}

/** Deep header + schedule, courses, staff, join mode and class code for one batch. */
export function BatchDetail({ batch, onEdit, titleId, className }: BatchDetailProps) {
  const allCourses = useCourses((s) => s.courses)
  const allStaff = useWorkspace((s) => s.staff)
  const classCode = useWorkspace((s) => s.classCode)
  const updateBatch = useWorkspace((s) => s.updateBatch)
  const allowed = useCan()
  const canEdit = allowed("students.manage")
  const canAssign = allowed("students.assign")

  const courses = allCourses.filter((c) => c.batchIds.includes(batch.id))
  const staff = allStaff.filter((m) => batch.staffIds.includes(m.id))
  const code = batchCode(batch, classCode)

  function setJoinMode(mode: JoinMode) {
    if (mode === batch.joinMode) return
    updateBatch(batch.id, { joinMode: mode })
    toast.success(`${batch.short}: join mode set to ${JOIN_MODE_LABEL[mode]}`)
  }

  return (
    <div className={cn("flex flex-col", className)}>
      <div className="flex flex-col gap-1.5 bg-deep px-5 py-5 text-primary-foreground">
        <StatusTag tone="neutral" className="bg-deep-2 text-brand-3">
          {batch.type}
        </StatusTag>
        <h2 id={titleId} className="text-h2 text-primary-foreground">
          {batch.name}
        </h2>
        <p className="text-[13px] text-deep-ink">
          {plural(batch.students, "student")} · {feeLabel(batch.monthlyFee)}
        </p>
      </div>

      <div className="flex flex-col gap-5 p-5">
        <section aria-labelledby={`${batch.id}-sched`} className="flex flex-col gap-2">
          <h3 id={`${batch.id}-sched`} className="group-label">
            Schedule
          </h3>
          {batch.slots.length ? (
            <ul className="flex flex-col gap-2">
              {batch.slots.map((s) => (
                <li key={`${s.day}-${s.time}`} className="flex items-center gap-3">
                  <StatusTag tone="violet" className="w-11 justify-center">
                    {s.day}
                  </StatusTag>
                  <span className="flex min-w-0 flex-col">
                    <span className="text-[13px] font-semibold text-ink">{s.time}</span>
                    <span className="flex items-center gap-1 text-[12px] text-ink-3">
                      <MapPin className="size-3" aria-hidden />
                      {s.where}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[13px] text-ink-3">No class times yet. Add them with Edit.</p>
          )}
        </section>

        <section aria-labelledby={`${batch.id}-courses`} className="flex flex-col gap-2">
          <h3 id={`${batch.id}-courses`} className="group-label">
            Courses in this batch
          </h3>
          {courses.length ? (
            <ul className="flex flex-col gap-1.5">
              {courses.map((c) => (
                <li key={c.id}>
                  <Link
                    to={`/t/courses/${c.id}`}
                    className="flex items-center gap-2.5 rounded-lg bg-sunken px-3 py-2 text-[13px] transition-colors hover:bg-hover"
                  >
                    <BookOpen className="size-4 shrink-0 text-ink-3" aria-hidden />
                    <span className="min-w-0 flex-1 truncate font-semibold text-ink">{c.title}</span>
                    <span className="shrink-0 text-[12px] text-ink-3">{c.lessonsLabel.split(" · ")[0]}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[13px] text-ink-3">No courses yet. Add this batch from a course’s access settings.</p>
          )}
        </section>

        <section aria-labelledby={`${batch.id}-staff`} className="flex flex-col gap-2">
          <h3 id={`${batch.id}-staff`} className="group-label">
            Staff
          </h3>
          {staff.length ? (
            <ul className="flex flex-col gap-2">
              {staff.map((m) => (
                <li key={m.id} className="flex items-center gap-2.5">
                  <Avatar name={m.name} initials={m.initials} color={m.color} size={30} />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-[13px] font-semibold text-ink">{m.name}</span>
                    <span className="text-[12px] text-ink-3">{ROLE_LABEL[m.role]}</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[13px] text-ink-3">Only you teach this batch.</p>
          )}
        </section>

        <section aria-labelledby={`${batch.id}-join`} className="flex flex-col gap-2">
          <h3 id={`${batch.id}-join`} className="group-label">
            How students join
          </h3>
          <Segmented
            options={JOIN_OPTIONS}
            value={batch.joinMode}
            onChange={canEdit ? setJoinMode : () => toast.error("Your role can’t change how students join")}
            label="How students join"
            className="w-full [&>button]:flex-1"
          />
          <p className="text-[12.5px] text-ink-3" aria-live="polite">
            {JOIN_MODE_HELP[batch.joinMode]}
          </p>
        </section>

        <section aria-labelledby={`${batch.id}-code`} className="flex flex-col gap-2">
          <h3 id={`${batch.id}-code`} className="group-label">
            Class code
          </h3>
          <CodeBox code={code} className="w-fit" />
          <p className="text-[12.5px] text-ink-3">
            {batch.joinMode === "invite"
              ? "Hidden from students while the batch is invite only."
              : "Students type this in Join a class to find the batch."}
          </p>
        </section>

        <div className="flex gap-2">
          {canAssign ? (
            <Button asChild className="flex-1">
              <Link to={`/t/students?batch=${batch.id}`}>
                <UserPlus aria-hidden />
                Assign students
              </Link>
            </Button>
          ) : (
            <Button className="flex-1" disabled>
              <UserPlus aria-hidden />
              Assign students
            </Button>
          )}
          <Button variant="secondary" size="icon" onClick={onEdit} disabled={!canEdit} aria-label={`Edit ${batch.short}`}>
            <Pencil aria-hidden />
          </Button>
        </div>
      </div>
    </div>
  )
}
