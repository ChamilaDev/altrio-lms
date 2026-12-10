import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

import { DEMO_ACCOUNTS, STUDENT_ME } from "@/data/lms"
import type { Role } from "@/lib/permissions"

export type AppRole = "teacher" | "student"
export type DemoAccount = (typeof DEMO_ACCOUNTS)[number]

export const HOME: Record<AppRole, string> = { teacher: "/t", student: "/s" }

/** Only same-app paths for the given role are allowed as ?next= targets (no open redirects). */
export function safeNext(next: string | null, role: AppRole): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return null
  return next === HOME[role] || next.startsWith(`${HOME[role]}/`) || next.startsWith(`${HOME[role]}?`) ? next : null
}

interface SessionState {
  user: DemoAccount | null
  remember: boolean
  /** Staff role the teacher is "viewing as" (Settings → View as role). Owner by default. */
  viewAsRole: Role
  /** Workspace shown in the student shell (the teacher always works in "dpa"). */
  studentWorkspaceId: string

  signIn: (email: string, password: string, remember?: boolean) => DemoAccount | null
  signOut: () => void
  setViewAsRole: (role: Role) => void
  setStudentWorkspace: (id: string) => void
  reset: () => void
}

const initial = {
  user: null,
  remember: true,
  viewAsRole: "owner" as Role,
  studentWorkspaceId: STUDENT_ME.workspaces[0].id,
}

export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      ...initial,

      signIn: (email, password, remember = true) => {
        const account =
          DEMO_ACCOUNTS.find(
            (a) => a.email.toLowerCase() === email.trim().toLowerCase() && a.password === password
          ) ?? null
        if (account) set({ user: account, remember, viewAsRole: "owner" })
        return account
      },
      signOut: () => set({ user: null, viewAsRole: "owner" }),
      setViewAsRole: (viewAsRole) => set({ viewAsRole }),
      setStudentWorkspace: (studentWorkspaceId) => set({ studentWorkspaceId }),
      /** Keeps the signed-in user; resets everything else. */
      reset: () => set({ viewAsRole: initial.viewAsRole, studentWorkspaceId: initial.studentWorkspaceId }),
    }),
    {
      name: "altrio:session",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // "Remember me" off → the session is kept in memory only and a reload signs out.
      partialize: (s) => ({
        user: s.remember ? s.user : null,
        remember: s.remember,
        viewAsRole: s.viewAsRole,
        studentWorkspaceId: s.studentWorkspaceId,
      }),
    }
  )
)
