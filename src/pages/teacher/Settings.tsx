import { Check, X } from "lucide-react"
import { toast } from "sonner"

import { PageHeader } from "@/components/shared/PageHeader"
import { ResetDemoButton } from "@/components/shared/ResetDemoButton"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { can, PERMISSIONS, ROLE_LABEL, ROLES, type Role } from "@/lib/permissions"
import { useSession } from "@/store/session"
import { useWorkspace } from "@/store/workspace"

/** Placeholder Settings: workspace name and class code come in a later step. The demo controls work now. */
export default function TSettings() {
  const role = useSession((s) => s.viewAsRole)
  const setRole = useSession((s) => s.setViewAsRole)
  const overrides = useWorkspace((s) => s.overrides)

  return (
    <>
      <PageHeader title="Settings" description="Workspace name, class code and demo controls." />

      <section className="rounded-xl border border-line bg-surface shadow-xs" aria-labelledby="demo-title">
        <div className="border-b border-line px-5 py-4">
          <h3 id="demo-title" className="text-h3">
            Demo controls
          </h3>
          <p className="text-[13px] text-ink-3">Only in the demo. Try the app as a staff role, or start over.</p>
        </div>
        <div className="flex flex-wrap items-end gap-6 px-5 py-5">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="view-as">View as role</Label>
            <Select
              value={role}
              onValueChange={(v) => {
                setRole(v as Role)
                toast.success(`Now viewing as ${ROLE_LABEL[v as Role]}`)
              }}
            >
              <SelectTrigger id="view-as" className="w-60">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ROLES.map((r) => (
                  <SelectItem key={r} value={r}>
                    {ROLE_LABEL[r]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <ResetDemoButton />
        </div>
        <div className="border-t border-line px-5 py-4">
          <p className="mb-2.5 text-[13px] font-semibold text-ink">What a {ROLE_LABEL[role]} can do</p>
          <ul className="grid gap-x-6 gap-y-1.5 text-[13px] sm:grid-cols-2 lg:grid-cols-3">
            {PERMISSIONS.map((p) => {
              const on = can(role, p.key, overrides)
              return (
                <li key={p.key} className={on ? "flex items-center gap-2 text-ink" : "flex items-center gap-2 text-ink-3"}>
                  {on ? <Check className="size-4 text-green" aria-hidden /> : <X className="size-4" aria-hidden />}
                  <span>
                    <span className="sr-only">{on ? "Allowed: " : "Not allowed: "}</span>
                    {p.label}
                  </span>
                </li>
              )
            })}
          </ul>
          <p className="mt-3 text-[12px] text-ink-3">Change these in Staff &amp; permissions. Nav items and buttons follow straight away.</p>
        </div>
      </section>
    </>
  )
}
