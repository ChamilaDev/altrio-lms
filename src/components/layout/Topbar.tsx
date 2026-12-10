import {
  Bell,
  Book,
  ClipboardCheck,
  KeyRound,
  Layers,
  Megaphone,
  Menu,
  Plus,
  Radio,
  Search,
  UserPlus,
  Wallet,
  type LucideIcon,
} from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"
import { Link, useMatches, useNavigate } from "react-router-dom"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { FEES_DEC_2026, STUDENT_ME } from "@/data/lms"
import { useCan } from "@/hooks/use-can"
import type { PermissionKey } from "@/lib/permissions"
import { formatLKR } from "@/lib/utils"
import type { RouteHandle } from "@/routes"
import { selectToGrade, useGrading } from "@/store/grading"
import type { AppRole } from "@/store/session"
import { usePayments, CURRENT_MONTH } from "@/store/payments"
import { useWorkspace } from "@/store/workspace"

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent)

function usePageTitle() {
  const matches = useMatches()
  for (let i = matches.length - 1; i >= 0; i--) {
    const title = (matches[i].handle as RouteHandle | undefined)?.title
    if (title) return title
  }
  return "Altrio LMS"
}

/* ---------------- Search ---------------- */
function SearchBox({ role }: { role: AppRole }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [q, setQ] = useState("")

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  return (
    <form
      role="search"
      className="hidden max-w-[460px] flex-1 md:flex"
      onSubmit={(e) => {
        e.preventDefault()
        if (q.trim()) toast(`Search for “${q.trim()}” is demo only`)
      }}
    >
      <label className="flex h-10 w-full items-center gap-2.5 rounded-lg border border-line bg-sunken px-3 text-ink-3 transition-[border-color,box-shadow] focus-within:border-brand focus-within:bg-surface focus-within:ring-3 focus-within:ring-brand-soft">
        <Search className="size-4 shrink-0" aria-hidden />
        <input
          ref={inputRef}
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={role === "teacher" ? "Search students, courses, batches…" : "Search lessons, notes, questions…"}
          aria-label="Search"
          className="min-w-0 flex-1 bg-transparent text-[14px] text-ink outline-none placeholder:text-ink-3 focus-visible:outline-none"
        />
        <kbd className="rounded-[5px] border border-line-2 bg-surface px-1.5 py-px font-sans text-[11px] font-semibold text-ink-3">
          {isMac ? "⌘K" : "Ctrl K"}
        </kbd>
      </label>
    </form>
  )
}

/* ---------------- Notifications ---------------- */
interface Note {
  id: string
  text: string
  meta: string
  to: string
  icon: LucideIcon
}

function useNotifications(role: AppRole): Note[] {
  const pending = useWorkspace((s) => s.joinRequests)
  const toGrade = useGrading(selectToGrade)
  const unpaid = usePayments((s) => s.summaries[CURRENT_MONTH]?.unpaidStudents ?? FEES_DEC_2026.unpaidStudents)
  const outstanding = usePayments((s) => s.summaries[CURRENT_MONTH]?.outstanding ?? FEES_DEC_2026.outstanding)

  return useMemo(() => {
    if (role === "student") {
      const r = STUDENT_ME.latestResult
      return [
        ...STUDENT_ME.due.map((d, i) => ({
          id: `due${i}`,
          text: `${d.kind}: ${d.title}`,
          meta: `Due ${d.due}`,
          to: d.to ?? "/s/assignments",
          icon: ClipboardCheck,
        })),
        { id: "res", text: `${r.paper} result: ${r.score}/${r.of}`, meta: `Rank ${r.rank} of ${r.classSize}`, to: "/s", icon: Book },
      ]
    }
    const reqs = pending.filter((r) => r.status === "pending").length
    const list: Note[] = []
    if (reqs) list.push({ id: "req", text: `${reqs} join request${reqs === 1 ? "" : "s"} waiting`, meta: "Approve from the dashboard", to: "/t", icon: UserPlus })
    if (toGrade) list.push({ id: "grade", text: `${toGrade} answers to mark on Paper 14`, meta: "Marking queue", to: "/t/assessments", icon: ClipboardCheck })
    if (unpaid) list.push({ id: "fees", text: `${unpaid} unpaid for December`, meta: formatLKR(outstanding) + " outstanding", to: "/t/payments", icon: Wallet })
    return list
  }, [role, pending, toGrade, unpaid, outstanding])
}

function NotificationsBell({ role }: { role: AppRole }) {
  const notes = useNotifications(role)
  const [seen, setSeen] = useState(false)
  const unread = seen ? 0 : notes.length

  return (
    <Popover onOpenChange={(open) => open && setSeen(true)}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={unread ? `Notifications, ${unread} new` : "Notifications"}
        >
          <Bell className="size-5" aria-hidden />
          {unread > 0 && (
            <span aria-hidden className="absolute top-2 right-[9px] size-2 rounded-full border-2 border-surface bg-red" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="border-b border-line px-4 py-3">
          <h2 className="text-h3">Notifications</h2>
        </div>
        {notes.length === 0 ? (
          <p className="px-4 py-8 text-center text-[13px] text-ink-3">You're all caught up.</p>
        ) : (
          <ul className="flex flex-col p-1.5">
            {notes.map((n) => (
              <li key={n.id}>
                <Link to={n.to} className="flex items-start gap-3 rounded-lg px-2.5 py-2.5 hover:bg-hover">
                  <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand-ink">
                    <n.icon className="size-4" aria-hidden />
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="text-[13.5px] font-medium text-ink">{n.text}</span>
                    <span className="text-[12px] text-ink-3">{n.meta}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  )
}

/* ---------------- Primary actions ---------------- */
const CREATE_ITEMS: { label: string; to: string; icon: LucideIcon; perm?: PermissionKey }[] = [
  { label: "New course", to: "/t/courses?new=1", icon: Book, perm: "courses.edit" },
  { label: "New batch", to: "/t/batches?new=1", icon: Layers, perm: "students.manage" },
  { label: "Add student", to: "/t/students?add=1", icon: UserPlus, perm: "students.manage" },
  { label: "Schedule live class", to: "/t/live?new=1", icon: Radio, perm: "live.run" },
  { label: "New announcement", to: "/t/announcements?new=1", icon: Megaphone, perm: "comms.send" },
]

function CreateMenu() {
  const allowed = useCan()
  const navigate = useNavigate()
  const items = CREATE_ITEMS.filter((i) => !i.perm || allowed(i.perm))
  if (items.length === 0) return null

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button aria-label="Create">
          <Plus aria-hidden />
          <span className="hidden sm:inline">Create</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {items.map((i) => (
          <DropdownMenuItem key={i.label} onSelect={() => navigate(i.to)}>
            <i.icon aria-hidden />
            {i.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/* ---------------- Top bar ---------------- */
export function Topbar({ role, onMenu }: { role: AppRole; onMenu: () => void }) {
  const title = usePageTitle()

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3.5 border-b border-line bg-surface px-4 md:px-8">
      <title>{`${title} · Altrio LMS`}</title>
      <Button variant="ghost" size="icon" className="-ml-1.5 lg:hidden" onClick={onMenu} aria-label="Open navigation">
        <Menu className="size-5" aria-hidden />
      </Button>
      <h1 className="truncate font-display text-[18px] font-semibold tracking-[-0.01em] text-ink">{title}</h1>
      <span className="flex-1" />
      <SearchBox role={role} />
      <NotificationsBell role={role} />
      {role === "teacher" ? (
        <CreateMenu />
      ) : (
        <Button asChild variant="soft" aria-label="Join with code">
          <Link to="/s/join">
            <KeyRound aria-hidden />
            <span className="hidden sm:inline">Join with code</span>
          </Link>
        </Button>
      )}
    </header>
  )
}

