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
import { Textarea } from "@/components/ui/textarea"
import { fakeDelay } from "@/lib/utils"

/* ---------------- Pick one option (assign to batch, enroll in course, move batch) ---------------- */
const pickSchema = z.object({ value: z.string().min(1, "Choose one") })

interface PickDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  label: string
  placeholder: string
  options: { value: string; label: string; hint?: string }[]
  confirmLabel: string
  /** Runs after the fake delay; do the store update and toast here. */
  onConfirm: (value: string) => void
}

export function PickDialog({ open, onOpenChange, title, description, label, placeholder, options, confirmLabel, onConfirm }: PickDialogProps) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof pickSchema>>({ resolver: zodResolver(pickSchema), defaultValues: { value: "" } })

  async function submit({ value }: { value: string }) {
    await fakeDelay()
    onConfirm(value)
    reset()
    onOpenChange(false)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (isSubmitting) return
        if (!o) reset()
        onOpenChange(o)
      }}
    >
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <form id="pick-form" noValidate onSubmit={handleSubmit(submit)} className="flex flex-col gap-1.5">
          <Label htmlFor="pick-value">{label}</Label>
          <Controller
            control={control}
            name="value"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="pick-value" className="w-full" aria-invalid={!!errors.value} aria-describedby={errors.value ? "pick-err" : undefined}>
                  <SelectValue placeholder={placeholder} />
                </SelectTrigger>
                <SelectContent position="popper">
                  {options.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                      {o.hint && <span className="text-ink-3"> · {o.hint}</span>}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.value && (
            <p id="pick-err" className="text-[12.5px] font-medium text-red">
              {errors.value.message}
            </p>
          )}
        </form>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary" disabled={isSubmitting}>
              Cancel
            </Button>
          </DialogClose>
          <Button type="submit" form="pick-form" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="animate-spin" aria-hidden />}
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/* ---------------- Send SMS ---------------- */
const SMS_SEGMENT = 160
const smsSchema = z.object({
  message: z.string().trim().min(5, "Write a short message").max(480, "Keep it under 480 characters (3 SMS)"),
})

interface SmsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  recipients: number
  credits: number
  /** Return false if the send failed (e.g. not enough credits). */
  onSend: (message: string, creditsNeeded: number) => boolean
  title?: string
  description?: string
  defaultMessage?: string
}

const CLASS_MESSAGE = "Hi! Thursday's class starts at 4:00 pm on Zoom. Please join 5 minutes early. – Dilshan Physics Academy"

export function SendSmsDialog({
  open,
  onOpenChange,
  recipients,
  credits,
  onSend,
  title = "Send SMS",
  description,
  defaultMessage = CLASS_MESSAGE,
}: SmsDialogProps) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof smsSchema>>({
    resolver: zodResolver(smsSchema),
    defaultValues: { message: defaultMessage },
  })
  const message = useWatch({ control, name: "message" }) ?? ""
  const segments = Math.max(1, Math.ceil(message.length / SMS_SEGMENT))
  const needed = segments * recipients

  async function submit({ message }: { message: string }) {
    if (needed > credits) {
      setError("message", { message: `Needs ${needed} credits but only ${credits} are left` })
      return
    }
    await fakeDelay()
    if (onSend(message, needed)) {
      reset()
      onOpenChange(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !isSubmitting && onOpenChange(o)}>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {description ?? `To ${recipients} student${recipients === 1 ? "" : "s"} and their parents’ numbers on file.`}
          </DialogDescription>
        </DialogHeader>
        <form id="sms-form" noValidate onSubmit={handleSubmit(submit)} className="flex flex-col gap-1.5">
          <Label htmlFor="sms-message">Message</Label>
          <Textarea id="sms-message" rows={4} aria-invalid={!!errors.message} aria-describedby="sms-meta" {...register("message")} />
          <div id="sms-meta" className="flex flex-wrap justify-between gap-2 text-[12px]">
            {errors.message ? <span className="font-medium text-red">{errors.message.message}</span> : <span className="text-ink-3">{message.length} characters · {segments} SMS each</span>}
            <span className="text-ink-3 tabular-nums">
              Uses {needed.toLocaleString("en-US")} of {credits.toLocaleString("en-US")} credits
            </span>
          </div>
        </form>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary" disabled={isSubmitting}>
              Cancel
            </Button>
          </DialogClose>
          <Button type="submit" form="sms-form" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="animate-spin" aria-hidden />}
            {isSubmitting ? "Sending…" : `Send to ${recipients}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
