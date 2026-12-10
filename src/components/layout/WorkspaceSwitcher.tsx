import { Check, ChevronsUpDown, Plus } from "lucide-react"
import { Link } from "react-router-dom"
import { toast } from "sonner"

import { Avatar } from "@/components/shared/Avatar"
import { StatusTag } from "@/components/shared/StatusTag"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { WORKSPACES } from "@/data/lms"
import { ROLE_LABEL } from "@/lib/permissions"
import { useSession } from "@/store/session"
import { useWorkspace } from "@/store/workspace"

type Workspace = (typeof WORKSPACES)[number]

function SwitcherButton({ ws, subtitle }: { ws: Workspace; subtitle: string }) {
  return (
    <DropdownMenuTrigger
      className="mb-1.5 flex w-full items-center gap-2.5 rounded-[12px] border border-line bg-sunken p-2.5 text-left transition-colors hover:border-line-2 aria-expanded:border-brand-line"
      aria-label={`Workspace: ${ws.name}. Switch workspace`}
    >
      <Avatar name={ws.name} initials={ws.initials} color={ws.color} size={34} shape="rounded" />
      <span className="flex min-w-0 flex-1 flex-col leading-tight">
        <b className="truncate text-[13px] font-semibold text-ink">{ws.name}</b>
        <span className="truncate text-[12px] text-ink-3">{subtitle}</span>
      </span>
      <ChevronsUpDown className="size-4 shrink-0 text-ink-3" aria-hidden />
    </DropdownMenuTrigger>
  )
}

export function TeacherWorkspaceSwitcher() {
  const workspaceId = useWorkspace((s) => s.workspaceId)
  const role = useSession((s) => s.viewAsRole)
  const ws = WORKSPACES.find((w) => w.id === workspaceId) ?? WORKSPACES[0]

  return (
    <DropdownMenu>
      <SwitcherButton ws={ws} subtitle={`${ROLE_LABEL[role]} · ${ws.plan}`} />
      <DropdownMenuContent align="start" className="w-[var(--radix-dropdown-menu-trigger-width)] min-w-56">
        <DropdownMenuLabel className="group-label">Your workspaces</DropdownMenuLabel>
        <DropdownMenuItem className="gap-2.5">
          <Avatar name={ws.name} initials={ws.initials} color={ws.color} size={26} shape="rounded" />
          <span className="flex-1 truncate">{ws.name}</span>
          <Check className="size-4 text-brand" aria-label="Current" />
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => toast("Demo only: one workspace per teacher")}>
          <Plus aria-hidden />
          Create workspace
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function StudentWorkspaceSwitcher({ onNavigate }: { onNavigate?: () => void }) {
  const memberships = useWorkspace((s) => s.studentWorkspaces)
  const currentId = useSession((s) => s.studentWorkspaceId)
  const setWorkspace = useSession((s) => s.setStudentWorkspace)

  const members = memberships.filter((m) => m.status === "member")
  const current = WORKSPACES.find((w) => w.id === currentId) ?? WORKSPACES[0]
  const index = Math.max(0, members.findIndex((m) => m.workspaceId === current.id))

  return (
    <DropdownMenu>
      <SwitcherButton ws={current} subtitle={`${index + 1} of ${members.length} workspaces`} />
      <DropdownMenuContent align="start" className="w-[var(--radix-dropdown-menu-trigger-width)] min-w-60">
        <DropdownMenuLabel className="group-label">My workspaces</DropdownMenuLabel>
        {memberships.map((m) => {
          const ws = WORKSPACES.find((w) => w.id === m.workspaceId)
          if (!ws) return null
          const pending = m.status === "pending"
          return (
            <DropdownMenuItem
              key={ws.id}
              disabled={pending}
              className="gap-2.5"
              onSelect={() => {
                setWorkspace(ws.id)
                toast.success(`Switched to ${ws.name}`)
              }}
            >
              <Avatar name={ws.name} initials={ws.initials} color={ws.color} size={26} shape="rounded" />
              <span className="flex-1 truncate">{ws.name}</span>
              {pending ? (
                <StatusTag tone="amber">Pending</StatusTag>
              ) : (
                ws.id === current.id && <Check className="size-4 text-brand" aria-label="Current" />
              )}
            </DropdownMenuItem>
          )
        })}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/s/join" onClick={onNavigate}>
            <Plus aria-hidden />
            Join another workspace
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
