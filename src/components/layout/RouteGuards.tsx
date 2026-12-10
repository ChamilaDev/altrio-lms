import type * as React from "react"
import { Navigate, useLocation, useSearchParams } from "react-router-dom"

import { HOME, safeNext, useSession, type AppRole } from "@/store/session"

/** Signed out → /login?next=…; signed in with the other role → that role's home. */
export function RequireRole({ role, children }: { role: AppRole; children: React.ReactNode }) {
  const user = useSession((s) => s.user)
  const location = useLocation()

  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/login?next=${next}`} replace />
  }
  if (user.role !== role) return <Navigate to={HOME[user.role]} replace />
  return children
}

/** /login while signed in → back to ?next (if it belongs to this role) or home. */
export function RedirectIfSignedIn({ children }: { children: React.ReactNode }) {
  const user = useSession((s) => s.user)
  const [params] = useSearchParams()
  if (user) return <Navigate to={safeNext(params.get("next"), user.role) ?? HOME[user.role]} replace />
  return children
}
