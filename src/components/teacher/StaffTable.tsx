import { Loader2, Pencil, ShieldCheck } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import { Avatar } from "@/components/shared/Avatar"
import { StatusTag } from "@/components/shared/StatusTag"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { Batch } from "@/data/lms"
import { ROLE_LABEL } from "@/lib/permissions"
import { fakeDelay } from "@/lib/utils"
import type { StaffMember } from "@/store/workspace"

import { ROLE_TONE, staffScope } from "./staff-meta"

interface StaffTableProps {
  staff: StaffMember[]
  batches: Batch[]
  onEdit: (member: StaffMember) => void
}

function Scope({ member, batches }: { member: StaffMember; batches: Batch[] }) {
  const scope = staffScope(member, batches)
  if (scope.all) return <span className="text-[13px] text-ink-2">{scope.label}</span>
  if (!scope.names.length) return <span className="text-[13px] text-ink-3">No batches</span>
  return (
    <span className="flex flex-wrap gap-1">
      {scope.names.map((n) => (
        <StatusTag key={n} tone="neutral">
          {n}
        </StatusTag>
      ))}
    </span>
  )
}

function Status({ member }: { member: StaffMember }) {
  return member.status === "active" ? (
    <StatusTag tone="green" dot>
      Active
    </StatusTag>
  ) : (
    <StatusTag tone="amber">Invited</StatusTag>
  )
}

function Actions({ member, onEdit }: { member: StaffMember; onEdit: () => void }) {
  const [resending, setResending] = useState(false)
  if (member.role === "owner") return <span className="sr-only">No actions for the owner</span>

  async function resend() {
    setResending(true)
    await fakeDelay()
    setResending(false)
    toast.success(`Invite sent again to ${member.email}`)
  }

  return (
    <span className="flex items-center justify-end gap-1.5">
      {member.status === "invited" && (
        <Button variant="secondary" size="sm" onClick={resend} disabled={resending}>
          {resending && <Loader2 className="animate-spin" aria-hidden />}
          {resending ? "Sending…" : "Resend"}
        </Button>
      )}
      <Button variant="ghost" size="icon-sm" onClick={onEdit} aria-label={`Edit ${member.name.split(" ")[0]}’s access`}>
        <Pencil aria-hidden />
      </Button>
    </span>
  )
}

/** Team table (desktop) and stacked cards (under 768px). */
export function StaffTable({ staff, batches, onEdit }: StaffTableProps) {
  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <Table className="min-w-[860px]">
          <TableHeader>
            <TableRow>
              <TableHead className="w-[27%]">Name</TableHead>
              <TableHead className="w-[16%]">Role</TableHead>
              <TableHead className="w-[28%]">Batch access</TableHead>
              <TableHead className="w-[11%]">Last active</TableHead>
              <TableHead className="w-[9%]">Status</TableHead>
              <TableHead className="w-[9%]">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {staff.map((m) => (
              <TableRow key={m.id}>
                <TableHead scope="row" className="h-auto py-3 text-[14px] font-normal text-ink">
                  <span className="flex items-center gap-2.5">
                    <Avatar name={m.name} initials={m.initials} color={m.color} size={34} />
                    <span className="flex min-w-0 flex-col">
                      <b className="truncate font-semibold">{m.name}</b>
                      <span className="flex items-center gap-1 truncate text-[12px] text-ink-3">
                        {m.email}
                        {m.require2fa && <ShieldCheck className="size-3.5 shrink-0 text-green" aria-label="Two-step sign-in on" />}
                      </span>
                    </span>
                  </span>
                </TableHead>
                <TableCell>
                  <StatusTag tone={ROLE_TONE[m.role]}>{ROLE_LABEL[m.role]}</StatusTag>
                </TableCell>
                <TableCell>
                  <Scope member={m} batches={batches} />
                </TableCell>
                <TableCell className="text-[13px] text-ink-3">{m.lastActive}</TableCell>
                <TableCell>
                  <Status member={m} />
                </TableCell>
                <TableCell>
                  <Actions member={m} onEdit={() => onEdit(m)} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="flex flex-col divide-y divide-line md:hidden" aria-label="Team">
        {staff.map((m) => (
          <li key={m.id} className="flex flex-col gap-2.5 px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <Avatar name={m.name} initials={m.initials} color={m.color} size={36} />
              <span className="flex min-w-0 flex-1 flex-col">
                <b className="truncate text-[14px] font-semibold text-ink">{m.name}</b>
                <span className="truncate text-[12px] text-ink-3">{m.email}</span>
              </span>
              <Actions member={m} onEdit={() => onEdit(m)} />
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <StatusTag tone={ROLE_TONE[m.role]}>{ROLE_LABEL[m.role]}</StatusTag>
              <Status member={m} />
              <span className="text-[12px] text-ink-3">· {m.lastActive === "—" ? "Not signed in yet" : m.lastActive}</span>
            </div>
            <Scope member={m} batches={batches} />
          </li>
        ))}
      </ul>
    </>
  )
}
