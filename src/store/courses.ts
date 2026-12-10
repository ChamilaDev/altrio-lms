import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

import { COURSES, LIBRARY_STATS, type Course, type Lesson, type Unit } from "@/data/lms"

export type Release = NonNullable<Lesson["release"]>

export interface CourseSettings {
  allowComments: boolean
  lockNextUntilDone: boolean
  completionRule: "all-lessons" | "lessons-and-quizzes" | "final-paper"
  certificate: boolean
}

const defaultSettings: CourseSettings = {
  allowComments: true,
  lockNextUntilDone: false,
  completionRule: "lessons-and-quizzes",
  certificate: true,
}

const seed = () => ({
  courses: structuredClone(COURSES) as Course[],
  settings: { elec: { ...defaultSettings, lockNextUntilDone: true } } as Record<string, CourseSettings>,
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

        reset: () => set(seed()),
      }
    },
    {
      name: "altrio:courses",
      version: 1,
      storage: createJSONStorage(() => localStorage),
    }
  )
)

export const getCourseSettings = (settings: Record<string, CourseSettings>, courseId: string): CourseSettings =>
  settings[courseId] ?? defaultSettings
