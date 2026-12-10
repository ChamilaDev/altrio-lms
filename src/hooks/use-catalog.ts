import { useMemo } from "react"

import { BATCH_DESC, COURSE_DESC, EXTERNAL_CATALOG, startTime, type CatalogKind } from "@/components/student/student-meta"
import { STUDENT_ME, type Tone } from "@/data/lms"
import { useCourses } from "@/store/courses"
import { useWorkspace } from "@/store/workspace"

export type CatalogState = "in" | "pending" | "enroll" | "join" | "request" | "invite" | "elsewhere"

export interface CatalogItem {
  key: string
  kind: CatalogKind
  tone: Tone
  meta: string
  title: string
  desc: string
  price: string
  per: string
  state: CatalogState
  /** What the action button does. */
  action:
    | { type: "batch"; batchId: string }
    | { type: "course"; courseId: string }
    | { type: "external-course"; refId: string }
    | { type: "external-request"; refId: string }
    | null
  /** Where "Open" goes. */
  to?: string
}

const KIND_TONE: Record<CatalogKind, Tone> = { Batch: "violet", Course: "blue", Team: "teal" }
const fee = (n: number) => (n > 0 ? `LKR ${n.toLocaleString("en-US")}` : "Free")

/** The selected teacher's catalog, with the signed-in student's state for each item. */
export function useCatalog(workspaceId: string): CatalogItem[] {
  const homeWorkspace = useWorkspace((s) => s.workspaceId)
  const batches = useWorkspace((s) => s.batches)
  const enrollments = useWorkspace((s) => s.enrollments)
  const courses = useCourses((s) => s.courses)

  return useMemo(() => {
    const me = STUDENT_ME.id
    const mine = enrollments.filter((e) => e.studentId === me)
    const status = (refId: string) => mine.find((e) => e.refId === refId)?.status

    if (workspaceId !== homeWorkspace) {
      return (EXTERNAL_CATALOG[workspaceId] ?? []).map((it): CatalogItem => {
        const refId = `${workspaceId}:${it.id}`
        const st = status(refId)
        const state: CatalogState = it.mode === "in" || st === "enrolled" ? "in" : st === "pending" ? "pending" : it.mode === "open" ? "enroll" : "request"
        return {
          key: refId,
          kind: it.kind,
          tone: KIND_TONE[it.kind],
          meta: it.meta,
          title: it.title,
          desc: it.desc,
          price: it.price,
          per: it.per,
          state,
          action: it.mode === "open" ? { type: "external-course", refId } : it.mode === "approve" ? { type: "external-request", refId } : null,
          to: it.kind === "Course" ? `/s/courses/${it.id}` : "/s",
        }
      })
    }

    const myBatchIds = mine.filter((e) => e.kind === "batch" && e.status === "enrolled").map((e) => e.refId)

    const batchItems = batches.map((b): CatalogItem => {
      const st = mine.find((e) => e.kind === "batch" && e.refId === b.id)?.status
      const state: CatalogState =
        st === "enrolled" ? "in" : st === "pending" ? "pending" : b.joinMode === "open" ? "join" : b.joinMode === "approval" ? "request" : "invite"
      const kind: CatalogKind = b.type === "Team" ? "Team" : "Batch"
      const slot = b.slots[0]
      const firstCourse = courses.find((c) => c.batchIds.includes(b.id) && c.status !== "draft")
      return {
        key: b.id,
        kind,
        tone: KIND_TONE[kind],
        meta: slot ? `${b.slots.map((x) => x.day).join(" & ")} · ${startTime(slot.time)}` : "Schedule coming soon",
        title: b.short,
        desc: BATCH_DESC[b.id] ?? `${b.name}. Ask the teacher for the timetable.`,
        price: fee(b.monthlyFee),
        per: b.monthlyFee > 0 ? "/ month" : "",
        state,
        action: { type: "batch", batchId: b.id },
        to: firstCourse ? `/s/courses/${firstCourse.id}` : "/s",
      }
    })

    const courseItems = courses
      .filter((c) => c.workspaceId === homeWorkspace && c.status === "published")
      .map((c): CatalogItem => {
        const viaBatch = batches.find((b) => c.batchIds.includes(b.id) && myBatchIds.includes(b.id))
        const enrolled = mine.some((e) => e.kind === "course" && e.refId === c.id && e.status === "enrolled")
        const withBatch = batches.find((b) => c.batchIds.includes(b.id))
        let state: CatalogState
        if (enrolled || viaBatch) state = "in"
        else if (c.price === "included") state = "elsewhere"
        else state = "enroll"
        const price = c.price === "included" ? "Included" : c.price === "free" ? "Free" : fee(c.price)
        const per = c.price === "included" ? `in ${(viaBatch ?? withBatch)?.short ?? "a batch"}` : typeof c.price === "number" ? "one time" : ""
        return {
          key: c.id,
          kind: "Course",
          tone: KIND_TONE.Course,
          meta: c.lessonsLabel,
          title: c.title,
          desc: COURSE_DESC[c.id] ?? c.lessonsLabel,
          price,
          per,
          state,
          action: { type: "course", courseId: c.id },
          to: `/s/courses/${c.id}`,
        }
      })

    const order: CatalogKind[] = ["Batch", "Course", "Team"]
    return [...batchItems, ...courseItems].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind))
  }, [workspaceId, homeWorkspace, batches, enrollments, courses])
}
