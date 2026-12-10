import { CheckCheck, Download, FilePlus2 } from "lucide-react"
import { motion } from "motion/react"
import { useState } from "react"
import { Link } from "react-router-dom"
import { toast } from "sonner"

import { ChipGroup } from "@/components/shared/ChipGroup"
import { EmptyState } from "@/components/shared/EmptyState"
import { PageHeader } from "@/components/shared/PageHeader"
import { SectionCard } from "@/components/shared/SectionCard"
import { StatCard } from "@/components/shared/StatCard"
import { PAPERS } from "@/components/teacher/assessment-meta"
import { HardestQuestions } from "@/components/teacher/HardestQuestions"
import { MarkingQueue } from "@/components/teacher/MarkingQueue"
import { ScoreHistogram } from "@/components/teacher/ScoreHistogram"
import { Button } from "@/components/ui/button"
import { useCan } from "@/hooks/use-can"
import { rise, stagger } from "@/lib/motion"
import { useGrading, selectToGrade } from "@/store/grading"

export default function TAssessments() {
  const allowed = useCan()
  const canMark = allowed("grading.mark")
  const toGrade = useGrading(selectToGrade)
  const submissions = useGrading((s) => s.submissions)
  const marks = useGrading((s) => s.marks)
  const [paperId, setPaperId] = useState(PAPERS[0].id)
  const paper = PAPERS.find((p) => p.id === paperId) ?? PAPERS[0]

  function exportMarks() {
    const rows = submissions
      .filter((s) => s.paperId === paper.id && marks[s.id])
      .map((s) => [s.studentId, s.name, marks[s.id].total, `"${marks[s.id].feedback.replace(/"/g, '""')}"`].join(","))
    const csv = ["Student ID,Name,Q2 (of 15),Feedback", ...rows].join("\n")
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }))
    const a = document.createElement("a")
    a.href = url
    a.download = `${paper.label.replace(/[^\w]+/g, "-").toLowerCase()}-marks.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success(rows.length ? `Exported ${rows.length} marked answers` : "Exported an empty sheet · nothing marked yet")
  }

  const submittedPct = Math.round((paper.submitted / paper.of) * 100)

  return (
    <motion.div variants={stagger(0.06)} initial="hidden" animate="show" className="flex flex-col gap-5">
      <PageHeader
        title="Assessments"
        description="MCQs mark themselves. Structured answers come to your marking queue, then you release results to students."
        actions={
          <>
            <Button variant="secondary" onClick={exportMarks}>
              <Download aria-hidden />
              Export marks
            </Button>
            {allowed("courses.edit") && (
              <Button asChild>
                <Link to="/t/courses/past">
                  <FilePlus2 aria-hidden />
                  New paper
                </Link>
              </Button>
            )}
          </>
        }
      />

      <motion.div variants={rise}>
        <ChipGroup options={PAPERS.map((p) => ({ value: p.id, label: p.label }))} value={paperId} onChange={setPaperId} label="Paper" />
      </motion.div>

      <motion.div key={paper.id} variants={stagger()} initial="hidden" animate="show" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Submitted"
          value={
            <>
              {paper.submitted} <span className="text-[16px] text-ink-3">/ {paper.of}</span>
            </>
          }
          progress={{ value: submittedPct, label: `${submittedPct}% submitted` }}
        />
        <StatCard
          label={paper.avgLabel}
          value={
            <>
              {paper.avg} <span className="text-[16px] text-ink-3">/ {paper.outOf}</span>
            </>
          }
          hint={paper.trend ? `${paper.trend.value} vs ${paper.trend.vs}` : "First paper of its kind"}
          hintTone={paper.trend ? (paper.trend.up ? "green" : "red") : "muted"}
        />
        <StatCard label="Pass rate" value={`${paper.passRate}%`} hint={`Pass mark ${paper.passMark}%`} />
        <StatCard
          variant="brand"
          label="Structured to mark"
          value={paper.hasQueue ? toGrade : 0}
          hint={paper.hasQueue ? "Ishara is marking 20 of them" : "Auto-marked · nothing to do"}
        />
      </motion.div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <SectionCard
          title={paper.hasQueue ? "MCQ score spread" : "Score spread"}
          subtitle={`${paper.submitted} students · out of ${paper.outOf}`}
          bodyClassName="px-5 py-5"
        >
          <ScoreHistogram key={paper.id} data={paper.distribution} />
        </SectionCard>
        <SectionCard
          title="Hardest questions"
          action={
            paper.hardest.length > 0 && (
              <Button variant="ghost" size="sm" onClick={() => toast("Full item analysis opens in the next update")}>
                All {paper.hasQueue ? 50 : 20}
              </Button>
            )
          }
          bodyClassName="p-0"
        >
          {paper.hardest.length ? (
            <HardestQuestions rows={paper.hardest} />
          ) : (
            <EmptyState variant="plain" icon={CheckCheck} title="No question breakdown" description="This paper is marked as a whole, so there’s no per-question data." />
          )}
        </SectionCard>
      </div>

      <motion.div variants={rise}>
        {paper.hasQueue ? (
          <MarkingQueue paperId={paper.id} canMark={canMark} />
        ) : (
          <EmptyState icon={CheckCheck} title="Nothing to mark for this paper" description="Every answer was auto-marked and the results are already out." />
        )}
      </motion.div>
    </motion.div>
  )
}
