import { ArrowRight } from "lucide-react"
import { Link } from "react-router-dom"

import { Avatar } from "@/components/shared/Avatar"
import { SectionCard } from "@/components/shared/SectionCard"
import { BATCH_TYPE_TONE } from "@/components/shared/status"
import { StatusTag } from "@/components/shared/StatusTag"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { RECENT_SUBMISSIONS } from "@/data/lms"
import { useGrading } from "@/store/grading"
import { useWorkspace } from "@/store/workspace"

export function RecentSubmissions() {
  const students = useWorkspace((s) => s.students)
  const batches = useWorkspace((s) => s.batches)
  const submissions = useGrading((s) => s.submissions)
  const marks = useGrading((s) => s.marks)

  const rows = RECENT_SUBMISSIONS.map((r) => {
    // structured answers marked in the marking queue show their score here
    const queued = r.score === null ? submissions.find((s) => s.studentId === r.studentId) : undefined
    const mark = queued ? marks[queued.id] : undefined
    return mark ? { ...r, score: mark.total } : r
  }).map((r) => ({
    ...r,
    student: students.find((s) => s.id === r.studentId),
    batch: batches.find((b) => b.id === r.batchId),
  })).filter((r) => r.student)

  const score = (r: (typeof rows)[number]) =>
    r.score === null ? <span className="text-ink-3">—</span> : <b className="font-semibold tabular-nums">{r.score} / {r.of}</b>

  const status = (r: (typeof rows)[number]) =>
    r.score !== null ? (
      <StatusTag tone="green">{r.auto ? "Auto" : "Marked"}</StatusTag>
    ) : (
      <Button asChild variant="soft" size="sm">
        <Link to="/t/assessments" aria-label={`Mark ${r.student!.name}’s ${r.assessment}`}>
          Mark
        </Link>
      </Button>
    )

  return (
    <SectionCard
      title="Recent submissions"
      action={
        <Link to="/t/assessments" className="flex items-center gap-1 rounded-sm text-[13px] font-bold text-brand hover:underline">
          All assessments
          <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      }
      className="overflow-hidden"
    >
      {/* ≥768px: table */}
      <div className="hidden md:block">
        <Table className="min-w-[720px]">
          <TableHeader>
            <TableRow>
              <TableHead className="w-[28%]">Student</TableHead>
              <TableHead className="w-[26%]">Assessment</TableHead>
              <TableHead className="w-[16%]">Batch</TableHead>
              <TableHead className="w-[12%]">Submitted</TableHead>
              <TableHead className="w-[10%]">Score</TableHead>
              <TableHead className="w-[8%]">
                <span className="sr-only">Status</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.id}>
                <TableHead scope="row" className="h-auto bg-transparent py-3 text-[14px] font-semibold text-ink">
                  <span className="flex items-center gap-2.5">
                    <Avatar name={r.student!.name} initials={r.student!.initials} color={r.student!.color} size={30} />
                    {r.student!.name}
                  </span>
                </TableHead>
                <TableCell>{r.assessment}</TableCell>
                <TableCell>{r.batch && <StatusTag tone={BATCH_TYPE_TONE[r.batch.type]}>{r.batch.short}</StatusTag>}</TableCell>
                <TableCell className="text-ink-3">{r.submitted}</TableCell>
                <TableCell>{score(r)}</TableCell>
                <TableCell>{status(r)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* <768px: stacked cards */}
      <ul className="flex flex-col divide-y divide-line md:hidden">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-col gap-2 px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <Avatar name={r.student!.name} initials={r.student!.initials} color={r.student!.color} size={30} />
              <b className="flex-1 font-semibold text-ink">{r.student!.name}</b>
              {status(r)}
            </div>
            <p className="text-[13px] text-ink-2">{r.assessment}</p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-ink-3">
              {r.batch && <StatusTag tone={BATCH_TYPE_TONE[r.batch.type]}>{r.batch.short}</StatusTag>}
              <span>{r.submitted}</span>
              <span className="ml-auto text-[13px] text-ink">{score(r)}</span>
            </div>
          </li>
        ))}
      </ul>
    </SectionCard>
  )
}
