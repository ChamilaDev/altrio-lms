import { GraduationCap, Presentation } from "lucide-react"
import { useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { toast } from "sonner"

import { Logo } from "@/components/layout/SidebarParts"
import { Avatar } from "@/components/shared/Avatar"
import { DEMO_ACCOUNTS } from "@/data/lms"
import { fakeDelay } from "@/lib/utils"
import { HOME, safeNext, useSession } from "@/store/session"

/**
 * Temporary sign-in: one-click demo accounts so the guarded shells can be used.
 * The full two-column page from reference/Main.dc.html replaces this.
 */
export default function SignIn() {
  const signIn = useSession((s) => s.signIn)
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [pending, setPending] = useState<string | null>(null)

  async function go(account: (typeof DEMO_ACCOUNTS)[number]) {
    setPending(account.email)
    await fakeDelay(400, 700)
    const user = signIn(account.email, account.password)
    setPending(null)
    if (!user) return toast.error("Those details don't match a demo account")
    toast.success(`Signed in as ${user.name.split(" ")[0]}`)
    navigate(safeNext(params.get("next"), user.role) ?? HOME[user.role], { replace: true })
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-bg px-5 py-12">
      <div className="flex w-full max-w-md flex-col gap-6">
        <Logo />
        <div className="flex flex-col gap-1">
          <h1 className="text-h1">Welcome back</h1>
          <p className="text-ink-3">Pick a demo account to continue.</p>
        </div>
        <ul className="flex flex-col gap-3">
          {DEMO_ACCOUNTS.map((a) => {
            const Icon = a.role === "teacher" ? Presentation : GraduationCap
            const busy = pending === a.email
            return (
              <li key={a.email}>
                <button
                  type="button"
                  onClick={() => go(a)}
                  disabled={pending !== null}
                  aria-busy={busy}
                  className="flex w-full items-center gap-3 rounded-xl border border-line bg-surface p-4 text-left shadow-xs transition-[border-color,transform] hover:-translate-y-0.5 hover:border-brand-line disabled:opacity-60"
                >
                  <Avatar name={a.name} initials={a.initials} color={a.color} size={40} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <b className="font-semibold text-ink">{busy ? "Signing in…" : `Sign in as ${a.name.split(" ")[0]}`}</b>
                    <span className="truncate text-[13px] text-ink-3">{a.subtitle}</span>
                  </span>
                  <span className="flex items-center gap-1.5 rounded-sm bg-brand-soft px-2 py-1 text-[12px] font-semibold text-brand-ink">
                    <Icon className="size-3.5" aria-hidden />
                    {a.role === "teacher" ? "Teacher" : "Student"}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </main>
  )
}
