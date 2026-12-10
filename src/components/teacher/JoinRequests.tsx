import { Check, Loader2, UserPlus, X } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useState } from "react"
import { toast } from "sonner"

import { Avatar } from "@/components/shared/Avatar"
import { EmptyState } from "@/components/shared/EmptyState"
import { SectionCard } from "@/components/shared/SectionCard"
import { StatusTag } from "@/components/shared/StatusTag"
import { Button } from "@/components/ui/button"
import { useCan } from "@/hooks/use-can"
import { ease } from "@/lib/motion"
import { cn, fakeDelay } from "@/lib/utils"
import { selectPendingCount, useWorkspace } from "@/store/workspace"

/** Join requests from class codes and paid enrolments. Approving writes to the workspace store (Students counts follow). */
export function JoinRequests() {
  const requests = useWorkspace((s) => s.joinRequests)
  const batches = useWorkspace((s) => s.batches)
  const pendingCount = useWorkspace(selectPendingCount)
  const approve = useWorkspace((s) => s.approveRequest)
  const decline = useWorkspace((s) => s.declineRequest)
  const approveAll = useWorkspace((s) => s.approveAll)
  const allowed = useCan()
  const canApprove = allowed("students.approve")
  const [busy, setBusy] = useState<string | null>(null) // request id, or "all"

  async function act(id: string, kind: "approve" | "decline") {
    const req = requests.find((r) => r.id === id)
    if (!req) return
    setBusy(id)
    await fakeDelay(300, 550)
    if (kind === "approve") {
      approve(id)
      const batch = batches.find((b) => b.id === req.batchId)
      toast.success(batch ? `${req.name} approved · added to ${batch.short}` : `${req.name} approved`)
    } else {
      decline(id)
      toast(`${req.name}’s request declined`)
    }
    setBusy(null)
  }

  async function onApproveAll() {
    const n = pendingCount
    setBusy("all")
    await fakeDelay(500, 800)
    approveAll()
    setBusy(null)
    toast.success(`${n} request${n === 1 ? "" : "s"} approved`)
  }

  return (
    <SectionCard
      title={
        <>
          Join requests
          {pendingCount > 0 && (
            <StatusTag tone="violet">
              {pendingCount}
              <span className="sr-only"> pending</span>
            </StatusTag>
          )}
        </>
      }
      action={
        canApprove && (
          <Button variant="ghost" size="sm" onClick={onApproveAll} disabled={pendingCount === 0 || busy !== null}>
            {busy === "all" && <Loader2 className="animate-spin" aria-hidden />}
            Approve all
          </Button>
        )
      }
      bodyClassName="px-2 pt-1.5 pb-2.5"
    >
      {requests.length === 0 ? (
        <EmptyState icon={UserPlus} title="No join requests" description="When students use your class code, their requests show up here." />
      ) : (
        <motion.ul layout className="flex flex-col">
          <AnimatePresence initial={false}>
            {requests.map((r) => {
              const pending = r.status === "pending"
              const working = busy === r.id || (busy === "all" && pending)
              return (
                <motion.li
                  key={r.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: r.status === "declined" ? 0.55 : 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3, ease }}
                  className="flex items-center gap-3 rounded-[12px] px-3 py-2.5"
                >
                  <Avatar name={r.name} initials={r.initials} color={r.color} size={36} />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <b className="truncate text-[13px] font-semibold text-ink">{r.name}</b>
                    <span className="text-[12px] text-ink-3">{r.text}</span>
                  </div>
                  {pending && canApprove ? (
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Button
                        variant="secondary"
                        size="icon-sm"
                        aria-label={`Decline ${r.name}`}
                        disabled={working}
                        onClick={() => act(r.id, "decline")}
                      >
                        <X aria-hidden />
                      </Button>
                      <Button size="icon-sm" aria-label={`Approve ${r.name}`} disabled={working} onClick={() => act(r.id, "approve")}>
                        {working ? <Loader2 className="animate-spin" aria-hidden /> : <Check aria-hidden />}
                      </Button>
                    </div>
                  ) : (
                    <StatusTag
                      tone={r.status === "approved" ? "green" : r.status === "declined" ? "neutral" : "amber"}
                      className={cn("shrink-0")}
                    >
                      {r.status === "approved" ? "Approved" : r.status === "declined" ? "Declined" : "Pending"}
                    </StatusTag>
                  )}
                </motion.li>
              )
            })}
          </AnimatePresence>
        </motion.ul>
      )}
    </SectionCard>
  )
}
