import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

import { STUDENT_ME, type Course } from "@/data/lms"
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
