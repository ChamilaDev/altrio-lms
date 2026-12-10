import { Loader2, Lock } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useState } from "react"
import { toast } from "sonner"

import { StatusTag } from "@/components/shared/StatusTag"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { can, defaultCan, PERMISSIONS, ROLE_LABEL, ROLES, type Overrides, type PermissionKey, type Role } from "@/lib/permissions"
import { pop } from "@/lib/motion"
import { cn, fakeDelay, plural } from "@/lib/utils"
import { useWorkspace } from "@/store/workspace"

const SHORT_LABEL: Record<Role, string> = { ...ROLE_LABEL, assistant: "Assistant" }

/** Keep only the cells that differ from the default matrix. */
function normalise(draft: Overrides): Overrides {
  const out: Overrides = {}
  for (const [k, v] of Object.entries(draft) as [keyof Overrides, boolean][]) {
    const [key, role] = k.split(":") as [PermissionKey, Role]
    if (role !== "owner" && v !== defaultCan(role, key)) out[k] = v
  }
  return out
}

/**
 * Role × permission matrix. Clicks go to a local draft; Save writes the overrides to the
 * workspace store (nav and actions follow straight away), Discard throws the draft away.
 */
export function PermissionMatrix({ canEdit }: { canEdit: boolean }) {
  const saved = useWorkspace((s) => s.overrides)
  const saveOverrides = useWorkspace((s) => s.saveOverrides)
  const [draft, setDraft] = useState<Overrides>(saved)
  const [saving, setSaving] = useState(false)

  const changes = PERMISSIONS.reduce(
    (n, p) => n + ROLES.filter((r) => r !== "owner" && can(r, p.key, draft) !== can(r, p.key, saved)).length,
    0
  )
  const customised = Object.keys(normalise(draft)).length

  function toggle(key: PermissionKey, role: Role, on: boolean) {
    if (role === "owner" || !canEdit) return
    setDraft((d) => ({ ...d, [`${key}:${role}`]: on }))
  }

  async function save() {
    setSaving(true)
    await fakeDelay(450, 750)
    const next = normalise(draft)
    saveOverrides(next)
    setDraft(next)
    setSaving(false)
    toast.success(`Permissions saved · ${plural(changes, "change")} live for your staff`)
  }

  function discard() {
    setDraft(saved)
    toast("Changes discarded")
  }

  const cell = (key: PermissionKey, role: Role, label: string) => {
    const on = can(role, key, draft)
    const changed = role !== "owner" && on !== can(role, key, saved)
    return (
      <span className="relative inline-flex">
        <Checkbox
          checked={on}
          disabled={role === "owner" || !canEdit}
          onCheckedChange={(v) => toggle(key, role, v === true)}
          aria-label={`${ROLE_LABEL[role]}: ${label}${role === "owner" ? " (always on for the owner)" : ""}`}
          className={cn(role === "owner" && "opacity-55")}
        />
        {changed && <span aria-hidden className="absolute -top-1 -right-1 size-2 rounded-full bg-amber ring-2 ring-surface" />}
      </span>
    )
  }

  return (
    <section aria-labelledby="perm-title" className="overflow-hidden rounded-xl border border-line bg-surface shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex flex-col">
          <h3 id="perm-title" className="text-h3 text-ink">
            Role permissions
          </h3>
          <span className="text-[12.5px] text-ink-3">Click a box to change what a role can do. Owner always has full access.</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusTag tone={changes ? "amber" : "violet"} aria-live="polite">
            {changes ? `${plural(changes, "unsaved change")}` : "Saved"}
          </StatusTag>
          <AnimatePresence initial={false}>
            {changes > 0 && (
              <motion.span key="actions" variants={pop} initial="hidden" animate="show" exit="exit" className="flex gap-2">
                <Button variant="secondary" size="sm" onClick={discard} disabled={saving}>
                  Discard
                </Button>
                <Button size="sm" onClick={save} disabled={saving}>
                  {saving && <Loader2 className="animate-spin" aria-hidden />}
                  {saving ? "Saving…" : "Save"}
                </Button>
              </motion.span>
            )}
          </AnimatePresence>
          {changes === 0 && customised > 0 && canEdit && (
            <Button variant="ghost" size="sm" onClick={() => setDraft({})}>
              Restore defaults
            </Button>
          )}
        </div>
      </div>

      <div className="hidden overflow-x-auto md:block">
        <Table className="min-w-[860px]">
          <TableHeader>
            <TableRow>
              <TableHead className="w-[28%]">Permission</TableHead>
              {ROLES.map((r) => (
                <TableHead key={r} className="w-[12%] text-center">
                  <span className="inline-flex items-center gap-1">
                    {r === "owner" && <Lock className="size-3" aria-hidden />}
                    {SHORT_LABEL[r]}
                  </span>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {PERMISSIONS.map((p) => (
              <TableRow key={p.key}>
                <TableHead scope="row" className="h-auto py-2.5 font-normal text-ink">
                  <span className="flex flex-col">
                    <b className="text-[13.5px] font-semibold">{p.label}</b>
                    <span className="text-[12px] text-ink-3">{p.desc}</span>
                  </span>
                </TableHead>
                {ROLES.map((r) => (
                  <TableCell key={r} className="text-center">
                    {cell(p.key, r, p.label)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="flex flex-col divide-y divide-line md:hidden" aria-label="Role permissions">
        {PERMISSIONS.map((p) => (
          <li key={p.key} className="flex flex-col gap-2.5 px-4 py-3.5">
            <span className="flex flex-col">
              <b className="text-[13.5px] font-semibold text-ink">{p.label}</b>
              <span className="text-[12px] text-ink-3">{p.desc}</span>
            </span>
            <div className="grid grid-cols-2 gap-x-3 gap-y-2">
              {ROLES.map((r) => (
                <label key={r} className={cn("flex items-center gap-2 text-[12.5px] text-ink-2", r === "owner" && "text-ink-3")}>
                  {cell(p.key, r, p.label)}
                  {SHORT_LABEL[r]}
                </label>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
