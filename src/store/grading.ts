import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

import { PAPER_14, STUDENTS, type AvatarColor } from "@/data/lms"

export interface Submission {
  id: string
  paperId: string
  studentId: string
  name: string
  initials: string
  color: AvatarColor
  submittedAt: string
}

export interface Mark {
  scores: number[]
  total: number
  feedback: string
  markedAt: string
}

export const PAPER_14_ID = "p14"

/** Structured answers waiting in the Paper 14 marking queue (sample of the 38). */
const QUEUE: [studentName: string, when: string][] = [
  ["Kavindu Rathnayake", "9:15 am"],
  ["Yasiru Bandara", "8:40 am"],
  ["Sanduni Silva", "9:42 am"],
  ["Hiruni Wijesinghe", "Yesterday"],
  ["Dulmini Perera", "Yesterday"],
  ["Nimesh Fonseka", "Yesterday"],
]

const seedSubmissions = (): Submission[] =>
  QUEUE.flatMap(([name, when], i) => {
    const s = STUDENTS.find((st) => st.name === name)
    return s
      ? [{ id: `sub${i + 1}`, paperId: PAPER_14_ID, studentId: s.id, name: s.name, initials: s.initials, color: s.color, submittedAt: when }]
      : []
  })

const seed = () => ({
  submissions: seedSubmissions(),
  marks: {} as Record<string, Mark>,
  /** Results released to students, per paper. */
  released: {} as Record<string, boolean>,
  /** "Release results when done" switch, per paper. */
  releaseWhenDone: {} as Record<string, boolean>,
})

interface GradingState extends ReturnType<typeof seed> {
  saveMark: (submissionId: string, scores: number[], feedback: string) => void
  clearMark: (submissionId: string) => void
  setReleaseWhenDone: (paperId: string, on: boolean) => void
  releaseResults: (paperId: string) => void
  reset: () => void
}

export const useGrading = create<GradingState>()(
  persist(
    (set, get) => ({
      ...seed(),

      saveMark: (submissionId, scores, feedback) => {
        const total = scores.reduce((a, b) => a + b, 0)
        set({ marks: { ...get().marks, [submissionId]: { scores, total, feedback, markedAt: new Date().toISOString() } } })
        // auto-release once every queued answer for the paper is marked
        const sub = get().submissions.find((s) => s.id === submissionId)
        if (sub && get().releaseWhenDone[sub.paperId]) {
          const all = get().submissions.filter((s) => s.paperId === sub.paperId)
          if (all.every((s) => get().marks[s.id])) get().releaseResults(sub.paperId)
        }
      },

      clearMark: (submissionId) => {
        const marks = { ...get().marks }
        delete marks[submissionId]
        set({ marks })
      },

      setReleaseWhenDone: (paperId, on) => set({ releaseWhenDone: { ...get().releaseWhenDone, [paperId]: on } }),
      releaseResults: (paperId) => set({ released: { ...get().released, [paperId]: true } }),
      reset: () => set(seed()),
    }),
    {
      name: "altrio:grading",
      version: 1,
      storage: createJSONStorage(() => localStorage),
    }
  )
)

/** Structured answers still to mark across the whole paper (38 at the start of the demo). */
export const selectToGrade = (s: Pick<GradingState, "marks">) => Math.max(0, PAPER_14.toMark - Object.keys(s.marks).length)
