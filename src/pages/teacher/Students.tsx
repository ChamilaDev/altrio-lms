import { Book, Layers, MessageSquare, Plus, QrCode, Search, Upload, Users, X } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useEffect, useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { toast } from "sonner"

import { ChipGroup } from "@/components/shared/ChipGroup"
import { CodeBox } from "@/components/shared/CodeBox"
import { EmptyState } from "@/components/shared/EmptyState"
import { PageHeader } from "@/components/shared/PageHeader"
import { AddStudentDialog } from "@/components/teacher/AddStudentDialog"
import { PickDialog, SendSmsDialog } from "@/components/teacher/StudentActionDialogs"
import { StudentDetailSheet } from "@/components/teacher/StudentDetailSheet"
import { StudentTable, type RowAction } from "@/components/teacher/StudentTable"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import type { StudentStatus } from "@/data/lms"
import { useCan } from "@/hooks/use-can"
import { pop, rise, stagger } from "@/lib/motion"
import { plural } from "@/lib/utils"
import { useCourses } from "@/store/courses"
import { useWorkspace, type WorkspaceStudent } from "@/store/workspace"

type Tab = "all" | StudentStatus
const TABS: Tab[] = ["all", "active", "pending", "inactive"]
const TAB_LABEL: Record<Tab, string> = { all: "All", active: "Active", pending: "Pending", inactive: "Inactive" }

type DialogState =
  | { kind: "assign"; ids: string[] }
  | { kind: "enroll"; ids: string[] }
  | { kind: "sms"; ids: string[] }
  | { kind: "move"; student: WorkspaceStudent }
  | null

const digits = (s: string) => s.replace(/\D/g, "")

export default function TStudents() {
  const ws = useWorkspace()
  const courses = useCourses((s) => s.courses)
  const allowed = useCan()
  const can = {
    manage: allowed("students.manage"),
    assign: allowed("students.assign"),
    approve: allowed("students.approve"),
    sms: allowed("comms.send"),
  }

  const [params, setParams] = useSearchParams()
  const tabParam = params.get("tab")
  const tab: Tab = TABS.includes(tabParam as Tab) ? (tabParam as Tab) : "all"
  const batchFilter = params.get("batch") ?? "all"
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [addOpen, setAddOpen] = useState(false)
  const [dialog, setDialog] = useState<DialogState>(null)
  const [viewingId, setViewingId] = useState<string | null>(null)
  const [highlightId, setHighlightId] = useState<string | null>(null)

  const setParam = (key: string, value: string | null) =>
    setParams(
      (p) => {
        const n = new URLSearchParams(p)
        if (value === null || value === "all") n.delete(key)
        else n.set(key, value)
        return n
      },
      { replace: true }
    )

  // "Add student" from the Create menu / dashboard arrives as ?add=1
  const addFromUrl = params.get("add") === "1"
  const addDialogOpen = addOpen || addFromUrl
  const onAddOpenChange = (open: boolean) => {
    setAddOpen(open)
    if (!open && addFromUrl) setParam("add", null)
  }

  useEffect(() => {
    if (!highlightId) return
    const t = window.setTimeout(() => setHighlightId(null), 2400)
    return () => window.clearTimeout(t)
  }, [highlightId])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    const qd = digits(q)
    return ws.students.filter((s) => {
      if (tab !== "all" && s.status !== tab) return false
      if (batchFilter !== "all" && !s.batchIds.includes(batchFilter)) return false
      if (!q) return true
      return (
        s.name.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.school.toLowerCase().includes(q) ||
        (qd.length >= 3 && (digits(s.phone).includes(qd) || digits(s.parentPhone ?? "").includes(qd)))
      )
    })
  }, [ws.students, tab, batchFilter, query])

  const selectedIds = ws.students.filter((s) => selected.has(s.id)).map((s) => s.id)
  const filtered = tab !== "all" || batchFilter !== "all" || query.trim() !== ""
  const nameOf = (id: string) => ws.students.find((s) => s.id === id)?.name.split(" ")[0] ?? "Student"
  const who = (ids: string[]) => (ids.length === 1 ? nameOf(ids[0]) : plural(ids.length, "student"))

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }
  function toggleAll(checked: boolean) {
    setSelected((prev) => {
      const next = new Set(prev)
      for (const s of visible) {
        if (checked) next.add(s.id)
        else next.delete(s.id)
      }
      return next
    })
  }

  function onRowAction(action: RowAction, s: WorkspaceStudent) {
    const first = s.name.split(" ")[0]
    switch (action) {
      case "view":
        return setViewingId(s.id)
      case "move":
        return setDialog({ kind: "move", student: s })
      case "sms":
        return setDialog({ kind: "sms", ids: [s.id] })
      case "deactivate":
        ws.setStudentStatus(s.id, "inactive")
        return toast(`${first} deactivated`, {
          action: { label: "Undo", onClick: () => useWorkspace.getState().setStudentStatus(s.id, "active") },
        })
      case "reactivate":
        ws.setStudentStatus(s.id, "active")
        return toast.success(`${first} is active again`)
      case "approve":
      case "decline": {
        const req = ws.joinRequests.find((r) => r.studentId === s.id && r.status === "pending")
        if (!req) return toast.error("No pending request for this student")
        if (action === "approve") {
          ws.approveRequest(req.id)
          toast.success(`${first} approved`)
        } else {
          ws.declineRequest(req.id)
          toast(`${first}’s request declined`)
        }
        setSelected((prev) => {
          const next = new Set(prev)
          next.delete(s.id)
          return next
        })
      }
    }
  }

  const batchOptions = ws.batches.map((b) => ({ value: b.id, label: b.name, hint: `${b.students} students` }))
  const courseOptions = courses
    .filter((c) => c.status !== "draft")
    .map((c) => ({ value: c.id, label: c.title, hint: c.level }))

  return (
    <>
      <PageHeader
        title="Students"
        description={`${ws.counts.active.toLocaleString("en-US")} active across ${ws.batches.length} batches. Students can be in more than one batch.`}
        actions={
          can.manage && (
            <>
              <Button variant="secondary" onClick={() => toast("Demo only: CSV import is coming soon")}>
                <Upload aria-hidden />
                Import CSV
              </Button>
              <Button onClick={() => setAddOpen(true)}>
                <Plus aria-hidden />
                Add student
              </Button>
            </>
          )
        }
      />

      <motion.div variants={stagger()} initial="hidden" animate="show" className="flex flex-col gap-6">
        {/* Class code */}
        <motion.section
          variants={rise}
          aria-labelledby="code-title"
          className="flex flex-wrap items-center gap-4 rounded-xl border border-line bg-linear-to-r from-brand-soft to-surface to-70% px-5 py-4 shadow-xs"
        >
          <span className="grid size-11 place-items-center rounded-[12px] bg-brand text-primary-foreground">
            <QrCode className="size-[22px]" aria-hidden />
          </span>
          <div className="flex min-w-[220px] flex-1 flex-col">
            <b id="code-title" className="font-semibold text-ink">
              Let students join on their own
            </b>
            <span className="text-[13px] text-ink-2">
              Share the class code or link.{" "}
              {ws.approveNewStudents ? "New joins wait for your approval." : "New joins go straight into the workspace."}
            </span>
          </div>
          <CodeBox code={ws.classCode} />
          <div className="flex items-center gap-2">
            <Label htmlFor="approve-new" className="font-semibold">
              Approve new students
            </Label>
            <Switch
              id="approve-new"
              checked={ws.approveNewStudents}
              disabled={!can.approve}
              onCheckedChange={(on) => {
                ws.setApproveNewStudents(on)
                toast.success(on ? "New students will wait for your approval" : "Students with the code now join straight away")
              }}
            />
          </div>
        </motion.section>

        {/* Table card */}
        <motion.section variants={rise} aria-label="Student list" className="overflow-hidden rounded-xl border border-line bg-surface shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3.5">
            <ChipGroup
              label="Status"
              value={tab}
              onChange={(v) => {
                setParam("tab", v)
                setSelected(new Set())
              }}
              options={TABS.map((t) => ({ value: t, label: TAB_LABEL[t], count: ws.counts[t] }))}
            />
            <div className="flex flex-wrap items-center gap-2">
              <label className="relative flex items-center">
                <span className="sr-only">Search students</span>
                <Search className="pointer-events-none absolute left-3 size-4 text-ink-3" aria-hidden />
                <Input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Name, ID or phone"
                  className="h-9 w-[220px] bg-sunken pl-9 text-[13.5px] shadow-none"
                />
              </label>
              <Select value={batchFilter} onValueChange={(v) => setParam("batch", v)}>
                <SelectTrigger size="sm" className="h-9 min-w-44 font-semibold" aria-label="Filter by batch">
                  <Layers className="text-ink-3" aria-hidden />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper" align="end">
                  <SelectItem value="all">All batches</SelectItem>
                  {ws.batches.map((b) => (
                    <SelectItem key={b.id} value={b.id}>
                      {b.short}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Bulk bar */}
          <AnimatePresence>
            {selectedIds.length > 0 && (
              <motion.div
                variants={pop}
                initial="hidden"
                animate="show"
                exit="exit"
                role="region"
                aria-label="Bulk actions"
                className="flex flex-wrap items-center gap-2.5 bg-deep px-4 py-2.5 text-primary-foreground"
              >
                <b className="text-[13px] font-semibold" aria-live="polite">
                  {selectedIds.length} selected
                </b>
                <span className="flex-1" />
                {can.assign && (
                  <>
                    <Button size="sm" className="bg-deep-2 hover:bg-deep-2/70" onClick={() => setDialog({ kind: "assign", ids: selectedIds })}>
                      <Layers aria-hidden />
                      Assign to batch
                    </Button>
                    <Button size="sm" className="bg-deep-2 hover:bg-deep-2/70" onClick={() => setDialog({ kind: "enroll", ids: selectedIds })}>
                      <Book aria-hidden />
                      Enroll in course
                    </Button>
                  </>
                )}
                {can.sms && (
                  <Button size="sm" className="bg-deep-2 hover:bg-deep-2/70" onClick={() => setDialog({ kind: "sms", ids: selectedIds })}>
                    <MessageSquare aria-hidden />
                    Send SMS
                  </Button>
                )}
                <Button size="sm" variant="ghost" className="text-deep-ink hover:bg-deep-2 hover:text-primary-foreground" onClick={() => setSelected(new Set())}>
                  <X aria-hidden />
                  Clear
                </Button>
              </motion.div>
            )}
          </AnimatePresence>

          {visible.length === 0 ? (
            <EmptyState
              icon={Users}
              title={filtered ? "No students match" : "No students yet"}
              description={filtered ? "Try another tab, batch or search." : "Add your first student or share your class code."}
              action={
                filtered ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setQuery("")
                      setParams({}, { replace: true })
                    }}
                  >
                    Clear filters
                  </Button>
                ) : (
                  can.manage && (
                    <Button size="sm" onClick={() => setAddOpen(true)}>
                      <Plus aria-hidden />
                      Add student
                    </Button>
                  )
                )
              }
            />
          ) : (
            <StudentTable
              students={visible}
              batches={ws.batches}
              courses={courses}
              enrollments={ws.enrollments}
              selected={selected}
              onToggle={toggle}
              onToggleAll={toggleAll}
              onAction={onRowAction}
              can={can}
              highlightId={highlightId}
            />
          )}

          <div className="flex items-center justify-between border-t border-line px-4 py-3 text-[13px] text-ink-3">
            <span>
              Showing {visible.length} of {ws.counts[tab].toLocaleString("en-US")}
              {tab !== "all" && ` ${TAB_LABEL[tab].toLowerCase()}`}
            </span>
            <span className="hidden sm:inline">{ws.smsCredits.toLocaleString("en-US")} SMS credits left</span>
          </div>
        </motion.section>
      </motion.div>

      <AddStudentDialog
        open={addDialogOpen}
        onOpenChange={onAddOpenChange}
        onAdded={(id) => {
          setHighlightId(id)
          if (tab === "pending" || tab === "inactive") setParam("tab", null)
        }}
      />

      <PickDialog
        open={dialog?.kind === "assign"}
        onOpenChange={(o) => !o && setDialog(null)}
        title="Assign to batch"
        description={dialog?.kind === "assign" ? `Add ${who(dialog.ids)} to a batch. They keep their other batches.` : ""}
        label="Batch"
        placeholder="Choose a batch"
        options={batchOptions}
        confirmLabel="Assign"
        onConfirm={(batchId) => {
          if (dialog?.kind !== "assign") return
          const n = ws.assignToBatch(dialog.ids, batchId)
          const b = ws.batches.find((x) => x.id === batchId)
          toast.success(n === 0 ? `Already in ${b?.short}` : `${plural(n, "student")} added to ${b?.short}`)
          setSelected(new Set())
        }}
      />

      <PickDialog
        open={dialog?.kind === "enroll"}
        onOpenChange={(o) => !o && setDialog(null)}
        title="Enroll in course"
        description={dialog?.kind === "enroll" ? `Give ${who(dialog.ids)} access to a course.` : ""}
        label="Course"
        placeholder="Choose a course"
        options={courseOptions}
        confirmLabel="Enroll"
        onConfirm={(courseId) => {
          if (dialog?.kind !== "enroll") return
          const n = ws.enrollStudentsInCourse(dialog.ids, courseId)
          const c = courses.find((x) => x.id === courseId)
          toast.success(n === 0 ? `Already enrolled in ${c?.title}` : `${plural(n, "student")} enrolled in ${c?.title}`)
          setSelected(new Set())
        }}
      />

      <PickDialog
        open={dialog?.kind === "move"}
        onOpenChange={(o) => !o && setDialog(null)}
        title="Move to batch"
        description={dialog?.kind === "move" ? `${dialog.student.name} leaves their current batches and joins the one you pick.` : ""}
        label="New batch"
        placeholder="Choose a batch"
        options={batchOptions}
        confirmLabel="Move"
        onConfirm={(batchId) => {
          if (dialog?.kind !== "move") return
          ws.moveStudent(dialog.student.id, batchId)
          toast.success(`${dialog.student.name.split(" ")[0]} moved to ${ws.batches.find((b) => b.id === batchId)?.short}`)
        }}
      />

      <SendSmsDialog
        open={dialog?.kind === "sms"}
        onOpenChange={(o) => !o && setDialog(null)}
        recipients={dialog?.kind === "sms" ? dialog.ids.length : 0}
        credits={ws.smsCredits}
        onSend={(_msg, needed) => {
          if (dialog?.kind !== "sms") return false
          if (!ws.sendSms(needed)) {
            toast.error("Not enough SMS credits")
            return false
          }
          toast.success(`SMS queued for ${who(dialog.ids)} · ${needed} credit${needed === 1 ? "" : "s"} used`)
          setSelected(new Set())
          return true
        }}
      />

      <StudentDetailSheet
        student={ws.students.find((x) => x.id === viewingId) ?? null}
        onOpenChange={(o) => !o && setViewingId(null)}
      />
    </>
  )
}
