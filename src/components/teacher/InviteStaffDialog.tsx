import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { Controller, useForm, useWatch } from "react-hook-form"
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
import { ROLE_HELP, ROLE_LABEL } from "@/lib/permissions"
import { cn, fakeDelay } from "@/lib/utils"
import { useWorkspace, type StaffMember } from "@/store/workspace"

import { INVITABLE_ROLES } from "./staff-meta"

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const SL_MOBILE = /^(?:\+94|0)7\d{8}$/

const schema = z
  .object({
    name: z.string().trim().max(60, "Keep the name under 60 characters"),
    contact: z
      .string()
      .trim()
      .min(1, "Enter an email or mobile number")
      .refine((v) => EMAIL.test(v) || SL_MOBILE.test(v.replace(/[\s-]/g, "")), "Use an email like name@example.com or a mobile like 077 412 8890"),
    role: z.enum(INVITABLE_ROLES),
    allBatches: z.boolean(),
    batchIds: z.array(z.string()),
    require2fa: z.boolean(),
  })
  .refine((v) => v.allBatches || v.role === "accountant" || v.batchIds.length > 0, {
    path: ["batchIds"],
    message: "Pick at least one batch, or All batches",
  })
type Values = z.infer<typeof schema>

const chip = (on: boolean) =>
  cn(
    "inline-flex h-8 items-center rounded-full border px-3 text-[13px] font-semibold whitespace-nowrap transition-colors disabled:opacity-50",
    on ? "border-ink bg-ink text-primary-foreground" : "border-line-2 bg-surface text-ink-2 hover:border-brand-line hover:text-brand-ink"
  )

interface InviteStaffDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Edit this person's role and access instead of inviting someone new. */
  member?: StaffMember | null
}

export function InviteStaffDialog({ open, onOpenChange, member }: InviteStaffDialogProps) {
  const batches = useWorkspace((s) => s.batches)
  const staff = useWorkspace((s) => s.staff)
  const inviteStaff = useWorkspace((s) => s.inviteStaff)
  const updateStaff = useWorkspace((s) => s.updateStaff)
  const removeStaff = useWorkspace((s) => s.removeStaff)
  const sendSms = useWorkspace((s) => s.sendSms)
  const editing = !!member && member.role !== "owner"

  const defaults: Values = editing
    ? {
        name: member.name,
        contact: member.email,
        role: member.role as Values["role"],
        allBatches: member.batchIds === "all",
        batchIds: member.batchIds === "all" ? [] : [...member.batchIds],
        require2fa: !!member.require2fa,
      }
    : { name: "", contact: "", role: "assistant", allBatches: false, batchIds: batches[0] ? [batches[0].id] : [], require2fa: true }

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: defaults })
  const role = useWatch({ control, name: "role" })
  const allBatches = useWatch({ control, name: "allBatches" })
  const scopeLocked = role === "accountant"

  async function onSubmit(v: Values) {
    const contact = v.contact.trim().toLowerCase()
    const taken = staff.some((m) => m.id !== member?.id && m.email.toLowerCase() === contact)
    if (taken) {
      setError("contact", { message: "Someone on your team already uses this" })
      return
    }
    await fakeDelay(450, 750)
    const batchIds = v.allBatches || v.role === "accountant" ? ("all" as const) : v.batchIds
    if (editing) {
      updateStaff(member.id, { name: v.name.trim() || member.name, email: v.contact.trim(), role: v.role, batchIds, require2fa: v.require2fa })
      toast.success(`${(v.name.trim() || member.name).split(" ")[0]} is now ${ROLE_LABEL[v.role]}`)
    } else {
      const added = inviteStaff({ name: v.name, email: v.contact.trim(), role: v.role, batchIds, require2fa: v.require2fa })
      const bySms = !EMAIL.test(v.contact) && sendSms(1)
      toast.success(`Invite sent to ${added.name}${bySms ? " by SMS" : " by email and SMS"}`)
      reset(defaults)
    }
    onOpenChange(false)
  }

  async function remove() {
    if (!editing) return
    await fakeDelay(300, 500)
    removeStaff(member.id)
    toast(`${member.name} removed from the workspace`)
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
          <DialogTitle>{editing ? `Edit ${member.name.split(" ")[0]}’s access` : "Invite staff"}</DialogTitle>
          <DialogDescription>
            {editing ? "Changes apply the next time they open a page." : "They’ll get an email and SMS to set a password."}
          </DialogDescription>
        </DialogHeader>

        <form id="staff-form" noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="is-name">
                Name <span className="font-normal text-ink-3">(optional)</span>
              </Label>
              <Input id="is-name" placeholder="Full name" autoComplete="off" {...register("name")} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="is-contact">Email or phone</Label>
              <Input
                id="is-contact"
                placeholder="name@example.com"
                autoComplete="off"
                aria-invalid={!!errors.contact}
                aria-describedby={errors.contact ? "is-contact-err" : undefined}
                {...register("contact")}
              />
              {err("is-contact-err", errors.contact?.message)}
            </div>
          </div>

          <Controller
            control={control}
            name="role"
            render={({ field }) => (
              <fieldset className="flex flex-col gap-1.5">
                <legend className="mb-1.5 text-[13px] font-semibold text-ink">Role</legend>
                <div className="flex flex-wrap gap-1.5">
                  {INVITABLE_ROLES.map((r) => (
                    <button key={r} type="button" aria-pressed={field.value === r} onClick={() => field.onChange(r)} className={chip(field.value === r)}>
                      {ROLE_LABEL[r]}
                    </button>
                  ))}
                </div>
                <p className="rounded-lg bg-sunken px-3 py-2 text-[12.5px] text-ink-2" aria-live="polite">
                  {ROLE_HELP[field.value]}
                </p>
              </fieldset>
            )}
          />

          <fieldset className="flex flex-col gap-1.5" aria-describedby={errors.batchIds ? "is-batch-err" : "is-batch-hint"}>
            <legend className="mb-1.5 text-[13px] font-semibold text-ink">Limit to batches</legend>
            <div className="flex flex-wrap gap-1.5">
              <Controller
                control={control}
                name="allBatches"
                render={({ field }) => (
                  <button
                    type="button"
                    aria-pressed={field.value || scopeLocked}
                    disabled={scopeLocked}
                    onClick={() => field.onChange(!field.value)}
                    className={chip(field.value || scopeLocked)}
                  >
                    All batches
                  </button>
                )}
              />
              <Controller
                control={control}
                name="batchIds"
                render={({ field }) => (
                  <>
                    {batches.map((b) => {
                      const on = !allBatches && !scopeLocked && field.value.includes(b.id)
                      return (
                        <button
                          key={b.id}
                          type="button"
                          aria-pressed={on}
                          disabled={allBatches || scopeLocked}
                          onClick={() => field.onChange(on ? field.value.filter((x) => x !== b.id) : [...field.value, b.id])}
                          className={chip(on)}
                        >
                          {b.short}
                        </button>
                      )
                    })}
                  </>
                )}
              />
            </div>
            {errors.batchIds ? (
              err("is-batch-err", errors.batchIds.message)
            ) : (
              <p id="is-batch-hint" className="text-[12px] text-ink-3">
                {scopeLocked ? "Accountants see payments for every batch, and nothing else." : "They only see students, courses and marks in these batches."}
              </p>
            )}
          </fieldset>

          <Controller
            control={control}
            name="require2fa"
            render={({ field }) => (
              <div className="flex items-center justify-between gap-3 rounded-[12px] bg-sunken px-3.5 py-3">
                <span className="flex flex-col">
                  <Label htmlFor="is-2fa" className="text-[13px]">
                    Require two-step sign-in
                  </Label>
                  <span className="text-[12px] text-ink-3">Recommended for anyone who can see payments</span>
                </span>
                <Switch id="is-2fa" checked={field.value} onCheckedChange={field.onChange} />
              </div>
            )}
          />
        </form>

        <DialogFooter className={cn(editing && "sm:justify-between")}>
          {editing && (
            <Button variant="ghost" className="text-red hover:bg-red-bg hover:text-red" onClick={remove} disabled={isSubmitting}>
              Remove from workspace
            </Button>
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <DialogClose asChild>
              <Button variant="secondary" disabled={isSubmitting}>
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" form="staff-form" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="animate-spin" aria-hidden />}
              {editing ? (isSubmitting ? "Saving…" : "Save access") : isSubmitting ? "Sending…" : "Send invite"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
