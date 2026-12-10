import { toast } from "sonner"

import { PageHeader } from "@/components/shared/PageHeader"
import { ResetDemoButton } from "@/components/shared/ResetDemoButton"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ROLE_LABEL, ROLES, type Role } from "@/lib/permissions"
import { useSession } from "@/store/session"

/** Placeholder Settings: workspace name and class code come in a later step. The demo controls work now. */
export default function TSettings() {
  const role = useSession((s) => s.viewAsRole)
  const setRole = useSession((s) => s.setViewAsRole)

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
      </section>
    </>
  )
}
