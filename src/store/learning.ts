import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

import { STAFF, STUDENTS, STUDENT_ME, type AvatarColor, type Course } from "@/data/lms"
import type { Role } from "@/lib/permissions"
import { DEMO_NOW } from "@/lib/utils"

export interface Note {
  id: string
  courseId: string
  lessonId: string
  /** Video timestamp, "06:12" */
  time: string
  text: string
  createdAt: string
}

export interface QuizAttempt {
  id: string
  quizId: string
  answers: (number | null)[]
  flagged: number[]
  score: number
  of: number
  durationSec: number
  submittedAt: string
}

export interface QaAnswer {
  name: string
  initials: string
  color: AvatarColor
  /** Staff role; answers from staff are highlighted. */
  role?: Role
  text: string
}

export interface QaThread {
  id: string
  courseId: string
  lessonId: string
  name: string
  initials: string
  color: AvatarColor
  /** Video timestamp the question is about, "12:40" */
  time?: string
  text: string
  ago: string
  votes: number
  upvoted: boolean
  mine?: boolean
  answers: QaAnswer[]
}

const staffAnswer = (id: string, text: string): QaAnswer => {
  const s = STAFF.find((m) => m.id === id) ?? STAFF[0]
  return { name: s.name, initials: s.initials, color: s.color, role: s.role, text }
}

const seedQa = (): QaThread[] => [
  {
    id: "qa1", courseId: "elec", lessonId: "u2l2", name: "Kavindu R.", initials: "KR", color: { bg: "#dbeafe", fg: "#1e3a8a" }, time: "12:40", ago: "2h ago", votes: 14, upvoted: false,
    text: "Why is the 4 Ω current (I₁ − I₂) and not (I₂ − I₁)? Does the direction I pick matter?",
    answers: [staffAnswer("ishara", "It doesn’t matter. Pick any direction; if the answer comes out negative, the real current flows the other way.")],
  },
  {
    id: "qa2", courseId: "elec", lessonId: "u2l2", name: "Tharushi P.", initials: "TP", color: { bg: "#dcfce7", fg: "#166534" }, time: "22:10", ago: "Yesterday", votes: 6, upvoted: false,
    text: "In the worked example, can we take the loop clockwise for one loop and anticlockwise for the other?",
    answers: [staffAnswer("dilshan", "Yes. Each loop equation is separate, so each can have its own direction. Just be consistent inside one loop.")],
  },
  {
    id: "qa3", courseId: "elec", lessonId: "u2l2", name: "Minuli K.", initials: "MK", color: { bg: "#fef3c7", fg: "#92400e" }, time: "31:05", ago: "40 min ago", votes: 2, upvoted: false,
    text: "Will the paper give the internal resistance of the cell, or do we take it as zero?",
    answers: [],
  },
  {
    id: "qa4", courseId: "elec", lessonId: "u2l1", name: "Nimesh D.", initials: "ND", color: { bg: "#e0e7ff", fg: "#3730a3" }, time: "08:15", ago: "3 days ago", votes: 9, upvoted: false,
    text: "Is the junction rule true for AC circuits too?",
    answers: [staffAnswer("ishara", "Yes, at every instant. Charge can’t pile up at a junction, so current in equals current out.")],
  },
  {
    id: "qa5", courseId: "elec", lessonId: "u1l1", name: "Hasini W.", initials: "HW", color: { bg: "#fce7f3", fg: "#9d174d" }, time: "19:30", ago: "Last week", votes: 11, upvoted: false,
    text: "If drift velocity is so slow, why does the bulb light up straight away?",
    answers: [staffAnswer("dilshan", "The electric field travels through the wire almost at the speed of light, so electrons everywhere start drifting at once.")],
  },
]

const me = STUDENTS.find((st) => st.id === STUDENT_ME.id)

const todayKey = () => DEMO_NOW.toISOString().slice(0, 10)

const seed = () => ({
  /** Lessons completed inside each course's listed units. */
  completed: { elec: ["u1l1", "u1l2", "u1l3", "u2l1"] } as Record<string, string[]>,
  /** Lessons finished before the units listed in lms.ts (elec: 23 + 4 shown = 27 of 42 = 64%). */
  earlierDone: { elec: 23 } as Record<string, number>,
  /** Courses without a lesson list just carry a percentage (STUDENT_ME.myCourses). */
  fixedPercent: { mech: 82, org: 41, vec: 23, units: 100 } as Record<string, number>,
  /** Last lesson opened per course. */
  current: { [STUDENT_ME.continue.courseId]: STUDENT_ME.continue.lessonId } as Record<string, string>,
  notes: [
    { id: "n1", courseId: "elec", lessonId: "u2l2", time: "03:40", text: "Junction rule: total current in = total current out (charge is conserved).", createdAt: "2026-12-09T19:20:00+05:30" },
    { id: "n2", courseId: "elec", lessonId: "u2l2", time: "11:05", text: "Loop rule: pick a direction and stick to it. EMF in that direction is +, IR drops are −.", createdAt: "2026-12-09T19:31:00+05:30" },
  ] as Note[],
  quizAttempts: [] as QuizAttempt[],
  qa: seedQa(),
  streakDays: STUDENT_ME.streakDays,
  bestStreak: STUDENT_ME.bestStreak,
  weekMinutes: STUDENT_ME.weekMinutes,
  weekGoalMinutes: STUDENT_ME.weekGoalMinutes,
  lastStudyDay: "2026-12-09",
})

interface LearningState extends ReturnType<typeof seed> {
  completeLesson: (courseId: string, lessonId: string) => void
  uncompleteLesson: (courseId: string, lessonId: string) => void
  setCurrentLesson: (courseId: string, lessonId: string) => void
  addNote: (note: Omit<Note, "id" | "createdAt">) => Note
  removeNote: (id: string) => void
  recordQuizAttempt: (attempt: Omit<QuizAttempt, "id" | "submittedAt">) => QuizAttempt
  logStudy: (minutes: number) => void
  askQuestion: (input: Pick<QaThread, "courseId" | "lessonId" | "text" | "time">) => QaThread
  toggleUpvote: (id: string) => void
  reset: () => void
}

export const useLearning = create<LearningState>()(
  persist(
    (set, get) => ({
      ...seed(),

      completeLesson: (courseId, lessonId) => {
        const done = get().completed[courseId] ?? []
        if (done.includes(lessonId)) return
        set({ completed: { ...get().completed, [courseId]: [...done, lessonId] } })
        get().logStudy(0)
      },

      uncompleteLesson: (courseId, lessonId) =>
        set({
          completed: {
            ...get().completed,
            [courseId]: (get().completed[courseId] ?? []).filter((id) => id !== lessonId),
          },
        }),

      setCurrentLesson: (courseId, lessonId) => set({ current: { ...get().current, [courseId]: lessonId } }),

      addNote: (input) => {
        const note: Note = { ...input, id: `n${Date.now().toString(36)}`, createdAt: new Date().toISOString() }
        set({ notes: [note, ...get().notes] })
        return note
      },

      removeNote: (id) => set({ notes: get().notes.filter((n) => n.id !== id) }),

      recordQuizAttempt: (input) => {
        const attempt: QuizAttempt = { ...input, id: `qa${Date.now().toString(36)}`, submittedAt: new Date().toISOString() }
        set({ quizAttempts: [...get().quizAttempts, attempt] })
        get().logStudy(Math.round(input.durationSec / 60))
        return attempt
      },

      /** Adds study minutes; the first activity of a new day extends the streak. */
      logStudy: (minutes) => {
        const s = get()
        const today = todayKey()
        const newDay = s.lastStudyDay !== today
        const streakDays = newDay ? s.streakDays + 1 : s.streakDays
        set({
          weekMinutes: s.weekMinutes + Math.max(0, minutes),
          streakDays,
          bestStreak: Math.max(s.bestStreak, streakDays),
          lastStudyDay: today,
        })
      },

      askQuestion: (input) => {
        const thread: QaThread = {
          ...input,
          id: `qa${Date.now().toString(36)}`,
          name: STUDENT_ME.name,
          initials: me?.initials ?? "SS",
          color: me?.color ?? { bg: "#fce7f3", fg: "#9d174d" },
          ago: "Just now",
          votes: 0,
          upvoted: false,
          mine: true,
          answers: [],
        }
        set({ qa: [thread, ...get().qa] })
        return thread
      },

      toggleUpvote: (id) =>
        set({
          qa: get().qa.map((t) => (t.id === id ? { ...t, upvoted: !t.upvoted, votes: t.votes + (t.upvoted ? -1 : 1) } : t)),
        }),

      reset: () => set(seed()),
    }),
    {
      name: "altrio:learning",
      version: 1,
      storage: createJSONStorage(() => localStorage),
    }
  )
)

type ProgressSource = Pick<LearningState, "completed" | "earlierDone" | "fixedPercent">

/** Course progress in % for the signed-in student. */
export function courseProgress(s: ProgressSource, course: Pick<Course, "id" | "lessons" | "units">): number {
  if (course.units?.length) {
    const done = (s.earlierDone[course.id] ?? 0) + (s.completed[course.id]?.length ?? 0)
    return Math.min(100, Math.round((done / Math.max(1, course.lessons)) * 100))
  }
  return s.fixedPercent[course.id] ?? 0
}

/** Lessons done in a course, counting the ones before the listed units. */
export function lessonsDone(s: ProgressSource, courseId: string): number {
  return (s.earlierDone[courseId] ?? 0) + (s.completed[courseId]?.length ?? 0)
}
