import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { fakeDelay, formatLKR } from "@/lib/utils"
import type { PaymentMethod } from "@/store/payments"

import type { FeeRow } from "./FeeTable"

const METHODS = ["Cash", "Bank transfer", "Bank slip", "Card", "Online"] as const satisfies readonly PaymentMethod[]

const schema = z.object({
  studentId: z.string().min(1, "Pick the student who paid"),
  method: z.enum(METHODS),
})
type Values = z.infer<typeof schema>

interface RecordPaymentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  monthLabel: string
  /** Unpaid rows for the month. */
  rows: FeeRow[]
  onRecord: (studentId: string, method: PaymentMethod) => void
}

export function RecordPaymentDialog({ open, onOpenChange, monthLabel, rows, onRecord }: RecordPaymentDialogProps) {
  const defaults: Values = { studentId: "", method: "Cash" }
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: defaults })
  const studentId = useWatch({ control, name: "studentId" })
  const row = rows.find((r) => r.student.id === studentId)

  async function submit(v: Values) {
    await fakeDelay(400, 700)
    onRecord(v.studentId, v.method)
    reset(defaults)
    onOpenChange(false)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (isSubmitting) return
        if (!o) reset(defaults)
        onOpenChange(o)
      }}
    >
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Record payment</DialogTitle>
          <DialogDescription>{monthLabel} class fee. A receipt is issued straight away.</DialogDescription>
        </DialogHeader>
        <form id="record-form" noValidate onSubmit={handleSubmit(submit)} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="rp-student">Student</Label>
            <Controller
              control={control}
              name="studentId"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger
                    id="rp-student"
                    className="w-full"
                    aria-invalid={!!errors.studentId}
                    aria-describedby={errors.studentId ? "rp-student-err" : undefined}
                  >
                    <SelectValue placeholder={rows.length ? "Choose an unpaid student" : "Everyone has paid"} />
                  </SelectTrigger>
                  <SelectContent>
                    {rows.map((r) => (
                      <SelectItem key={r.student.id} value={r.student.id}>
                        {r.student.name} · {r.batchName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.studentId && (
              <p id="rp-student-err" className="text-[12.5px] font-medium text-red">
                {errors.studentId.message}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="rp-method">Method</Label>
            <Controller
              control={control}
              name="method"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="rp-method" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {METHODS.map((m) => (
                      <SelectItem key={m} value={m}>
                        {m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          <div className="flex items-center justify-between rounded-[12px] bg-sunken px-4 py-3 text-[13px]">
            <span className="text-ink-3">Amount</span>
            <b className="font-display text-[18px] text-ink tabular-nums">{row ? formatLKR(row.amount) : "—"}</b>
          </div>
        </form>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary" disabled={isSubmitting}>
              Cancel
            </Button>
          </DialogClose>
          <Button type="submit" form="record-form" disabled={isSubmitting || rows.length === 0}>
            {isSubmitting && <Loader2 className="animate-spin" aria-hidden />}
            {isSubmitting ? "Recording…" : "Record payment"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
