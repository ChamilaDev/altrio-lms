import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

import { COURSES, LIBRARY_STATS, type Course, type Lesson, type Unit } from "@/data/lms"

export type Release = NonNullable<Lesson["release"]>

export interface CourseSettings {
  allowComments: boolean
  lockNextUntilDone: boolean
  completionRule: "all-lessons" | "lessons-and-quizzes" | "final-paper"
  certificate: boolean
  passMark: number
  sellSeparately: boolean
}

export interface McqOption {
  id: string
  text: string
}
export interface McqQuestion {
  id: string
  text: string
  options: McqOption[]
  correctId: string | null
  marks: number
}
/** Editor content that the seed data doesn't carry: notes, files and MCQs per lesson. */
export interface LessonContent {
  notes?: string
  /** Page body for text lessons. */
  body?: string
  /** Live class platform and room. */
  where?: string
  attachments?: string[]
  /** Uploaded video or document file. */
  file?: { name: string; size: string; detail?: string }
  downloadable?: boolean
  questions?: McqQuestion[]
  timeLimit?: number
}

const defaultSettings: CourseSettings = {
  allowComments: true,
  lockNextUntilDone: false,
  completionRule: "lessons-and-quizzes",
  certificate: true,
  passMark: 60,
  sellSeparately: false,
}

const opt = (id: string, text: string): McqOption => ({ id, text })

const seedContent = (): Record<string, LessonContent> => ({
  u1l2: {
    notes: "Watch the full video, then try the 5 practice questions below. Bring your answers to Thursday’s class.",
    attachments: ["Practice questions.pdf", "Answer sheet.pdf"],
  },
  u1l3: {
    notes: "20 questions, 30 minutes. You can try it twice; your best score counts.",
    timeLimit: 30,
    questions: [
      {
        id: "q1",
        text: "Three 6 Ω resistors are connected in parallel. What is the effective resistance?",
        options: [opt("a", "18 Ω"), opt("b", "6 Ω"), opt("c", "3 Ω"), opt("d", "2 Ω")],
        correctId: "d",
        marks: 1,
      },
      {
        id: "q2",
        text: "A wire is stretched to twice its length. Its resistance becomes",
        options: [opt("a", "R / 2"), opt("b", "R"), opt("c", "2R"), opt("d", "4R")],
        correctId: "d",
        marks: 1,
      },
    ],
  },
  u2l3: {
    notes: "Read pages 1–8 before Thursday’s class.",
    file: { name: "Unit 2 notes — Kirchhoff’s laws.pdf", size: "2.4 MB", detail: "8 pages" },
    downloadable: false,
  },
  u2l1: { file: { name: "kirchhoff-part-1.mp4", size: "612 MB", detail: "41 min · HD + data saver" } },
  u2l2: { file: { name: "kirchhoff-part-2.mp4", size: "571 MB", detail: "38 min · HD + data saver" } },
})

const seed = () => ({
  courses: structuredClone(COURSES) as Course[],
  settings: {
    elec: { ...defaultSettings, lockNextUntilDone: true },
    mech: { ...defaultSettings, sellSeparately: true },
    prac: { ...defaultSettings, sellSeparately: true },
  } as Record<string, CourseSettings>,
  content: seedContent(),
  libraryStats: { ...LIBRARY_STATS },
})

interface CoursesState extends ReturnType<typeof seed> {
  updateCourse: (id: string, patch: Partial<Course>) => void
  addCourse: (course: Omit<Course, "id">) => Course
  addUnit: (courseId: string, title: string) => Unit
  renameUnit: (courseId: string, unitId: string, title: string) => void
  addLesson: (courseId: string, unitId: string, lesson: Omit<Lesson, "id">) => Lesson
  updateLesson: (courseId: string, lessonId: string, patch: Partial<Lesson>) => void
  removeLesson: (courseId: string, lessonId: string) => void
  moveLesson: (courseId: string, unitId: string, from: number, to: number) => void
  setRelease: (courseId: string, lessonId: string, release: Release) => void
  updateSettings: (courseId: string, patch: Partial<CourseSettings>) => void
  updateContent: (lessonId: string, patch: Partial<LessonContent>) => void
  reset: () => void
}

const countLessons = (units: Unit[] | undefined) => units?.reduce((n, u) => n + u.lessons.length, 0) ?? 0
const uid = (p: string) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`

export const useCourses = create<CoursesState>()(
  persist(
    (set, get) => {
      /** Apply a change to one course's units and keep its lesson count in step. */
      const editUnits = (courseId: string, fn: (units: Unit[]) => Unit[]) =>
        set({
          courses: get().courses.map((c) => {
            if (c.id !== courseId) return c
            const units = fn(c.units ?? [])
            const before = countLessons(c.units)
            const after = countLessons(units)
            return { ...c, units, lessons: c.lessons + (after - before) }
          }),
        })

      return {
        ...seed(),

        updateCourse: (id, patch) => set({ courses: get().courses.map((c) => (c.id === id ? { ...c, ...patch } : c)) }),

        addCourse: (input) => {
          const course: Course = { ...input, id: uid("c") }
          set({ courses: [...get().courses, course] })
          return course
        },

        addUnit: (courseId, title) => {
          const unit: Unit = { id: uid("u"), title, lessons: [] }
          editUnits(courseId, (units) => [...units, unit])
          return unit
        },

        renameUnit: (courseId, unitId, title) =>
          editUnits(courseId, (units) => units.map((u) => (u.id === unitId ? { ...u, title } : u))),

        addLesson: (courseId, unitId, input) => {
          const lesson: Lesson = { ...input, id: uid("l") }
          editUnits(courseId, (units) =>
            units.map((u) => (u.id === unitId ? { ...u, lessons: [...u.lessons, lesson] } : u))
          )
          return lesson
        },

        updateLesson: (courseId, lessonId, patch) =>
          editUnits(courseId, (units) =>
            units.map((u) => ({ ...u, lessons: u.lessons.map((l) => (l.id === lessonId ? { ...l, ...patch } : l)) }))
          ),

        removeLesson: (courseId, lessonId) =>
          editUnits(courseId, (units) => units.map((u) => ({ ...u, lessons: u.lessons.filter((l) => l.id !== lessonId) }))),

        moveLesson: (courseId, unitId, from, to) =>
          editUnits(courseId, (units) =>
            units.map((u) => {
              if (u.id !== unitId || to < 0 || to >= u.lessons.length) return u
              const lessons = [...u.lessons]
              const [moved] = lessons.splice(from, 1)
              lessons.splice(to, 0, moved)
              return { ...u, lessons }
            })
          ),

        setRelease: (courseId, lessonId, release) => get().updateLesson(courseId, lessonId, { release }),

        updateSettings: (courseId, patch) =>
          set({
            settings: {
              ...get().settings,
              [courseId]: { ...(get().settings[courseId] ?? defaultSettings), ...patch },
            },
          }),

        updateContent: (lessonId, patch) =>
          set({ content: { ...get().content, [lessonId]: { ...get().content[lessonId], ...patch } } }),

        reset: () => set(seed()),
      }
    },
    {
      name: "altrio:courses",
      version: 2,
      // v2 adds lesson content and more course settings; start from fresh seed data
      migrate: () => seed() as unknown as CoursesState,
      storage: createJSONStorage(() => localStorage),
    }
  )
)

export const getCourseSettings = (settings: Record<string, CourseSettings>, courseId: string): CourseSettings => ({
  ...defaultSettings,
  ...settings[courseId],
})
