import type * as React from "react"

import { Avatar } from "@/components/shared/Avatar"
import { ProgressBar } from "@/components/shared/ProgressBar"
import { BATCH_TYPE_TONE, FEE_TAG, STUDENT_STATUS_TAG } from "@/components/shared/status"
import { StatusTag } from "@/components/shared/StatusTag"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { useCourses } from "@/store/courses"
import { useWorkspace, type WorkspaceStudent } from "@/store/workspace"

/** "View" from the row menu: a read-only profile in a side sheet. */
export function StudentDetailSheet({ student, onOpenChange }: { student: WorkspaceStudent | null; onOpenChange: (open: boolean) => void }) {
  const batches = useWorkspace((s) => s.batches)
  const enrollments = useWorkspace((s) => s.enrollments)
  const courses = useCourses((s) => s.courses)

  const courseIds = student ? enrollments.filter((e) => e.studentId === student.id && e.kind === "course").map((e) => e.refId) : []
  const rows: [string, React.ReactNode][] = student
    ? [
        ["Student ID", student.status === "pending" ? "Awaiting approval" : student.id],
        ["School", student.school],
        ["Mobile", student.phone],
        ["Parent’s mobile", student.parentPhone ?? "—"],
        ["Last active", student.lastActive],
        ["Attendance", student.attendance === null ? "—" : `${student.attendance}%`],
        ["December fee", student.fee === "none" ? "No fee" : <StatusTag tone={FEE_TAG[student.fee].tone}>{FEE_TAG[student.fee].label}</StatusTag>],
      ]
    : []

  return (
    <Sheet open={!!student} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-[400px]">
        {student && (
          <>
            <SheetHeader className="gap-3 border-b border-line px-5 pt-6 pb-5">
              <Avatar name={student.name} initials={student.initials} color={student.color} size={56} />
              <div className="flex flex-col gap-1">
                <SheetTitle className="text-h2">{student.name}</SheetTitle>
                <SheetDescription className="flex items-center gap-2">
                  <StatusTag tone={STUDENT_STATUS_TAG[student.status].tone}>{STUDENT_STATUS_TAG[student.status].label}</StatusTag>
                  <span className="text-[13px] text-ink-3">{student.school}</span>
                </SheetDescription>
              </div>
            </SheetHeader>

            <div className="flex flex-col gap-5 px-5 pb-6">
              <section className="flex flex-col gap-2">
                <h3 className="group-label">Course progress</h3>
                <div className="flex items-center gap-3">
                  <ProgressBar value={student.progress} label="Course progress" />
                  <span className="w-10 text-right text-[13px] font-semibold tabular-nums">{student.progress}%</span>
                </div>
              </section>

              <section className="flex flex-col gap-2">
                <h3 className="group-label">Batches & courses</h3>
                <div className="flex flex-wrap gap-1.5">
                  {student.batchIds.map((id) => {
                    const b = batches.find((x) => x.id === id)
                    return b ? (
                      <StatusTag key={id} tone={BATCH_TYPE_TONE[b.type]}>
                        {b.short}
                      </StatusTag>
                    ) : null
                  })}
                  {courseIds.map((id) => {
                    const c = courses.find((x) => x.id === id)
                    return c ? (
                      <StatusTag key={id} tone="neutral">
                        {c.title}
                      </StatusTag>
                    ) : null
                  })}
                  {student.batchIds.length + courseIds.length === 0 && <span className="text-[13px] text-ink-3">Not in any batch yet</span>}
                </div>
              </section>

              <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 text-[13.5px]">
                {rows.map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="text-ink-3">{k}</dt>
                    <dd className="text-right font-medium text-ink tabular-nums">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
