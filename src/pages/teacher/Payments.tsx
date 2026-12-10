import { CheckCheck, MessageSquare, Plus, Wallet, X } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useMemo, useState } from "react"
import { toast } from "sonner"

import { ChipGroup } from "@/components/shared/ChipGroup"
import { EmptyState } from "@/components/shared/EmptyState"
import { PageHeader } from "@/components/shared/PageHeader"
import { Segmented } from "@/components/shared/Segmented"
import { ByBatchFees } from "@/components/teacher/ByBatchFees"
import { FeeSummaryCard } from "@/components/teacher/FeeSummaryCard"
import { FeeTable, type FeeRow } from "@/components/teacher/FeeTable"
import { ReceiptDialog } from "@/components/teacher/ReceiptDialog"
import { RecordPaymentDialog } from "@/components/teacher/RecordPaymentDialog"
import { SendSmsDialog } from "@/components/teacher/StudentActionDialogs"
import { Button } from "@/components/ui/button"
import { useCan } from "@/hooks/use-can"
import { pop, rise, stagger } from "@/lib/motion"
import { fakeDelay, formatLKR, plural } from "@/lib/utils"
import { computeSummary, CURRENT_MONTH, monthlyFeeFor, MONTHS, receiptFor, usePayments, type MonthKey, type PaymentMethod } from "@/store/payments"
import { useSession } from "@/store/session"
import { useWorkspace } from "@/store/workspace"

type Tab = "all" | "paid" | "unpaid"

const MONTH_OPTIONS = MONTHS.map((m) => ({ value: m.key, label: m.label.replace(/^(\w{3})\w*/, "$1") }))
const DUE: Record<string, string> = { "2026-11": "Due 10 November", "2026-12": "Due 10 December", "2027-01": "Due 10 January" }

export default function TPayments() {
  const summaries = usePayments((s) => s.summaries)
  const receipts = usePayments((s) => s.receipts)
  const markPaid = usePayments((s) => s.markPaid)
  const students = useWorkspace((s) => s.students)
  const batches = useWorkspace((s) => s.batches)
  const staff = useWorkspace((s) => s.staff)
  const credits = useWorkspace((s) => s.smsCredits)
  const totalStudents = useWorkspace((s) => s.counts.all)
  const sendSms = useWorkspace((s) => s.sendSms)
  const role = useSession((s) => s.viewAsRole)
  const allowed = useCan()
  const canRecord = allowed("payments.record")
  const canSms = allowed("comms.send")

  const [month, setMonth] = useState<MonthKey>(CURRENT_MONTH)
  const [tab, setTab] = useState<Tab>("all")
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [pending, setPending] = useState<Set<string>>(new Set())
  const [bulkSaving, setBulkSaving] = useState(false)
  const [receiptRow, setReceiptRow] = useState<{ studentId: string; month: MonthKey } | null>(null)
  const [recordOpen, setRecordOpen] = useState(false)
  const [smsOpen, setSmsOpen] = useState(false)

  const monthLabel = MONTHS.find((m) => m.key === month)?.label ?? month
  const monthName = monthLabel.split(" ")[0]
  const summary = summaries[month]
  const totals = summary ? computeSummary(summary.byBatch) : null
  // whoever is signed in (or being previewed) records the payment
  const receivedBy = (role === "owner" ? staff.find((m) => m.role === "owner") : staff.find((m) => m.role === role))?.name ?? "Dilshan Fernando"

  const rows = useMemo<FeeRow[]>(
    () =>
      students.flatMap((s) => {
        if (s.status === "pending") return []
        const { amount, batchId } = monthlyFeeFor(s)
        if (!amount) return []
        const receipt = receiptFor(receipts, s.id, month)
        const status: FeeRow["status"] = receipt
          ? "paid"
          : month === "2027-01"
            ? "upcoming"
            : month === CURRENT_MONTH && s.fee !== "overdue"
              ? "due"
              : "overdue"
        return [{ student: s, batchName: batches.find((b) => b.id === batchId)?.short ?? "—", amount, receipt, status }]
      }),
    [students, receipts, month, batches]
  )
  const unpaidRows = rows.filter((r) => !r.receipt)
  const visible = tab === "all" ? rows : tab === "paid" ? rows.filter((r) => r.receipt) : unpaidRows
  const chosen = unpaidRows.filter((r) => selected.has(r.student.id))

  function changeMonth(m: MonthKey) {
    setMonth(m)
    setSelected(new Set())
  }

  function record(ids: string[], method: PaymentMethod = "Cash") {
    const issued = markPaid(ids, { month, method, receivedBy })
    setSelected((s) => {
      const n = new Set(s)
      for (const id of ids) n.delete(id)
      return n
    })
    return issued
  }

  async function markOne(row: FeeRow) {
    setPending((p) => new Set(p).add(row.student.id))
    await fakeDelay(350, 650)
    const [receipt] = record([row.student.id])
    setPending((p) => {
      const n = new Set(p)
      n.delete(row.student.id)
      return n
    })
    if (receipt) toast.success(`Payment recorded for ${row.student.name} · ${receipt.number}`)
  }

  async function markSelected() {
    setBulkSaving(true)
    await fakeDelay(500, 800)
    const issued = record(chosen.map((r) => r.student.id))
    setBulkSaving(false)
    const sum = issued.reduce((a, r) => a + r.amount, 0)
    toast.success(`${plural(issued.length, "payment")} recorded · ${formatLKR(sum)}`)
  }

  const receiptStudent = receiptRow ? (students.find((s) => s.id === receiptRow.studentId) ?? null) : null
  const receipt = receiptRow ? (receiptFor(receipts, receiptRow.studentId, receiptRow.month) ?? null) : null
  const receiptBatch = receiptStudent ? (batches.find((b) => b.id === monthlyFeeFor(receiptStudent).batchId)?.name ?? "") : ""

  const chips = [
    { value: "all" as Tab, label: "All", count: rows.length },
    { value: "paid" as Tab, label: "Paid", count: rows.length - unpaidRows.length },
    { value: "unpaid" as Tab, label: "Unpaid", count: unpaidRows.length },
  ]
  const unpaidTotal = totals?.unpaidStudents ?? 0

  return (
    <motion.div variants={stagger(0.06)} initial="hidden" animate="show" className="flex flex-col gap-5">
      <PageHeader
        title="Payments"
        description="Monthly class fees by batch. Record cash and bank slips, send SMS reminders, issue receipts."
        actions={
          <>
            <Segmented options={MONTH_OPTIONS} value={month} onChange={changeMonth} label="Month" />
            <Button onClick={() => setRecordOpen(true)} disabled={!canRecord}>
              <Plus aria-hidden />
              Record payment
            </Button>
          </>
        }
      />

      {summary && totals ? (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <FeeSummaryCard key={month} monthName={monthName} dueLabel={DUE[month] ?? ""} totals={totals} freeStudents={summary.freeStudents} />
          <ByBatchFees byBatch={summary.byBatch} batches={batches} />
        </div>
      ) : (
        <EmptyState icon={Wallet} title={`No fee records for ${monthLabel}`} description="Fees are tracked from November 2026." />
      )}

      <motion.section variants={rise} aria-labelledby="fees-title" className="overflow-hidden rounded-xl border border-line bg-surface shadow-xs">
        <h3 id="fees-title" className="sr-only">
          {monthLabel} fees by student
        </h3>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <ChipGroup options={chips} value={tab} onChange={setTab} label="Payment status" />
          <div className="flex flex-wrap items-center gap-2">
            <AnimatePresence initial={false} mode="popLayout">
              {chosen.length > 0 && (
                <motion.span key="bulk" variants={pop} initial="hidden" animate="show" exit="exit" className="flex items-center gap-2">
                  <span className="text-[13px] font-semibold text-brand-ink" aria-live="polite">
                    {chosen.length} selected
                  </span>
                  <Button variant="soft" size="sm" onClick={markSelected} disabled={bulkSaving}>
                    <CheckCheck aria-hidden />
                    {bulkSaving ? "Recording…" : "Mark paid"}
                  </Button>
                  <Button variant="ghost" size="icon-sm" onClick={() => setSelected(new Set())} aria-label="Clear selection">
                    <X aria-hidden />
                  </Button>
                </motion.span>
              )}
            </AnimatePresence>
            <Button variant="secondary" size="sm" onClick={() => setSmsOpen(true)} disabled={!canSms || unpaidTotal === 0}>
              <MessageSquare aria-hidden />
              SMS reminder to unpaid
            </Button>
          </div>
        </div>

        {visible.length ? (
          <FeeTable
            rows={visible}
            selected={selected}
            pending={pending}
            canRecord={canRecord}
            onToggle={(id, on) =>
              setSelected((s) => {
                const n = new Set(s)
                if (on) n.add(id)
                else n.delete(id)
                return n
              })
            }
            onToggleAll={(on) => setSelected(on ? new Set(visible.filter((r) => !r.receipt).map((r) => r.student.id)) : new Set())}
            onMarkPaid={markOne}
            onReceipt={(r) => setReceiptRow({ studentId: r.student.id, month })}
          />
        ) : (
          <EmptyState
            variant="plain"
            icon={tab === "unpaid" ? CheckCheck : Wallet}
            title={tab === "unpaid" ? `Everyone here has paid for ${monthName}` : "No payments yet"}
            description={tab === "unpaid" ? "Nice. Nothing to chase this month." : "Payments show here as you record them."}
          />
        )}

        <div className="border-t border-line px-5 py-3 text-[12.5px] text-ink-3">
          Showing {visible.length} of {totalStudents.toLocaleString("en-US")} students
        </div>
      </motion.section>

      <RecordPaymentDialog
        open={recordOpen}
        onOpenChange={setRecordOpen}
        monthLabel={monthLabel}
        rows={unpaidRows}
        onRecord={(id, method) => {
          const [r] = record([id], method)
          if (r) {
            toast.success(`Payment recorded · ${r.number}`)
            setReceiptRow({ studentId: id, month })
          }
        }}
      />
      <ReceiptDialog receipt={receipt} student={receiptStudent} batchName={receiptBatch} onOpenChange={(o) => !o && setReceiptRow(null)} />
      <SendSmsDialog
        key={month}
        open={smsOpen}
        onOpenChange={setSmsOpen}
        recipients={unpaidTotal}
        credits={credits}
        title="SMS reminder to unpaid"
        description={`To the parents of ${plural(unpaidTotal, "student")} who haven’t paid for ${monthLabel}.`}
        defaultMessage={`Reminder: the ${monthLabel} class fee is ${DUE[month]?.toLowerCase() ?? "due"}. Pay at class or by bank transfer. – Dilshan Physics Academy`}
        onSend={(_, needed) => {
          if (!sendSms(needed)) {
            toast.error("Not enough SMS credits")
            return false
          }
          toast.success(`SMS reminder queued for ${plural(unpaidTotal, "parent")}`)
          return true
        }}
      />
    </motion.div>
  )
}
