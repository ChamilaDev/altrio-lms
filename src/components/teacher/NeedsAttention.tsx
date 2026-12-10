import { MessageSquare, TrendingDown, TriangleAlert, Wallet, type LucideIcon } from "lucide-react"
import { Link } from "react-router-dom"

import { SectionCard } from "@/components/shared/SectionCard"
import { TONE_TILE } from "@/components/shared/status"
import { Button } from "@/components/ui/button"
import { DASHBOARD, PAPER_14, type Tone } from "@/data/lms"
import { useCan } from "@/hooks/use-can"
import type { PermissionKey } from "@/lib/permissions"
import { cn, formatLKR } from "@/lib/utils"
import { CURRENT_MONTH, usePayments } from "@/store/payments"
import { useWorkspace } from "@/store/workspace"

interface Item {
  title: string
  sub: string
  to: string
  action: string
  tone: Tone
  icon: LucideIcon
  perm?: PermissionKey
}

export function NeedsAttention() {
  const inactive = useWorkspace((s) => s.counts.inactive)
  const summary = usePayments((s) => s.summaries[CURRENT_MONTH])
  const allowed = useCan()
  const [, , hardest, qa] = DASHBOARD.attention
  const q = PAPER_14.hardest[0]

  const items: Item[] = [
    { title: `${inactive} students inactive for 10+ days`, sub: "Mostly 2028 A/L Theory", to: "/t/students?tab=inactive", action: "Nudge", tone: "red", icon: TriangleAlert, perm: "students.approve" },
    {
      title: `${summary?.unpaidStudents ?? 0} unpaid for December`,
      sub: `${formatLKR(summary?.outstanding ?? 0)} outstanding`,
      to: "/t/payments?tab=unpaid",
      action: "Remind",
      tone: "amber",
      icon: Wallet,
      perm: "payments.view",
    },
    { title: hardest.text, sub: `${q.wrongPct}% chose ${q.wrong} · ${q.topic}`, to: hardest.to, action: "Explain", tone: hardest.tone, icon: TrendingDown, perm: "grading.mark" },
    { title: qa.text, sub: "On Unit 5 lessons", to: qa.to, action: "Reply", tone: qa.tone, icon: MessageSquare, perm: "content.upload" },
  ]
  const visible = items.filter((i) => !i.perm || allowed(i.perm))

  return (
    <SectionCard title="Needs attention" subtitle="Updated 8:10 am" bodyClassName="px-2 pt-2 pb-2.5">
      {visible.length === 0 ? (
        <p className="px-3 py-8 text-center text-[13px] text-ink-3">Nothing needs your attention right now.</p>
      ) : (
        <ul className="flex flex-col">
          {visible.map((i) => (
            <li key={i.title} className="flex items-center gap-3 px-3 py-[11px]">
              <span className={cn("grid size-[34px] shrink-0 place-items-center rounded-lg", TONE_TILE[i.tone])}>
                <i.icon className="size-4" aria-hidden />
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <b className="text-[13px] font-semibold text-ink">{i.title}</b>
                <span className="text-[12px] text-ink-3">{i.sub}</span>
              </div>
              <Button asChild variant="secondary" size="sm">
                <Link to={i.to} aria-label={`${i.action}: ${i.title}`}>
                  {i.action}
                </Link>
              </Button>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  )
}
