import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

import {
  BATCHES,
  JOIN_REQUESTS,
  STAFF,
  STUDENT_COUNTS,
  STUDENT_ME,
  STUDENTS,
  WORKSPACES,
  type AvatarColor,
  type Batch,
  type FeeStatus,
  type Student,
} from "@/data/lms"
import type { Overrides, Role } from "@/lib/permissions"
import { initials as toInitials } from "@/lib/utils"

/* ---------------- Types ---------------- */
export type RequestStatus = "pending" | "approved" | "declined"
export interface JoinRequest {
  id: string
  name: string
  initials: string
  color: AvatarColor
  text: string
  batchId?: string
  courseId?: string
  status: RequestStatus
  /** Existing student record this request belongs to, if any. */
  studentId?: string
  /** True when approving adds a brand-new student to the workspace (counts as "pending" in STUDENT_COUNTS). */
  newStudent: boolean
}

export interface Enrollment {
  studentId: string
  kind: "batch" | "course"
  refId: string
  status: "enrolled" | "pending"
}

export type StaffMember = (typeof STAFF)[number] & { require2fa?: boolean }

export interface StudentWorkspace {
  workspaceId: string
  status: "member" | "pending"
  since?: string
}

export type StudentCounts = typeof STUDENT_COUNTS

export type JoinResult = "enrolled" | "pending" | "invite" | "already"

/* ---------------- Seed ---------------- */
const AVATAR_COLORS: AvatarColor[] = [
  { bg: "#ede9fe", fg: "#5b21b6" },
  { bg: "#dbeafe", fg: "#1e3a8a" },
  { bg: "#d1fae5", fg: "#065f46" },
  { bg: "#fef3c7", fg: "#92400e" },
  { bg: "#fce7f3", fg: "#9d174d" },
  { bg: "#ccfbf1", fg: "#115e59" },
  { bg: "#e0e7ff", fg: "#3730a3" },
]
export const pickAvatarColor = (seed: string): AvatarColor =>
  AVATAR_COLORS[[...seed].reduce((n, c) => n + c.charCodeAt(0), 0) % AVATAR_COLORS.length]

function seedRequests(): JoinRequest[] {
  return JOIN_REQUESTS.map((r) => {
    const existing = STUDENTS.find((s) => s.name === r.name && s.status === "pending")
    return {
      ...r,
      status: "pending" as const,
      studentId: existing?.id,
      newStudent: true,
    }
  })
}

function seedEnrollments(): Enrollment[] {
  const list: Enrollment[] = []
  for (const s of STUDENTS) {
    for (const batchId of s.batchIds) {
      list.push({ studentId: s.id, kind: "batch", refId: batchId, status: s.status === "pending" ? "pending" : "enrolled" })
    }
  }
  // Sanduni's Dilshan Physics courses (see STUDENT_ME.myCourses)
  for (const courseId of ["elec", "mech", "units"]) {
    list.push({ studentId: STUDENT_ME.id, kind: "course", refId: courseId, status: "enrolled" })
  }
  return list
}

const seed = () => ({
  workspaceId: WORKSPACES[0].id,
  classCode: WORKSPACES[0].code,
  approveNewStudents: true,
  students: STUDENTS.map((s) => ({ ...s })) as Student[],
  counts: { ...STUDENT_COUNTS } as StudentCounts,
  joinRequests: seedRequests(),
  batches: BATCHES.map((b) => ({ ...b })) as Batch[],
  enrollments: seedEnrollments(),
  staff: STAFF.map((m) => ({ ...m })) as StaffMember[],
  overrides: {} as Overrides,
  studentWorkspaces: STUDENT_ME.workspaces.map(
    (w): StudentWorkspace => ({
      workspaceId: w.id,
      status: w.status === "pending" ? "pending" : "member",
      since: "since" in w ? w.since : undefined,
    })
  ),
})

type Seed = ReturnType<typeof seed>

/* ---------------- Store ---------------- */
interface WorkspaceState extends Seed {
  // join requests
  approveRequest: (id: string) => void
  declineRequest: (id: string) => void
  approveAll: () => void
  // students
  addStudent: (input: { name: string; phone: string; school: string; batchIds: string[] }) => Student
  assignToBatch: (studentIds: string[], batchId: string) => number
  enrollStudentsInCourse: (studentIds: string[], courseId: string) => number
  setStudentFee: (studentId: string, fee: FeeStatus) => void
  // student-side joining
  joinBatch: (studentId: string, batchId: string) => JoinResult
  enrollCourse: (studentId: string, courseId: string) => JoinResult
  joinWorkspaceByCode: (code: string) => { workspaceId: string; status: StudentWorkspace["status"] | "already" } | null
  // batches
  addBatch: (batch: Omit<Batch, "id">) => Batch
  updateBatch: (id: string, patch: Partial<Batch>) => void
  // staff & permissions
  inviteStaff: (input: { email: string; role: Role; batchIds: string[] | "all"; require2fa: boolean }) => StaffMember
  saveOverrides: (overrides: Overrides) => void
  // settings
  setClassCode: (code: string) => void
  setApproveNewStudents: (on: boolean) => void
  reset: () => void
}

const nextStudentId = (counts: StudentCounts) => `DPA-27-${String(counts.all + 1).padStart(4, "0")}`

export const useWorkspace = create<WorkspaceState>()(
  persist(
    (set, get) => ({
      ...seed(),

      approveRequest: (id) => {
        const s = get()
        const req = s.joinRequests.find((r) => r.id === id)
        if (!req || req.status !== "pending") return

        let students = s.students
        let counts = s.counts
        let enrollments = s.enrollments
        let studentId = req.studentId

        if (req.newStudent) {
          if (studentId) {
            // promote the pending record to an active student with a real ID
            const newId = nextStudentId(counts)
            students = students.map((st) =>
              st.id === studentId
                ? { ...st, id: newId, status: "active", fee: "due", lastActive: "Just now" }
                : st
            )
            enrollments = enrollments.map((e) => (e.studentId === studentId ? { ...e, studentId: newId } : e))
            studentId = newId
          } else {
            studentId = nextStudentId(counts)
            students = [
              {
                id: studentId,
                name: req.name,
                initials: req.initials,
                color: req.color,
                school: "—",
                phone: "—",
                batchIds: req.batchId ? [req.batchId] : [],
                progress: 0,
                attendance: null,
                fee: req.batchId ? "due" : "none",
                lastActive: "Just now",
                status: "active",
              },
              ...students,
            ]
          }
          counts = { ...counts, pending: counts.pending - 1, active: counts.active + 1 }
        }

        if (studentId) {
          const kind = req.batchId ? "batch" : "course"
          const refId = (req.batchId ?? req.courseId)!
          const exists = enrollments.some((e) => e.studentId === studentId && e.kind === kind && e.refId === refId)
          enrollments = exists
            ? enrollments.map((e) =>
                e.studentId === studentId && e.kind === kind && e.refId === refId ? { ...e, status: "enrolled" } : e
              )
            : [...enrollments, { studentId, kind, refId, status: "enrolled" }]
          if (req.batchId) {
            students = students.map((st) =>
              st.id === studentId && !st.batchIds.includes(req.batchId!)
                ? { ...st, batchIds: [...st.batchIds, req.batchId!] }
                : st
            )
          }
        }

        set({
          students,
          counts,
          enrollments,
          joinRequests: s.joinRequests.map((r) => (r.id === id ? { ...r, status: "approved", studentId } : r)),
          batches: req.batchId
            ? s.batches.map((b) => (b.id === req.batchId ? { ...b, students: b.students + 1 } : b))
            : s.batches,
        })
      },

      declineRequest: (id) => {
        const s = get()
        const req = s.joinRequests.find((r) => r.id === id)
        if (!req || req.status !== "pending") return
        set({
          joinRequests: s.joinRequests.map((r) => (r.id === id ? { ...r, status: "declined" } : r)),
          // a declined newcomer leaves the workspace entirely
          students: req.newStudent && req.studentId ? s.students.filter((st) => st.id !== req.studentId) : s.students,
          counts: req.newStudent ? { ...s.counts, pending: s.counts.pending - 1, all: s.counts.all - 1 } : s.counts,
          enrollments: s.enrollments.filter(
            (e) => !(e.studentId === req.studentId && e.status === "pending" && (e.refId === req.batchId || e.refId === req.courseId))
          ),
        })
      },

      approveAll: () => {
        for (const r of get().joinRequests) if (r.status === "pending") get().approveRequest(r.id)
      },

      addStudent: ({ name, phone, school, batchIds }) => {
        const s = get()
        const student: Student = {
          id: nextStudentId(s.counts),
          name: name.trim(),
          initials: toInitials(name),
          color: pickAvatarColor(name),
          school: school.trim() || "—",
          phone: phone.trim(),
          batchIds,
          progress: 0,
          attendance: null,
          fee: batchIds.length ? "due" : "none",
          lastActive: "Never",
          status: "active",
        }
        set({
          students: [student, ...s.students],
          counts: { ...s.counts, all: s.counts.all + 1, active: s.counts.active + 1 },
          enrollments: [
            ...s.enrollments,
            ...batchIds.map((refId) => ({ studentId: student.id, kind: "batch" as const, refId, status: "enrolled" as const })),
          ],
          batches: s.batches.map((b) => (batchIds.includes(b.id) ? { ...b, students: b.students + 1 } : b)),
        })
        return student
      },

      assignToBatch: (studentIds, batchId) => {
        const s = get()
        const added = s.students.filter((st) => studentIds.includes(st.id) && !st.batchIds.includes(batchId))
        if (added.length === 0) return 0
        const addedIds = new Set(added.map((st) => st.id))
        set({
          students: s.students.map((st) => (addedIds.has(st.id) ? { ...st, batchIds: [...st.batchIds, batchId] } : st)),
          enrollments: [
            ...s.enrollments,
            ...added.map((st) => ({ studentId: st.id, kind: "batch" as const, refId: batchId, status: "enrolled" as const })),
          ],
          batches: s.batches.map((b) => (b.id === batchId ? { ...b, students: b.students + added.length } : b)),
        })
        return added.length
      },

      enrollStudentsInCourse: (studentIds, courseId) => {
        const s = get()
        const fresh = studentIds.filter(
          (id) => !s.enrollments.some((e) => e.studentId === id && e.kind === "course" && e.refId === courseId)
        )
        if (fresh.length) {
          set({
            enrollments: [
              ...s.enrollments,
              ...fresh.map((studentId) => ({ studentId, kind: "course" as const, refId: courseId, status: "enrolled" as const })),
            ],
          })
        }
        return fresh.length
      },

      setStudentFee: (studentId, fee) =>
        set({ students: get().students.map((st) => (st.id === studentId ? { ...st, fee } : st)) }),

      joinBatch: (studentId, batchId) => {
        const s = get()
        const batch = s.batches.find((b) => b.id === batchId)
        if (!batch) return "invite"
        const existing = s.enrollments.find((e) => e.studentId === studentId && e.kind === "batch" && e.refId === batchId)
        if (existing) return existing.status === "enrolled" ? "already" : "pending"
        if (batch.joinMode === "invite") return "invite"

        if (batch.joinMode === "open") {
          set({
            enrollments: [...s.enrollments, { studentId, kind: "batch", refId: batchId, status: "enrolled" }],
            batches: s.batches.map((b) => (b.id === batchId ? { ...b, students: b.students + 1 } : b)),
            students: s.students.map((st) =>
              st.id === studentId ? { ...st, batchIds: [...st.batchIds, batchId] } : st
            ),
          })
          return "enrolled"
        }

        const me = s.students.find((st) => st.id === studentId)
        const name = me?.name ?? STUDENT_ME.name
        set({
          enrollments: [...s.enrollments, { studentId, kind: "batch", refId: batchId, status: "pending" }],
          joinRequests: [
            {
              id: `r${Date.now()}`,
              name,
              initials: me?.initials ?? toInitials(name),
              color: me?.color ?? pickAvatarColor(name),
              text: `Wants to join ${batch.name}`,
              batchId,
              status: "pending",
              studentId,
              newStudent: false,
            },
            ...s.joinRequests,
          ],
        })
        return "pending"
      },

      enrollCourse: (studentId, courseId) => {
        const s = get()
        if (s.enrollments.some((e) => e.studentId === studentId && e.kind === "course" && e.refId === courseId)) return "already"
        set({ enrollments: [...s.enrollments, { studentId, kind: "course", refId: courseId, status: "enrolled" }] })
        return "enrolled"
      },

      joinWorkspaceByCode: (code) => {
        const s = get()
        const ws = WORKSPACES.find((w) => w.code.toUpperCase() === code.trim().toUpperCase())
        if (!ws) return null
        if (s.studentWorkspaces.some((m) => m.workspaceId === ws.id)) return { workspaceId: ws.id, status: "already" }
        const status = ws.id === s.workspaceId && s.approveNewStudents ? "pending" : "member"
        set({ studentWorkspaces: [...s.studentWorkspaces, { workspaceId: ws.id, status, since: "Today" }] })
        return { workspaceId: ws.id, status }
      },

      addBatch: (input) => {
        const batch: Batch = { ...input, id: `b${Date.now().toString(36)}` }
        set({ batches: [...get().batches, batch] })
        return batch
      },

      updateBatch: (id, patch) => set({ batches: get().batches.map((b) => (b.id === id ? { ...b, ...patch } : b)) }),

      inviteStaff: ({ email, role, batchIds, require2fa }) => {
        const local = email.split("@")[0].replace(/[._-]+/g, " ")
        const name = local.replace(/\b\w/g, (c) => c.toUpperCase())
        const member: StaffMember = {
          id: `staff-${Date.now().toString(36)}`,
          name,
          initials: toInitials(name),
          email,
          role,
          batchIds,
          lastActive: "—",
          status: "invited",
          color: pickAvatarColor(email),
          require2fa,
        }
        set({ staff: [...get().staff, member] })
        return member
      },

      saveOverrides: (overrides) => set({ overrides }),
      setClassCode: (classCode) => set({ classCode: classCode.trim().toUpperCase() }),
      setApproveNewStudents: (approveNewStudents) => set({ approveNewStudents }),
      reset: () => set(seed()),
    }),
    {
      name: "altrio:workspace",
      version: 1,
      storage: createJSONStorage(() => localStorage),
    }
  )
)

/* ---------------- Selectors ----------------
   Selectors must return stable values (primitives or existing references).
   For derived arrays use `useShallow` or `useMemo` in the component. */
export const selectPendingCount = (s: WorkspaceState) =>
  s.joinRequests.reduce((n, r) => n + (r.status === "pending" ? 1 : 0), 0)
