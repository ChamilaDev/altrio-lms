import { Loader2, ReceiptText } from "lucide-react"

import { Avatar } from "@/components/shared/Avatar"
import { StatusTag } from "@/components/shared/StatusTag"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { Tone } from "@/data/lms"
import { cn } from "@/lib/utils"
import type { Receipt } from "@/store/payments"
import type { WorkspaceStudent } from "@/store/workspace"

export type FeeRowStatus = "paid" | "due" | "overdue" | "upcoming"

export interface FeeRow {
  student: WorkspaceStudent
  batchName: string
  amount: number
  receipt?: Receipt
  status: FeeRowStatus
}

const STATUS: Record<FeeRowStatus, { tone: Tone; label: string }> = {
  paid: { tone: "green", label: "Paid" },
  due: { tone: "amber", label: "Unpaid" },
  overdue: { tone: "red", label: "Overdue" },
  upcoming: { tone: "neutral", label: "Not due yet" },
}

interface FeeTableProps {
  rows: FeeRow[]
  selected: Set<string>
  pending: Set<string>
  canRecord: boolean
  onToggle: (id: string, on: boolean) => void
  onToggleAll: (on: boolean) => void
  onMarkPaid: (row: FeeRow) => void
  onReceipt: (row: FeeRow) => void
}

function RowAction({ row, pending, canRecord, onMarkPaid, onReceipt }: { row: FeeRow; pending: boolean } & Pick<FeeTableProps, "canRecord" | "onMarkPaid" | "onReceipt">) {
  const first = row.student.name.split(" ")[0]
  if (row.receipt) {
    return (
      <Button variant="ghost" size="sm" onClick={() => onReceipt(row)} aria-label={`Receipt for ${row.student.name}`}>
        <ReceiptText aria-hidden />
        Receipt
      </Button>
    )
  }
  return (
    <Button variant="soft" size="sm" onClick={() => onMarkPaid(row)} disabled={!canRecord || pending} aria-label={`Mark ${first} paid`}>
      {pending && <Loader2 className="animate-spin" aria-hidden />}
      {pending ? "Saving…" : "Mark paid"}
    </Button>
  )
}

/** Students and their fee for the month: desktop table with selection, stacked cards under 768px. */
export function FeeTable({ rows, selected, pending, canRecord, onToggle, onToggleAll, onMarkPaid, onReceipt }: FeeTableProps) {
  const selectable = rows.filter((r) => !r.receipt)
  const allOn = selectable.length > 0 && selectable.every((r) => selected.has(r.student.id))
  const someOn = selectable.some((r) => selected.has(r.student.id))

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <Table className="min-w-[820px]">
          <TableHeader>
            <TableRow>
              <TableHead className="w-[5%]">
                <Checkbox
                  checked={allOn ? true : someOn ? "indeterminate" : false}
                  onCheckedChange={(v) => onToggleAll(v === true)}
                  disabled={!canRecord || selectable.length === 0}
                  aria-label="Select all unpaid students"
                />
              </TableHead>
              <TableHead className="w-[29%]">Student</TableHead>
              <TableHead className="w-[17%]">Batch</TableHead>
              <TableHead className="w-[11%]">Amount</TableHead>
              <TableHead className="w-[12%]">Method</TableHead>
              <TableHead className="w-[11%]">Status</TableHead>
              <TableHead className="w-[15%]">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => {
              const s = r.student
              const on = selected.has(s.id)
              return (
                <TableRow key={s.id} data-state={on ? "selected" : undefined} className={cn(on && "bg-brand-soft/40")}>
                  <TableCell>
                    <Checkbox
                      checked={on}
                      disabled={!!r.receipt || !canRecord}
                      onCheckedChange={(v) => onToggle(s.id, v === true)}
                      aria-label={r.receipt ? `${s.name} has paid` : `Select ${s.name}`}
                    />
                  </TableCell>
                  <TableHead scope="row" className="h-auto py-2.5 font-normal text-ink">
                    <span className="flex items-center gap-2.5">
                      <Avatar name={s.name} initials={s.initials} color={s.color} size={30} />
                      <span className="flex min-w-0 flex-col">
                        <b className="truncate text-[13.5px] font-semibold">{s.name}</b>
                        <span className="truncate text-[12px] text-ink-3 tabular-nums">
                          {s.id} · {s.phone}
                        </span>
                      </span>
                    </span>
                  </TableHead>
                  <TableCell className="text-[13px] text-ink-2">{r.batchName}</TableCell>
                  <TableCell className="text-[13px] text-ink tabular-nums">{r.amount.toLocaleString("en-US")}</TableCell>
                  <TableCell className="text-[13px] text-ink-2">{r.receipt?.method ?? "—"}</TableCell>
                  <TableCell>
                    <StatusTag tone={STATUS[r.status].tone}>{STATUS[r.status].label}</StatusTag>
                  </TableCell>
                  <TableCell className="text-right">
                    <RowAction row={r} pending={pending.has(s.id)} canRecord={canRecord} onMarkPaid={onMarkPaid} onReceipt={onReceipt} />
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      <ul className="flex flex-col divide-y divide-line md:hidden" aria-label="Student fees">
        {rows.map((r) => {
          const s = r.student
          return (
            <li key={s.id} className="flex items-center gap-3 px-4 py-3">
              <Checkbox
                checked={selected.has(s.id)}
                disabled={!!r.receipt || !canRecord}
                onCheckedChange={(v) => onToggle(s.id, v === true)}
                aria-label={r.receipt ? `${s.name} has paid` : `Select ${s.name}`}
              />
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <b className="truncate text-[13.5px] font-semibold text-ink">{s.name}</b>
                <span className="flex flex-wrap items-center gap-1.5 text-[12px] text-ink-3">
                  <StatusTag tone={STATUS[r.status].tone}>{STATUS[r.status].label}</StatusTag>
                  {r.batchName} · LKR {r.amount.toLocaleString("en-US")}
                </span>
              </span>
              <RowAction row={r} pending={pending.has(s.id)} canRecord={canRecord} onMarkPaid={onMarkPaid} onReceipt={onReceipt} />
            </li>
          )
        })}
      </ul>
    </>
  )
}
