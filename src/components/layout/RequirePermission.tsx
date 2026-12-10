import { ShieldOff } from "lucide-react"
import type * as React from "react"
import { Link } from "react-router-dom"
import { toast } from "sonner"

import { EmptyState } from "@/components/shared/EmptyState"
import { Button } from "@/components/ui/button"
import { useCan } from "@/hooks/use-can"
import { PERMISSIONS, ROLE_LABEL, type PermissionKey } from "@/lib/permissions"
import { useSession } from "@/store/session"

/**
 * Route-level check for staff permissions. The sidebar already hides pages a role can't use;
 * this covers typed URLs and old bookmarks.
 */
export function RequirePermission({ perm, children }: { perm: PermissionKey; children: React.ReactNode }) {
  const allowed = useCan()
  const role = useSession((s) => s.viewAsRole)
  const setRole = useSession((s) => s.setViewAsRole)
  if (allowed(perm)) return children

  const label = PERMISSIONS.find((p) => p.key === perm)?.label.toLowerCase() ?? perm
  return (
    <EmptyState
      icon={ShieldOff}
      title="You don’t have access to this page"
      description={`The ${ROLE_LABEL[role]} role can’t ${label}. Ask the workspace owner to change your permissions.`}
      action={
        <div className="flex flex-wrap justify-center gap-2">
          <Button asChild variant="secondary">
            <Link to="/t">Go to dashboard</Link>
          </Button>
          {role !== "owner" && (
            <Button
              onClick={() => {
                setRole("owner")
                toast.success("Back to Owner view")
              }}
            >
              Back to Owner view
            </Button>
          )}
        </div>
      }
    />
  )
}
