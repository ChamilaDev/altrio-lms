import type { LucideIcon } from "lucide-react"
import { LogOut } from "lucide-react"
import type * as React from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { toast } from "sonner"

import { Avatar } from "@/components/shared/Avatar"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import type { AvatarColor } from "@/data/lms"
import { cn } from "@/lib/utils"
import { useSession } from "@/store/session"

/** Violet rounded square with the open-book mark + "Altrio" + small LMS tag. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5 font-display text-[21px] font-bold tracking-[-0.02em] text-ink", className)}>
      <span className="grid size-[34px] place-items-center rounded-lg bg-brand text-primary-foreground">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5zM12 6.5V19" />
        </svg>
      </span>
      Altrio
      <span className="-ml-1 rounded-sm bg-brand-soft px-[7px] py-[3px] font-sans text-[11px] font-bold tracking-[0.08em] text-brand-ink">
        LMS
      </span>
    </span>
  )
}

export function NavGroupLabel({ children }: { children: React.ReactNode }) {
  return <p className="group-label px-3 pt-3.5 pb-1.5">{children}</p>
}

export interface NavItemDef {
  to: string
  label: string
  icon: LucideIcon
  count?: number
  /** Match only the exact path (for /t and /s). */
  end?: boolean
  /** Treat any path under this prefix as active (e.g. /s/courses for "My courses"). */
  activePrefix?: string
}

export function NavItem({ item, onNavigate }: { item: NavItemDef; onNavigate?: () => void }) {
  const { pathname } = useLocation()
  const on = item.activePrefix
    ? pathname.startsWith(item.activePrefix)
    : item.end
      ? pathname === item.to
      : pathname === item.to || pathname.startsWith(`${item.to}/`)
  const Icon = item.icon

  return (
    <Link
      to={item.to}
      onClick={onNavigate}
      aria-current={on ? "page" : undefined}
      className={cn(
        "flex h-10 items-center gap-3 rounded-lg px-3 text-[14.5px] transition-colors",
        on ? "bg-brand-soft font-semibold text-brand-ink" : "font-medium text-ink-2 hover:bg-hover hover:text-ink"
      )}
    >
      <Icon className="size-[18px] shrink-0" aria-hidden />
      <span className="truncate">{item.label}</span>
      {item.count !== undefined && item.count > 0 && (
        <span
          className={cn(
            "ml-auto grid h-5 min-w-[22px] place-items-center rounded-full px-1.5 text-[11.5px] font-bold tabular-nums",
            on ? "bg-brand text-primary-foreground" : "bg-sunken text-ink-2"
          )}
        >
          <span className="sr-only">, </span>
          {item.count.toLocaleString("en-US")}
        </span>
      )}
    </Link>
  )
}

export function UserRow({ name, subtitle, initials, color }: { name: string; subtitle: string; initials: string; color: AvatarColor }) {
  const signOut = useSession((s) => s.signOut)
  const navigate = useNavigate()

  function handleSignOut() {
    signOut()
    navigate("/login", { replace: true })
    toast.success("Signed out")
  }

  return (
    <div className="mt-1.5 flex items-center gap-2.5 border-t border-line px-2 pt-2.5">
      <Avatar name={name} initials={initials} color={color} size={34} />
      <span className="flex min-w-0 flex-1 flex-col leading-tight">
        <b className="truncate text-[13px] font-semibold text-ink">{name}</b>
        <span className="truncate text-[12px] text-ink-3">{subtitle}</span>
      </span>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" size="icon-sm" onClick={handleSignOut} aria-label="Sign out" className="text-ink-3">
            <LogOut aria-hidden />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="top">Sign out</TooltipContent>
      </Tooltip>
    </div>
  )
}
