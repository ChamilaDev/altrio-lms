import { Info, LayoutGrid } from "lucide-react"
import { motion } from "motion/react"
import { useMemo, useState } from "react"
import { toast } from "sonner"

import { Avatar } from "@/components/shared/Avatar"
import { ChipGroup } from "@/components/shared/ChipGroup"
import { EmptyState } from "@/components/shared/EmptyState"
import { PageHeader } from "@/components/shared/PageHeader"
import { SectionCard } from "@/components/shared/SectionCard"
import { StatusTag } from "@/components/shared/StatusTag"
import { CatalogItemCard } from "@/components/student/CatalogItemCard"
import { JoinCodeInput } from "@/components/student/JoinCodeInput"
import { EXTERNAL_CATALOG, findWorkspace, type Workspace } from "@/components/student/student-meta"
import { STUDENT_ME, WORKSPACES } from "@/data/lms"
import { useCatalog, type CatalogItem } from "@/hooks/use-catalog"
import { rise, stagger } from "@/lib/motion"
import { cn, fakeDelay, plural } from "@/lib/utils"
import { useSession } from "@/store/session"
import { useWorkspace } from "@/store/workspace"

type Filter = "all" | "Batch" | "Course" | "Team"

export default function SJoin() {
  const me = STUDENT_ME.id
  const selected = useSession((s) => s.studentWorkspaceId)
  const select = useSession((s) => s.setStudentWorkspace)
  const memberships = useWorkspace((s) => s.studentWorkspaces)
  const enrollments = useWorkspace((s) => s.enrollments)
  const batches = useWorkspace((s) => s.batches)
  const homeId = useWorkspace((s) => s.workspaceId)
  const approveNew = useWorkspace((s) => s.approveNewStudents)
  const joinWorkspaceByCode = useWorkspace((s) => s.joinWorkspaceByCode)
  const joinBatch = useWorkspace((s) => s.joinBatch)
  const enrollCourse = useWorkspace((s) => s.enrollCourse)
  const requestExternal = useWorkspace((s) => s.requestExternal)

  const [code, setCode] = useState("")
  const [joining, setJoining] = useState(false)
  const [busyKey, setBusyKey] = useState<string | null>(null)
  const [filter, setFilter] = useState<Filter>("all")

  const ws = WORKSPACES.find((w) => w.id === selected) ?? WORKSPACES[0]
  const membership = memberships.find((m) => m.workspaceId === ws.id)
  const items = useCatalog(ws.id)
  const shown = filter === "all" ? items : items.filter((i) => i.kind === filter)
  const codeMatch = findWorkspace(code)

  const filters = useMemo(
    () => [
      { value: "all" as const, label: "All", count: items.length },
      { value: "Batch" as const, label: "Batches", count: items.filter((i) => i.kind === "Batch").length },
      { value: "Course" as const, label: "Courses", count: items.filter((i) => i.kind === "Course").length },
      { value: "Team" as const, label: "Teams", count: items.filter((i) => i.kind === "Team").length },
    ],
    [items]
  )

  const needsApproval = (w: Workspace) => w.id === homeId && approveNew

  /** "2 batches · 3 courses" for members, "Requested Tuesday" while pending. */
  const workspaceMeta = (wsId: string, status: string, since?: string) => {
    if (status === "pending") return `Requested ${since ?? "recently"}`
    const mine = enrollments.filter((e) => e.studentId === me && e.status === "enrolled")
    let b = 0
    let c = 0
    if (wsId === homeId) {
      b = mine.filter((e) => e.kind === "batch" && batches.some((x) => x.id === e.refId)).length
      c = mine.filter((e) => e.kind === "course" && !e.refId.includes(":")).length
    } else {
      for (const it of EXTERNAL_CATALOG[wsId] ?? []) {
        const inIt = it.mode === "in" || mine.some((e) => e.refId === `${wsId}:${it.id}`)
        if (!inIt) continue
        if (it.kind === "Course") c++
        else b++
      }
    }
    if (!b && !c) return "Nothing joined yet"
    return [b && plural(b, "batch", "batches"), c && plural(c, "course")].filter(Boolean).join(" · ")
  }

  const openWorkspace = (w: Workspace) => {
    select(w.id)
    setFilter("all")
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  const joinByCode = async (w: Workspace) => {
    setJoining(true)
    await fakeDelay(600)
    const res = joinWorkspaceByCode(w.code)
    setJoining(false)
    if (!res) return
    setCode("")
    select(res.workspaceId)
    setFilter("all")
    if (res.status === "pending") toast.success(`Request sent to ${w.name}`, { description: "You’ll see their catalog once they approve you." })
    else toast.success(`You joined ${w.name}`, { description: "Pick a course or batch below to get started." })
  }

  const act = async (item: CatalogItem) => {
    if (!item.action) return
    setBusyKey(item.key)
    await fakeDelay(500)
    const a = item.action
    let res
    if (a.type === "batch") res = joinBatch(me, a.batchId)
    else if (a.type === "course") res = enrollCourse(me, a.courseId)
    else if (a.type === "external-course") res = enrollCourse(me, a.refId)
    else res = requestExternal(me, a.refId)
    setBusyKey(null)

    if (res === "enrolled") toast.success(item.kind === "Course" ? `Enrolled in ${item.title}` : `Joined ${item.title}`, { description: "It’s in My courses now." })
    else if (res === "pending") toast.success(`Request sent to ${ws.name}`, { description: `${item.title} · the teacher or their staff will approve you.` })
    else if (res === "invite") toast.error(`${item.title} is invite only`, { description: "Ask your teacher to add you." })
    else toast(`You’re already in ${item.title}`)
  }

  const locked = membership?.status === "pending"

  return (
    <motion.div variants={stagger(0.06)} initial="hidden" animate="show" className="flex flex-col gap-5">
      <PageHeader title="Join & enroll" description="Join a teacher with their class code, then pick the batches and courses you want." />

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <SectionCard
          title="Join a teacher’s workspace"
          subtitle="Ask your teacher for their class code, or scan the QR on their class notice."
          bodyClassName="px-5 pb-5"
        >
          <JoinCodeInput
            value={code}
            onChange={setCode}
            membership={codeMatch ? memberships.find((m) => m.workspaceId === codeMatch.id) : undefined}
            needsApproval={needsApproval}
            busy={joining}
            onJoin={joinByCode}
            onOpen={openWorkspace}
          />
        </SectionCard>

        <SectionCard title="My workspaces" subtitle="Pick one to see its catalog." bodyClassName="p-2">
          {memberships.length ? (
            <ul className="flex flex-col">
              {memberships.map((m) => {
                const w = WORKSPACES.find((x) => x.id === m.workspaceId)
                if (!w) return null
                const on = w.id === ws.id
                return (
                  <li key={w.id}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => openWorkspace(w)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-hover",
                        on && "bg-brand-soft hover:bg-brand-soft"
                      )}
                    >
                      <Avatar name={w.name} initials={w.initials} color={w.color} shape="rounded" size={34} />
                      <span className="min-w-0 flex-1">
                        <b className="block truncate text-[13px] text-ink">{w.name}</b>
                        <span className="block text-[12px] text-ink-3">{workspaceMeta(w.id, m.status, m.since)}</span>
                      </span>
                      <StatusTag tone={m.status === "member" ? "green" : "amber"}>{m.status === "member" ? "Member" : "Pending"}</StatusTag>
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : (
            <EmptyState variant="plain" title="No workspaces yet" description="Enter a class code to join your first teacher." />
          )}
        </SectionCard>
      </div>

      <motion.section
        id="catalog"
        variants={rise}
        aria-labelledby="catalog-title"
        className="scroll-mt-20 rounded-xl border border-line bg-surface shadow-xs"
      >
        <header className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-4">
          <Avatar name={ws.name} initials={ws.initials} color={ws.color} shape="rounded" size={42} />
          <div className="min-w-0 flex-1">
            <h2 id="catalog-title" className="text-h2 text-ink">
              {ws.name}
            </h2>
            <p className="text-[13px] text-ink-3">
              {ws.subject} · {ws.students.toLocaleString("en-US")} students
            </p>
          </div>
          <ChipGroup options={filters} value={filter} onChange={setFilter} label="Show in catalog" />
        </header>

        {locked && (
          <p className="mx-5 mt-4 flex items-center gap-2 rounded-lg bg-amber-bg px-3 py-2 text-[13px] text-amber">
            <Info aria-hidden className="size-4 shrink-0" />
            Your request to join {ws.name} is waiting. You can enroll once the teacher approves you.
          </p>
        )}

        <div className="p-5">
          {shown.length ? (
            <motion.ul
              key={`${ws.id}-${filter}`}
              variants={stagger(0.04)}
              initial="hidden"
              animate="show"
              className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
            >
              {shown.map((item) => (
                <li key={item.key}>
                  <CatalogItemCard item={item} locked={locked} busy={busyKey === item.key} onAction={act} />
                </li>
              ))}
            </motion.ul>
          ) : (
            <EmptyState
              variant="plain"
              icon={LayoutGrid}
              title={filter === "all" ? "Nothing in this catalog yet" : `No ${filters.find((f) => f.value === filter)?.label.toLowerCase()} here`}
              description="Your teacher hasn’t published anything of this kind yet."
            />
          )}
        </div>
      </motion.section>

      <motion.aside variants={rise} className="flex items-start gap-3 rounded-xl border border-brand-line bg-brand-soft/60 px-5 py-4">
        <Info aria-hidden className="mt-0.5 size-4.5 shrink-0 text-brand-ink" />
        <div>
          <b className="text-[14px] text-ink">How joining works</b>
          <p className="mt-0.5 text-[13px] leading-relaxed text-ink-2">
            Open courses start right away. Batches ask the teacher or their staff to approve you, and paid batches unlock after your first
            month’s fee is recorded. Your teacher can also add you directly.
          </p>
        </div>
      </motion.aside>
    </motion.div>
  )
}
