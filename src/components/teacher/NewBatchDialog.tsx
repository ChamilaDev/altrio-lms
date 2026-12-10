import { zodResolver } from "@hookform/resolvers/zod"
import { BookOpen, FileStack, GraduationCap, History, Loader2, Sparkles, Trophy, type LucideIcon } from "lucide-react"
import { useForm, useWatch } from "react-hook-form"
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
import type { Batch } from "@/data/lms"
import { cn, fakeDelay } from "@/lib/utils"
import { pickAvatarColor, useWorkspace } from "@/store/workspace"

import { BATCH_TEMPLATES, type BatchTemplate } from "./batch-meta"

const TEMPLATE_ICON: Record<string, LucideIcon> = {
  al: GraduationCap,
  ol: BookOpen,
  rev: History,
  paper: FileStack,
  team: Trophy,
  custom: Sparkles,
}

const schema = z.object({
  template: z.string(),
  name: z.string().trim().min(3, "Give the batch a name, e.g. 2028 A/L Physics — Revision").max(80, "Keep it under 80 characters"),
  fee: z
    .string()
    .trim()
    .refine((v) => v === "" || /^[\d,]+$/.test(v), "Use numbers only, e.g. 4,500")
    .refine((v) => Number(v.replace(/,/g, "") || 0) <= 100000, "That’s more than LKR 100,000 a month"),
})
type Values = z.infer<typeof schema>

const toFee = (v: string) => Number(v.replace(/,/g, "") || 0)
const feeText = (n: number) => (n > 0 ? n.toLocaleString("en-US") : "")

/** Shorter name for tags and filters: "2028 A/L Physics — Revision" → "2028 A/L Revision". */
function shortName(name: string, template: BatchTemplate) {
  if (template.id !== "custom" && name === template.name) return template.short
  const [head, tail] = name.split(/\s+[—–-]\s+/)
  if (tail) return `${head.replace(/\s+(Physics|Science|Chemistry|Maths?)$/i, "")} ${tail}`.trim()
  return name.length > 22 ? `${name.slice(0, 21)}…` : name
}

interface NewBatchDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Edit an existing batch instead of creating one (templates are hidden). */
  batch?: Batch | null
  onSaved?: (id: string) => void
}

export function NewBatchDialog({ open, onOpenChange, batch, onSaved }: NewBatchDialogProps) {
  const addBatch = useWorkspace((s) => s.addBatch)
  const updateBatch = useWorkspace((s) => s.updateBatch)
  const editing = !!batch

  const defaults: Values = batch
    ? { template: "custom", name: batch.name, fee: feeText(batch.monthlyFee) }
    : { template: "al", name: BATCH_TEMPLATES[0].name, fee: feeText(BATCH_TEMPLATES[0].fee) }

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: defaults })

  const templateId = useWatch({ control, name: "template" })

  function pickTemplate(t: BatchTemplate) {
    setValue("template", t.id)
    setValue("name", t.name, { shouldValidate: false })
    setValue("fee", feeText(t.fee))
  }

  async function onSubmit(v: Values) {
    await fakeDelay(400, 700)
    const fee = toFee(v.fee)
    if (batch) {
      updateBatch(batch.id, { name: v.name, short: v.name === batch.name ? batch.short : shortName(v.name, BATCH_TEMPLATES[5]), monthlyFee: fee })
      toast.success("Batch updated")
      onSaved?.(batch.id)
    } else {
      const t = BATCH_TEMPLATES.find((x) => x.id === v.template) ?? BATCH_TEMPLATES[5]
      const created = addBatch({
        name: v.name,
        short: shortName(v.name, t),
        type: t.type,
        students: 0,
        monthlyFee: fee,
        joinMode: t.joinMode,
        progress: 0,
        progressLabel: t.progressLabel,
        color: pickAvatarColor(v.name),
        slots: t.slots.map((s) => ({ ...s })),
        courseIds: [],
        staffIds: [],
      })
      toast.success(`${created.short} created · share the class code to fill it`)
      onSaved?.(created.id)
      reset(defaults)
    }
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
      <DialogContent className="sm:max-w-[640px]">
        <DialogHeader>
          <DialogTitle>{editing ? "Edit batch" : "New batch"}</DialogTitle>
          <DialogDescription>
            {editing ? "Change the name or monthly fee. Students see the change straight away." : "Start from a template. You can change everything later."}
          </DialogDescription>
        </DialogHeader>

        <form id="batch-form" noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          {!editing && (
            <fieldset>
              <legend className="sr-only">Template</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {BATCH_TEMPLATES.map((t) => {
                  const Icon = TEMPLATE_ICON[t.id]
                  const on = templateId === t.id
                  return (
                    <button
                      key={t.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => pickTemplate(t)}
                      className={cn(
                        "flex flex-col items-start gap-1.5 rounded-xl border p-3 text-left transition-[border-color,box-shadow,background-color]",
                        on ? "border-brand bg-brand-soft/50 ring-3 ring-brand-soft" : "border-line hover:border-brand-line hover:bg-hover"
                      )}
                    >
                      <span className={cn("grid size-8 place-items-center rounded-lg", on ? "bg-brand text-primary-foreground" : "bg-sunken text-ink-2")}>
                        <Icon className="size-4" aria-hidden />
                      </span>
                      <b className="text-[13.5px] text-ink">{t.label}</b>
                      <span className="text-[12px] leading-snug text-ink-3">{t.desc}</span>
                    </button>
                  )
                })}
              </div>
            </fieldset>
          )}

          <div className="grid gap-3.5 sm:grid-cols-[minmax(0,1fr)_180px]">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="nb-name">Batch name</Label>
              <Input
                id="nb-name"
                placeholder="e.g. 2028 A/L Physics — Revision"
                autoComplete="off"
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "nb-name-err" : undefined}
                {...register("name")}
              />
              {errors.name && (
                <p id="nb-name-err" className="text-[12.5px] font-medium text-red">
                  {errors.name.message}
                </p>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="nb-fee">Monthly fee</Label>
              <div className="relative">
                <span aria-hidden className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[13px] font-semibold text-ink-3">
                  LKR
                </span>
                <Input
                  id="nb-fee"
                  inputMode="numeric"
                  placeholder="0 = free"
                  className="pl-11 tabular-nums"
                  aria-invalid={!!errors.fee}
                  aria-describedby={errors.fee ? "nb-fee-err" : "nb-fee-hint"}
                  {...register("fee")}
                />
              </div>
              {errors.fee ? (
                <p id="nb-fee-err" className="text-[12.5px] font-medium text-red">
                  {errors.fee.message}
                </p>
              ) : (
                <p id="nb-fee-hint" className="text-[12px] text-ink-3">
                  Leave empty for a free batch
                </p>
              )}
            </div>
          </div>
        </form>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary" disabled={isSubmitting}>
              Cancel
            </Button>
          </DialogClose>
          <Button type="submit" form="batch-form" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="animate-spin" aria-hidden />}
            {editing ? (isSubmitting ? "Saving…" : "Save changes") : isSubmitting ? "Creating…" : "Create batch"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
