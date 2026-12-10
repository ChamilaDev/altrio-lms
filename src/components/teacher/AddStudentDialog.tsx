import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { cn, fakeDelay } from "@/lib/utils"
import { useWorkspace } from "@/store/workspace"

const SL_MOBILE = /^(?:\+94|0)7\d{8}$/
const mobile = (v: string) => SL_MOBILE.test(v.replace(/[\s-]/g, ""))

const schema = z.object({
  name: z.string().trim().min(2, "Enter the student's full name"),
  phone: z.string().trim().min(1, "Enter a mobile number").refine(mobile, "Use a Sri Lankan mobile like 077 412 8890"),
  parentPhone: z
    .string()
    .trim()
    .refine((v) => v === "" || mobile(v), "Use a Sri Lankan mobile like 077 412 8890"),
  school: z.string().trim().max(80),
  batchIds: z.array(z.string()).min(1, "Pick at least one batch"),
  sendSms: z.boolean(),
})
type Values = z.infer<typeof schema>

interface AddStudentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Called with the new student's id so the page can highlight it. */
  onAdded?: (id: string) => void
}

export function AddStudentDialog({ open, onOpenChange, onAdded }: AddStudentDialogProps) {
  const batches = useWorkspace((s) => s.batches)
  const credits = useWorkspace((s) => s.smsCredits)
  const addStudent = useWorkspace((s) => s.addStudent)
  const sendSms = useWorkspace((s) => s.sendSms)

  const defaults: Values = { name: "", phone: "", parentPhone: "", school: "", batchIds: [batches[0]?.id].filter(Boolean) as string[], sendSms: true }
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: defaults })

  async function onSubmit(v: Values) {
    await fakeDelay(450, 750)
    const student = addStudent({ name: v.name, phone: v.phone, parentPhone: v.parentPhone, school: v.school, batchIds: v.batchIds })
    const first = v.name.trim().split(/\s+/)[0]
    if (v.sendSms) {
      if (sendSms(1)) toast.success(`${first} added · login sent by SMS`)
      else toast.warning(`${first} added. No SMS credits left, so share the login another way.`)
    } else {
      toast.success(`${first} added`)
    }
    onAdded?.(student.id)
    reset(defaults)
    onOpenChange(false)
  }

  const err = (id: string, msg?: string) =>
    msg ? (
      <p id={id} className="text-[12.5px] font-medium text-red">
        {msg}
      </p>
    ) : null

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (isSubmitting) return
        if (!o) reset(defaults)
        onOpenChange(o)
      }}
    >
      <DialogContent className="sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle>Add student</DialogTitle>
          <DialogDescription>They’ll get an SMS with a login link.</DialogDescription>
        </DialogHeader>

        <form id="add-student" noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="as-name">Full name</Label>
              <Input id="as-name" placeholder="e.g. Hiruni Wijesinghe" autoComplete="off" aria-invalid={!!errors.name} aria-describedby={errors.name ? "as-name-err" : undefined} {...register("name")} />
              {err("as-name-err", errors.name?.message)}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="as-phone">Mobile (WhatsApp)</Label>
              <Input id="as-phone" type="tel" inputMode="tel" placeholder="07X XXX XXXX" aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "as-phone-err" : undefined} {...register("phone")} />
              {err("as-phone-err", errors.phone?.message)}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="as-parent">
                Parent’s mobile <span className="font-normal text-ink-3">(optional)</span>
              </Label>
              <Input id="as-parent" type="tel" inputMode="tel" placeholder="07X XXX XXXX" aria-invalid={!!errors.parentPhone} aria-describedby={errors.parentPhone ? "as-parent-err" : undefined} {...register("parentPhone")} />
              {err("as-parent-err", errors.parentPhone?.message)}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="as-school">
                School <span className="font-normal text-ink-3">(optional)</span>
              </Label>
              <Input id="as-school" placeholder="e.g. Visakha Vidyalaya" {...register("school")} />
            </div>
          </div>

          <Controller
            control={control}
            name="batchIds"
            render={({ field }) => (
              <fieldset className="flex flex-col gap-1.5" aria-describedby={errors.batchIds ? "as-batch-err" : undefined}>
                <legend className="mb-1.5 text-[13px] font-semibold text-ink">Add to batches</legend>
                <div className="flex flex-wrap gap-1.5">
                  {batches.map((b) => {
                    const on = field.value.includes(b.id)
                    return (
                      <button
                        key={b.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => field.onChange(on ? field.value.filter((x) => x !== b.id) : [...field.value, b.id])}
                        className={cn(
                          "inline-flex h-8 items-center rounded-full border px-3 text-[13px] font-semibold transition-colors",
                          on ? "border-ink bg-ink text-primary-foreground" : "border-line-2 bg-surface text-ink-2 hover:border-brand-line hover:text-brand-ink"
                        )}
                      >
                        {b.short}
                      </button>
                    )
                  })}
                </div>
                {err("as-batch-err", errors.batchIds?.message)}
              </fieldset>
            )}
          />

          <Controller
            control={control}
            name="sendSms"
            render={({ field }) => (
              <div className="flex items-center justify-between gap-3 rounded-[12px] bg-sunken px-3.5 py-3">
                <span className="flex flex-col">
                  <Label htmlFor="as-sms" className="text-[13px]">
                    Send login details by SMS
                  </Label>
                  <span className="text-[12px] text-ink-3">Uses 1 SMS credit · {credits.toLocaleString("en-US")} left</span>
                </span>
                <Switch id="as-sms" checked={field.value} onCheckedChange={field.onChange} />
              </div>
            )}
          />
        </form>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary" disabled={isSubmitting}>
              Cancel
            </Button>
          </DialogClose>
          <Button type="submit" form="add-student" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="animate-spin" aria-hidden />}
            {isSubmitting ? "Adding…" : "Add student"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
