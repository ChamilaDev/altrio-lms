import { Eye } from "lucide-react"
import { useEffect, useState } from "react"
import { Outlet } from "react-router-dom"
import { toast } from "sonner"

import { StudentSidebar } from "@/components/layout/StudentSidebar"
import { TeacherSidebar } from "@/components/layout/TeacherSidebar"
import { Topbar } from "@/components/layout/Topbar"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { ROLE_LABEL } from "@/lib/permissions"
import { useSession, type AppRole } from "@/store/session"

const DESKTOP = "(min-width: 1024px)"

function Sidebar({ role, onNavigate }: { role: AppRole; onNavigate?: () => void }) {
  return role === "teacher" ? <TeacherSidebar onNavigate={onNavigate} /> : <StudentSidebar onNavigate={onNavigate} />
}

/** Shown while the owner is previewing another staff role (Settings → View as role). */
function ViewAsBanner() {
  const role = useSession((s) => s.viewAsRole)
  const setRole = useSession((s) => s.setViewAsRole)
  if (role === "owner") return null
  return (
    <div role="status" className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-brand-line bg-brand-soft px-4 py-2 text-[13px] text-brand-ink md:px-8">
      <Eye className="size-4" aria-hidden />
      <span>
        Viewing as <b className="font-semibold">{ROLE_LABEL[role]}</b>. Pages and actions this role can't use are hidden.
      </span>
      <Button
        variant="link"
        size="sm"
        className="text-[13px] font-semibold"
        onClick={() => {
          setRole("owner")
          toast.success("Back to Owner view")
        }}
      >
        Back to Owner
      </Button>
    </div>
  )
}

/** Sidebar (248–260px) + top bar + page. Under 1024px the sidebar moves into a Sheet. */
export function AppShell({ role }: { role: AppRole }) {
  const [navOpen, setNavOpen] = useState(false)

  // If the window grows past the breakpoint while the sheet is open, close it.
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP)
    const onChange = (e: MediaQueryListEvent) => e.matches && setNavOpen(false)
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])

  return (
    <div className="flex min-h-dvh bg-bg">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-brand px-4 py-2 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>

      <aside
        aria-label={role === "teacher" ? "Workspace navigation" : "Student navigation"}
        className="sticky top-0 hidden h-dvh w-[256px] shrink-0 overflow-y-auto border-r border-line bg-surface px-3.5 py-4 lg:block"
      >
        <Sidebar role={role} />
      </aside>

      <Sheet open={navOpen} onOpenChange={setNavOpen}>
        <SheetContent side="left" className="w-[280px] gap-0 overflow-y-auto p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SheetDescription className="sr-only">Main menu and workspace switcher</SheetDescription>
          <div className="flex min-h-full flex-col px-3.5 py-4">
            <Sidebar role={role} onNavigate={() => setNavOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar role={role} onMenu={() => setNavOpen(true)} />
        {role === "teacher" && <ViewAsBanner />}
        <main id="main" tabIndex={-1} className="flex flex-1 flex-col gap-6 px-4 pt-5 pb-10 outline-none md:px-8 md:pt-7 md:pb-12">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
