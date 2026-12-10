import { Download, Loader2, MessageSquare } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import { Logo } from "@/components/layout/SidebarParts"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { fakeDelay, formatDate, formatLKR } from "@/lib/utils"
import { MONTHS, type Receipt } from "@/store/payments"
import { useWorkspace, type WorkspaceStudent } from "@/store/workspace"

interface ReceiptDialogProps {
  receipt: Receipt | null
  student: WorkspaceStudent | null
  batchName: string
  onOpenChange: (open: boolean) => void
}

/** Printable-looking receipt with PDF and Send by SMS. */
export function ReceiptDialog({ receipt, student, batchName, onOpenChange }: ReceiptDialogProps) {
  const sendSms = useWorkspace((s) => s.sendSms)
  const [busy, setBusy] = useState<"pdf" | "sms" | null>(null)
  const open = !!receipt && !!student
  const month = MONTHS.find((m) => m.key === receipt?.month)?.label ?? receipt?.month

  async function pdf() {
    if (!receipt) return
    setBusy("pdf")
    await fakeDelay()
    setBusy(null)
    toast.success(`${receipt.number}.pdf saved to Downloads`)
  }

  async function sms() {
    if (!receipt || !student) return
    setBusy("sms")
    await fakeDelay()
    setBusy(null)
    if (sendSms(1)) {
      toast.success(`Receipt sent to ${student.parentPhone || student.phone}`)
      onOpenChange(false)
    } else {
      toast.error("No SMS credits left. Top up in Settings.")
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !busy && onOpenChange(o)}>
      <DialogContent className="gap-4 sm:max-w-[400px]">
        {receipt && student && (
          <>
            <Logo className="text-[18px] [&>span:first-child]:size-7" />
            <div className="flex flex-col gap-0.5">
              <DialogDescription className="text-[12px] text-ink-3">Receipt {receipt.number}</DialogDescription>
              <DialogTitle className="font-display text-[26px] font-semibold text-ink tabular-nums">{formatLKR(receipt.amount)}</DialogTitle>
              <p className="text-[13px] text-ink-2">
                {month} class fee · {batchName}
              </p>
            </div>
            <dl className="flex flex-col gap-2 rounded-[12px] bg-sunken px-4 py-3 text-[13px]">
              {[
                ["Student", student.name],
                ["Student ID", student.id],
                ["Method", receipt.method],
                ["Received by", receipt.receivedBy],
                ["Date", formatDate(receipt.date)],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3">
                  <dt className="text-ink-3">{k}</dt>
                  <dd className="text-right font-semibold text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="flex gap-2">
              <Button variant="secondary" className="flex-1" onClick={pdf} disabled={!!busy}>
                {busy === "pdf" ? <Loader2 className="animate-spin" aria-hidden /> : <Download aria-hidden />}
                PDF
              </Button>
              <Button className="flex-1" onClick={sms} disabled={!!busy}>
                {busy === "sms" ? <Loader2 className="animate-spin" aria-hidden /> : <MessageSquare aria-hidden />}
                Send by SMS
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
