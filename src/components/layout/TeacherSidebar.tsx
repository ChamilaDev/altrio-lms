import { Book, House, Layers, Megaphone, Radio, Settings, Shield, SquareCheckBig, Users, Wallet } from "lucide-react"

import { NavGroupLabel, NavItem, Logo, UserRow, type NavItemDef } from "@/components/layout/SidebarParts"
import { TeacherWorkspaceSwitcher } from "@/components/layout/WorkspaceSwitcher"
import { ProgressBar } from "@/components/shared/ProgressBar"
import { WORKSPACES } from "@/data/lms"
import { useCan } from "@/hooks/use-can"
import { NAV_PERMISSION } from "@/lib/permissions"
import { selectToGrade, useGrading } from "@/store/grading"
import { useSession } from "@/store/session"
import { useWorkspace } from "@/store/workspace"

export function TeacherSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const user = useSession((s) => s.user)
  const studentsTotal = useWorkspace((s) => s.counts.all)
  const toGrade = useGrading(selectToGrade)
  const allowed = useCan()

  const ws = WORKSPACES[0]
  const visible = (item: NavItemDef) => {
    const key = NAV_PERMISSION[item.to]
    return !key || allowed(key)
  }

  const workspace: NavItemDef[] = [
    { to: "/t", label: "Dashboard", icon: House, end: true },
    { to: "/t/students", label: "Students", icon: Users, count: studentsTotal },
    { to: "/t/batches", label: "Batches & teams", icon: Layers },
    { to: "/t/courses", label: "Courses", icon: Book },
    { to: "/t/assessments", label: "Assessments", icon: SquareCheckBig, count: toGrade },
    { to: "/t/live", label: "Live classes", icon: Radio },
  ].filter(visible)

  const manage: NavItemDef[] = [
    { to: "/t/payments", label: "Payments", icon: Wallet },
    { to: "/t/staff", label: "Staff & permissions", icon: Shield },
    { to: "/t/announcements", label: "Announcements", icon: Megaphone },
    { to: "/t/settings", label: "Settings", icon: Settings },
  ].filter(visible)

  const storagePct = (ws.storageUsedGb / ws.storageGb) * 100

  return (
    <div className="flex min-h-full flex-col gap-1">
      <div className="px-1.5 pt-1 pb-3">
        <Logo />
      </div>
      <TeacherWorkspaceSwitcher />

      <nav aria-label="Main" className="flex flex-col gap-0.5">
        <NavGroupLabel>Workspace</NavGroupLabel>
        {workspace.map((item) => (
          <NavItem key={item.to} item={item} onNavigate={onNavigate} />
        ))}
        {manage.length > 0 && <NavGroupLabel>Manage</NavGroupLabel>}
        {manage.map((item) => (
          <NavItem key={item.to} item={item} onNavigate={onNavigate} />
        ))}
      </nav>

      <span className="flex-1" />

      <div className="mt-4 flex flex-col gap-2.5 rounded-[14px] bg-brand-soft p-3.5">
        <div className="flex items-center justify-between text-[12px]">
          <b className="font-semibold text-brand-ink">Storage</b>
          <span className="text-ink-2 tabular-nums">
            {ws.storageUsedGb} of {ws.storageGb} GB
          </span>
        </div>
        <ProgressBar value={storagePct} label="Storage used" />
        <span className="text-[12px] text-ink-2">Videos use 31.2 GB</span>
      </div>

      {user && <UserRow name={user.name} subtitle={user.email} initials={user.initials} color={user.color} />}
    </div>
  )
}
