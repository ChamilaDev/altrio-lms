import { useCallback } from "react"

import { can, type PermissionKey } from "@/lib/permissions"
import { useSession } from "@/store/session"
import { useWorkspace } from "@/store/workspace"

/**
 * Permission check for the signed-in teacher, using the "View as role" role
 * and the saved permission overrides from the workspace store.
 *
 *   const allowed = useCan()
 *   allowed("payments.view")
 */
export function useCan() {
  const role = useSession((s) => s.viewAsRole)
  const overrides = useWorkspace((s) => s.overrides)
  return useCallback((key: PermissionKey) => can(role, key, overrides), [role, overrides])
}
