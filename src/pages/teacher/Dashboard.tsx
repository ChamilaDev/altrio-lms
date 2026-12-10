import { ArrowRight, Book, Layers, PenLine, Radio, SquareCheckBig, UserPlus, Users, Wallet } from "lucide-react"
import { motion } from "motion/react"
import { Link } from "react-router-dom"

import { PageHeader } from "@/components/shared/PageHeader"
import { StatCard } from "@/components/shared/StatCard"
import { JoinRequests } from "@/components/teacher/JoinRequests"
import { LessonViewsChart } from "@/components/teacher/LessonViewsChart"
import { NeedsAttention } from "@/components/teacher/NeedsAttention"
import { RecentSubmissions } from "@/components/teacher/RecentSubmissions"
import { TodayClasses } from "@/components/teacher/TodayClasses"
import { Button } from "@/components/ui/button"
import { DASHBOARD, type BatchType } from "@/data/lms"
import { useCan } from "@/hooks/use-can"
import { stagger } from "@/lib/motion"
import { DEMO_NOW, formatDate, formatLKR, formatLKRCompact, greeting } from "@/lib/utils"
import { selectToGrade, useGrading } from "@/store/grading"
import { CURRENT_MONTH, usePayments } from "@/store/payments"
import { useSession } from "@/store/session"
import { useWorkspace } from "@/store/workspace"

const TYPE_GROUP: Record<BatchType, string> = { "A/L": "A/L", Revision: "A/L", "O/L": "O/L", "Paper class": "paper class", Team: "team" }

function batchBreakdown(types: BatchType[]): string {
  const counts = new Map<string, number>()
  for (const t of types) counts.set(TYPE_GROUP[t], (counts.get(TYPE_GROUP[t]) ?? 0) + 1)
  return [...counts].map(([k, n]) => `${n} ${k}`).join(" · ")
}

export default function TDashboard() {
  const user = useSession((s) => s.user)
  const counts = useWorkspace((s) => s.counts)
  const batches = useWorkspace((s) => s.batches)
  const toGrade = useGrading(selectToGrade)
  const fees = usePayments((s) => s.summaries[CURRENT_MONTH])
  const allowed = useCan()

  const feesPct = fees ? Math.round((fees.collected / fees.expected) * 100) : 0
  const firstName = user?.name.split(" ")[0] ?? ""

  return (
    <>
      <PageHeader
        eyebrow={formatDate(DEMO_NOW, "long")}
        title={`${greeting()}, ${firstName}`}
        actions={
          <>
            {allowed("students.manage") && (
              <Button asChild variant="secondary">
                <Link to="/t/students?add=1">
                  <UserPlus aria-hidden />
                  Add students
                </Link>
              </Button>
            )}
            {allowed("content.upload") && (
              <Button asChild variant="secondary">
                <Link to="/t/courses/elec">
                  <Book aria-hidden />
                  New lesson
                </Link>
              </Button>
            )}
            {allowed("live.run") && (
              <Button asChild>
                <Link to="/t/live">
                  <Radio aria-hidden />
                  Start live class
                </Link>
              </Button>
            )}
          </>
        }
      />

      <motion.div
        variants={stagger()}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
      >
        <StatCard
          icon={Users}
          label="Students"
          value={counts.all.toLocaleString("en-US")}
          hint={`+${DASHBOARD.newStudentsThisMonth} this month`}
          hintTone="green"
        />
        <StatCard icon={Layers} label="Batches" value={batches.length} hint={batchBreakdown(batches.map((b) => b.type))} />
        <StatCard icon={SquareCheckBig} label="Avg. attendance" value={`${DASHBOARD.attendance}%`} hint="+3% vs November" hintTone="green" />
        {allowed("payments.view") ? (
          <StatCard
            icon={Wallet}
            label="December fees"
            value={<span title={fees ? formatLKR(fees.collected) : undefined}>{fees ? formatLKRCompact(fees.collected) : "—"}</span>}
            compact
            progress={{ value: feesPct, tone: "green", label: "December fees collected" }}
            hint={fees ? `${feesPct}% of ${formatLKRCompact(fees.expected)}` : undefined}
          />
        ) : (
          <StatCard icon={Wallet} label="December fees" value="—" hint="Payments are hidden for your role" />
        )}
        <StatCard icon={PenLine} label="To grade" value={toGrade} variant="brand">
          <Link to="/t/assessments" className="flex items-center gap-1 self-start rounded-sm text-[12px] font-bold hover:underline">
            Open marking queue
            <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </StatCard>
      </motion.div>

      <motion.div
        variants={stagger()}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 gap-[18px] xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]"
      >
        <TodayClasses />
        <JoinRequests />
        <LessonViewsChart />
        <NeedsAttention />
      </motion.div>

      <motion.div variants={stagger()} initial="hidden" animate="show">
        <RecentSubmissions />
      </motion.div>
    </>
  )
}
