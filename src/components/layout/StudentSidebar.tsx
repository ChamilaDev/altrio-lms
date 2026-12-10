import { Award, Book, Compass, Flame, House, Radio, Settings, SquareCheckBig, Wallet } from "lucide-react"

import { NavGroupLabel, NavItem, Logo, UserRow, type NavItemDef } from "@/components/layout/SidebarParts"
import { StudentWorkspaceSwitcher } from "@/components/layout/WorkspaceSwitcher"
import { STUDENT_ME } from "@/data/lms"
import { useLearning } from "@/store/learning"
import { useSession } from "@/store/session"

export function StudentSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const user = useSession((s) => s.user)
  const streak = useLearning((s) => s.streakDays)

  const inProgress = STUDENT_ME.myCourses.filter((c) => c.progress < 100).length

  const learn: NavItemDef[] = [
    { to: "/s", label: "Home", icon: House, end: true },
    { to: `/s/courses/${STUDENT_ME.continue.courseId}`, label: "My courses", icon: Book, count: inProgress, activePrefix: "/s/courses" },
    { to: "/s/assignments", label: "Assignments", icon: SquareCheckBig, count: STUDENT_ME.due.length },
    { to: "/s/live", label: "Live classes", icon: Radio },
    { to: "/s/join", label: "Join & enroll", icon: Compass },
  ]
  const account: NavItemDef[] = [
    { to: "/s/fees", label: "My fees", icon: Wallet },
    { to: "/s/certificates", label: "Certificates", icon: Award },
    { to: "/s/settings", label: "Settings", icon: Settings },
  ]

  return (
    <div className="flex min-h-full flex-col gap-1">
      <div className="px-1.5 pt-1 pb-3">
        <Logo />
      </div>
      <StudentWorkspaceSwitcher onNavigate={onNavigate} />

      <nav aria-label="Main" className="flex flex-col gap-0.5">
        <NavGroupLabel>Learn</NavGroupLabel>
        {learn.map((item) => (
          <NavItem key={item.to} item={item} onNavigate={onNavigate} />
        ))}
        <NavGroupLabel>Account</NavGroupLabel>
        {account.map((item) => (
          <NavItem key={item.to} item={item} onNavigate={onNavigate} />
        ))}
      </nav>

      <span className="flex-1" />

      <div className="mt-4 flex flex-col gap-2 rounded-[14px] bg-deep p-3.5 text-primary-foreground">
        <span className="flex items-center gap-2 text-[13px] text-gold">
          <Flame className="size-4" aria-hidden />
          <b className="font-semibold">{streak}-day streak</b>
        </span>
        <span className="text-[12px] text-deep-ink">Study today to keep it going.</span>
      </div>

      {user && <UserRow name={user.name} subtitle={STUDENT_ME.stream} initials={user.initials} color={user.color} />}
    </div>
  )
}
