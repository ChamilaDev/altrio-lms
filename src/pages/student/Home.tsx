import { BookOpen, GraduationCap } from "lucide-react"
import { motion } from "motion/react"
import { useMemo, useState } from "react"
import { Link } from "react-router-dom"

import { EmptyState } from "@/components/shared/EmptyState"
import { SectionCard } from "@/components/shared/SectionCard"
import { Segmented } from "@/components/shared/Segmented"
import { StatusTag } from "@/components/shared/StatusTag"
import { ContinueHero } from "@/components/student/ContinueHero"
import { DueTable } from "@/components/student/DueTable"
import { MyCourseCard, type MyCourse } from "@/components/student/MyCourseCard"
import { ResultRing } from "@/components/student/ResultRing"
import { EXTERNAL_CATALOG, MY_COURSES } from "@/components/student/student-meta"
import { TodayClasses } from "@/components/student/TodayClasses"
import { Button } from "@/components/ui/button"
import { STUDENT_ME, WORKSPACES } from "@/data/lms"
import { stagger } from "@/lib/motion"
import { cn, DEMO_NOW, formatDate } from "@/lib/utils"
import { useCourses } from "@/store/courses"
import { courseProgress, useLearning } from "@/store/learning"
import { CURRENT_MONTH, receiptFor, usePayments } from "@/store/payments"
import { useWorkspace } from "@/store/workspace"

type Seg = "progress" | "done"
const SEGS = [
  { value: "progress", label: "In progress" },
  { value: "done", label: "Completed" },
] as const

const shortWs = (id: string) => WORKSPACES.find((w) => w.id === id)?.name.replace(/ (Academy|Lab|Hub)$/, "") ?? ""

/** Courses the student is in: the seeded list plus anything enrolled from the Join page. */
function useMyCourses(): MyCourse[] {
  const courses = useCourses((s) => s.courses)
  const enrollments = useWorkspace((s) => s.enrollments)
  const completed = useLearning((s) => s.completed)
  const earlierDone = useLearning((s) => s.earlierDone)
  const fixedPercent = useLearning((s) => s.fixedPercent)

  return useMemo(() => {
    const src = { completed, earlierDone, fixedPercent }
    const seeded: MyCourse[] = MY_COURSES.map((c) => {
      const course = courses.find((x) => x.id === c.id)
      return {
        id: c.id,
        title: c.title,
        workspace: c.workspace,
        glyph: c.glyph,
        next: c.next,
        progress: course ? courseProgress(src, course) : (fixedPercent[c.id] ?? c.progress),
        cover: c.cover,
        to: `/s/courses/${c.id}`,
      }
    })
    const have = new Set(seeded.map((c) => c.id))
    const extra: MyCourse[] = enrollments
      .filter((e) => e.studentId === STUDENT_ME.id && e.kind === "course" && e.status === "enrolled" && !have.has(e.refId))
      .flatMap((e): MyCourse[] => {
        const course = courses.find((c) => c.id === e.refId)
        if (course) {
          return [{ id: course.id, title: course.title, workspace: shortWs(course.workspaceId), glyph: course.glyph, next: "Start with lesson 1", progress: courseProgress(src, course), cover: course.cover.bg, coverFg: course.cover.fg, to: `/s/courses/${course.id}` }]
        }
        const [wsId, itemId] = e.refId.split(":")
        const item = EXTERNAL_CATALOG[wsId]?.find((i) => i.id === itemId)
        const ws = WORKSPACES.find((w) => w.id === wsId)
        return item && ws
          ? [{ id: e.refId, title: item.title, workspace: shortWs(wsId), glyph: item.title[0], next: "Start with lesson 1", progress: 0, cover: ws.color.bg, coverFg: ws.color.fg, to: `/s/courses/${itemId}` }]
          : []
      })
    return [...seeded, ...extra]
  }, [courses, enrollments, completed, earlierDone, fixedPercent])
}

export default function SHome() {
  const [seg, setSeg] = useState<Seg>("progress")
  const all = useMyCourses()
  const shown = all.filter((c) => (seg === "done" ? c.progress >= 100 : c.progress < 100))
  const receipts = usePayments((s) => s.receipts)
  const feeReceipt = receiptFor(receipts, STUDENT_ME.id, CURRENT_MONTH)
  const pending = useWorkspace((s) => s.enrollments.filter((e) => e.studentId === STUDENT_ME.id && e.status === "pending").length)
  const result = STUDENT_ME.latestResult

  const announcements = [
    { title: "Extra revision class on Saturday", from: "Dilshan Physics Academy · 2h ago", accent: true },
    feeReceipt
      ? { title: "December fee received, thank you", from: `Receipt ${feeReceipt.number} · ${formatDate(feeReceipt.date).split(",")[0]}`, accent: false }
      : { title: "December fee is due on 10 Dec", from: "Dilshan Physics Academy · Mon", accent: false },
    { title: "Organic recap recording is up", from: "Nethmi Chem Lab · Yesterday", accent: false },
  ]

  return (
    <motion.div variants={stagger(0.06)} initial="hidden" animate="show" className="flex flex-col gap-5">
      <ContinueHero />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-5">
          <SectionCard
            title="My courses"
            action={<Segmented options={SEGS} value={seg} onChange={setSeg} label="Show courses" size="sm" />}
            bodyClassName="p-4"
          >
            {shown.length ? (
              <motion.ul key={seg} variants={stagger()} initial="hidden" animate="show" aria-label={seg === "done" ? "Completed courses" : "Courses in progress"} className="grid gap-3.5 sm:grid-cols-2">
                {shown.map((c) => (
                  <li key={c.id}>
                    <MyCourseCard course={c} />
                  </li>
                ))}
              </motion.ul>
            ) : (
              <EmptyState
                variant="plain"
                icon={seg === "done" ? GraduationCap : BookOpen}
                title={seg === "done" ? "No finished courses yet" : "No courses in progress"}
                description={seg === "done" ? "Finish a course to get its certificate here." : "Join a class to start learning."}
                action={
                  seg === "progress" && (
                    <Button asChild>
                      <Link to="/s/join">Join a class</Link>
                    </Button>
                  )
                }
              />
            )}
          </SectionCard>

          <SectionCard
            title="Due soon"
            action={
              <Button asChild variant="ghost" size="sm">
                <Link to="/s/assignments">All assignments</Link>
              </Button>
            }
            bodyClassName="p-0"
          >
            {STUDENT_ME.due.length ? (
              <DueTable items={STUDENT_ME.due} />
            ) : (
              <EmptyState variant="plain" title="Nothing due" description="You’re all caught up." />
            )}
          </SectionCard>
        </div>

        <div className="flex flex-col gap-5">
          <SectionCard title="Today" action={<span className="text-[12px] text-ink-3">{formatDate(DEMO_NOW)}</span>} bodyClassName="pt-1">
            <TodayClasses items={STUDENT_ME.today} />
          </SectionCard>

          <SectionCard title="Latest result" action={<StatusTag tone="green">Released</StatusTag>} bodyClassName="px-5 pb-5">
            <div className="flex items-center gap-4">
              <ResultRing score={result.score} of={result.of} />
              <div className="flex flex-col gap-1">
                <b className="text-[13px] text-ink">{result.paper}</b>
                <span className="font-display text-[22px] font-semibold text-ink tabular-nums">
                  {result.score} / {result.of}
                </span>
                <span className="text-[12px] text-ink-3">
                  Class rank {result.rank} of {result.classSize} · avg {result.classAvg}
                </span>
              </div>
            </div>
            <Button asChild variant="soft" size="sm" className="mt-4 w-full">
              <Link to="/s/assignments?review=p14">Review wrong answers ({result.wrong})</Link>
            </Button>
          </SectionCard>

          <SectionCard title="Announcements" bodyClassName="px-5 pb-5">
            <ul className="flex flex-col gap-3">
              {pending > 0 && (
                <li className="flex flex-col gap-0.5 border-l-[3px] border-amber pl-3">
                  <b className="text-[13px] text-ink">
                    {pending === 1 ? "Your join request is waiting" : `${pending} join requests are waiting`}
                  </b>
                  <span className="text-[12px] text-ink-3">The teacher will approve you soon · Join & enroll</span>
                </li>
              )}
              {announcements.map((a) => (
                <li key={a.title} className={cn("flex flex-col gap-0.5 border-l-[3px] pl-3", a.accent ? "border-brand" : "border-line-2")}>
                  <b className="text-[13px] text-ink">{a.title}</b>
                  <span className="text-[12px] text-ink-3">{a.from}</span>
                </li>
              ))}
            </ul>
          </SectionCard>
        </div>
      </div>
    </motion.div>
  )
}
