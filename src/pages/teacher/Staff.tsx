import { UserPlus, Users } from "lucide-react"
import { motion } from "motion/react"
import { useState } from "react"

import { EmptyState } from "@/components/shared/EmptyState"
import { PageHeader } from "@/components/shared/PageHeader"
import { InviteStaffDialog } from "@/components/teacher/InviteStaffDialog"
import { PermissionMatrix } from "@/components/teacher/PermissionMatrix"
import { StaffTable } from "@/components/teacher/StaffTable"
import { Button } from "@/components/ui/button"
import { useCan } from "@/hooks/use-can"
import { rise, stagger } from "@/lib/motion"
import { plural } from "@/lib/utils"
import { useWorkspace } from "@/store/workspace"

const SEATS = 10

export default function TStaff() {
  const staff = useWorkspace((s) => s.staff)
  const batches = useWorkspace((s) => s.batches)
  const overrides = useWorkspace((s) => s.overrides)
  const allowed = useCan()
  const canManage = allowed("workspace.manage")

  const [inviteOpen, setInviteOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const editing = staff.find((m) => m.id === editingId) ?? null
  const full = staff.length >= SEATS

  return (
    <motion.div variants={stagger(0.06)} initial="hidden" animate="show" className="flex flex-col gap-5">
      <PageHeader
        title="Staff & permissions"
        description="Give assistants, admins and markers only the access they need, and limit them to the batches they work with."
        actions={
          <Button onClick={() => setInviteOpen(true)} disabled={!canManage || full} title={full ? "All seats are in use" : undefined}>
            <UserPlus aria-hidden />
            Invite staff
          </Button>
        }
      />

      <motion.section variants={rise} aria-labelledby="team-title" className="overflow-hidden rounded-xl border border-line bg-surface shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-4">
          <h3 id="team-title" className="text-h3 text-ink">
            Team <span className="font-medium text-ink-3">· {plural(staff.length, "person", "people")}</span>
          </h3>
          <span className="text-[12.5px] text-ink-3">
            Seats: {staff.length} of {SEATS} on Pro
          </span>
        </div>
        {staff.length ? (
          <StaffTable staff={staff} batches={batches} onEdit={(m) => setEditingId(m.id)} />
        ) : (
          <EmptyState variant="plain" icon={Users} title="Just you so far" description="Invite an assistant or marker to share the work." />
        )}
      </motion.section>

      <motion.div variants={rise}>
        {/* remount when saved overrides change elsewhere (e.g. Reset demo data) so the draft starts clean */}
        <PermissionMatrix key={JSON.stringify(overrides)} canEdit={canManage} />
      </motion.div>

      <InviteStaffDialog open={inviteOpen} onOpenChange={setInviteOpen} />
      <InviteStaffDialog key={editingId ?? "none"} open={!!editing} member={editing} onOpenChange={(o) => !o && setEditingId(null)} />
    </motion.div>
  )
}
