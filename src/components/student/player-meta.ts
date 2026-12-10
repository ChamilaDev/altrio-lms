import type { Lesson, Unit } from "@/data/lms"
import { DEMO_NOW, formatDate, formatTime } from "@/lib/utils"
import type { LessonContent } from "@/store/courses"

/* ---------------- Time ---------------- */

/** 860 → "14:20", 3725 → "1:02:05" */
export function clock(sec: number): string {
  const s = Math.max(0, Math.floor(sec))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const r = String(s % 60).padStart(2, "0")
  return h ? `${h}:${String(m).padStart(2, "0")}:${r}` : `${String(m).padStart(2, "0")}:${r}`
}

/** "14:20" → 860; null when it isn't a timestamp. */
export function parseClock(text: string): number | null {
  const m = text.match(/^(?:(\d+):)?(\d{1,2}):(\d{2})$/)
  if (!m) return null
  return Number(m[1] ?? 0) * 3600 + Number(m[2]) * 60 + Number(m[3])
}

/** Video length from the lesson meta ("Video · 38 min"); the continue lesson has an exact length. */
export function lessonSeconds(lesson: Lesson): number {
  if (lesson.id === "u2l2") return 38 * 60 + 5
  const min = Number(lesson.meta.match(/(\d+)\s*min/)?.[1] ?? 20)
  return min * 60
}

export const SPEEDS = [0.75, 1, 1.25, 1.5, 2] as const
export const QUALITIES = ["Auto (720p)", "1080p", "720p", "480p", "360p · data saver"] as const
export type Quality = (typeof QUALITIES)[number]

/* ---------------- YouTube ---------------- */

/** The 11-character video id from any usual YouTube link, or null if the link isn't a real video. */
export function youtubeId(url?: string): string | null {
  if (!url) return null
  let u: URL
  try {
    u = new URL(url)
  } catch {
    return null
  }
  const host = u.hostname.replace(/^www\.|^m\./, "")
  let id: string | null = null
  if (host === "youtu.be") id = u.pathname.slice(1)
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (u.pathname === "/watch") id = u.searchParams.get("v")
    else id = u.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1] ?? null
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null
}

/* ---------------- Locks ---------------- */

export type LessonState = "done" | "current" | "open" | "locked"

export interface PlayerLesson extends Lesson {
  unitId: string
  unitTitle: string
  unitIndex: number
  locked: boolean
  /** Why it's locked, for the sidebar and screen readers. */
  lockNote?: string
  /** Sidebar second line. */
  sub: string
}

/** Flattens a course's units (drafts hidden) and works out which lessons the student can open. */
export function playerLessons(units: Unit[], done: string[], lockNextUntilDone: boolean): PlayerLesson[] {
  const out: PlayerLesson[] = []
  units.forEach((u, ui) => {
    /** Once a scheduled lesson in a unit is still closed, the lessons after it wait for it. */
    let heldBy: string | undefined
    u.lessons
      .filter((l) => !l.draft)
      .forEach((l) => {
        const prev = out[out.length - 1]
        let locked = false
        let lockNote: string | undefined
        let sub = l.meta
        if (l.release && typeof l.release === "object") {
          const at = new Date(`${l.release.date}:00+05:30`)
          if (at > DEMO_NOW) {
            locked = true
            lockNote = `Opens ${formatDate(at)}, ${formatTime(at)}`
            sub = lockNote
            heldBy = lockNote
          }
        } else if (l.release === "afterPrevious" && lockNextUntilDone && prev && !done.includes(prev.id)) {
          locked = true
          lockNote = `Finish “${prev.title}” first`
          sub = `${l.meta} · after previous`
        } else if (heldBy) {
          locked = true
          lockNote = heldBy
        }
        out.push({ ...l, unitId: u.id, unitTitle: u.title, unitIndex: ui + 1, locked, lockNote, sub })
      })
  })
  return out
}

/* ---------------- Chapters ---------------- */

export interface Chapter {
  at: number
  title: string
}

const CHAPTERS: Record<string, Chapter[]> = {
  u2l2: [
    { at: 0.16, title: "Junction rule" },
    { at: 0.29, title: "Loop rule" },
    { at: 0.55, title: "Worked example" },
    { at: 0.82, title: "Exam-style question" },
  ],
  u2l1: [
    { at: 0.12, title: "Why we need Kirchhoff" },
    { at: 0.4, title: "Charge conservation" },
    { at: 0.7, title: "Practice circuits" },
  ],
  u1l1: [
    { at: 0.1, title: "What is current?" },
    { at: 0.45, title: "Drift velocity" },
    { at: 0.75, title: "I = nAvq" },
  ],
}

/** Chapter markers as fractions of the video. */
export const chaptersFor = (lessonId: string): Chapter[] =>
  CHAPTERS[lessonId] ?? [
    { at: 0.2, title: "Introduction" },
    { at: 0.5, title: "Main idea" },
    { at: 0.8, title: "Summary" },
  ]

/* ---------------- Exercises ---------------- */

export interface Exercise {
  prompt: string
  options: string[]
  answer: number
  right: string
  wrong: string
}

export const EXERCISES: Record<string, Exercise> = {
  u2l2: {
    prompt: "In a loop, the sum of the potential differences is equal to…",
    options: ["the sum of the EMFs in the loop", "zero only when there is one cell", "the current times the total resistance", "the power dissipated"],
    answer: 0,
    right: "Correct. Energy is conserved around any closed loop.",
    wrong: "Not quite. Around a closed loop, the IR drops add up to the total EMF.",
  },
  u2l1: {
    prompt: "Currents of 3 A and 2 A flow into a junction. One wire carries current out. That current is",
    options: ["1 A", "5 A", "6 A", "1.5 A"],
    answer: 1,
    right: "Correct. Current in = current out, so 3 + 2 = 5 A.",
    wrong: "Not quite. Charge is conserved at a junction: add the currents flowing in.",
  },
  u1l1: {
    prompt: "A current of 2 A flows for 10 s. The charge that passes is",
    options: ["0.2 C", "5 C", "12 C", "20 C"],
    answer: 3,
    right: "Correct. Q = It = 2 × 10 = 20 C.",
    wrong: "Not quite. Use Q = It.",
  },
  u1l2: {
    prompt: "In the experiment, doubling the voltage across the resistor made the current",
    options: ["halve", "stay the same", "double", "four times bigger"],
    answer: 2,
    right: "Correct. For an ohmic resistor, I ∝ V.",
    wrong: "Not quite. Ohm’s law says V = IR, so I rises in step with V.",
  },
  u2l3: {
    prompt: "Kirchhoff’s second law is a statement of conservation of",
    options: ["charge", "energy", "momentum", "mass"],
    answer: 1,
    right: "Correct. It’s energy per unit charge around a closed loop.",
    wrong: "Not quite. The first law is about charge; the second is about energy.",
  },
}

/* ---------------- Resources ---------------- */

export interface Resource {
  kind: "PDF" | "Link" | "Sheet" | "File"
  title: string
  detail?: string
  href?: string
}

const RESOURCES: Record<string, Resource[]> = {
  u2l2: [
    { kind: "PDF", title: "Kirchhoff notes.pdf", detail: "2.4 MB" },
    { kind: "Link", title: "PhET circuit simulator", detail: "phet.colorado.edu", href: "https://phet.colorado.edu/en/simulations/circuit-construction-kit-dc" },
    { kind: "Sheet", title: "Exercise 2.3", detail: "12 problems with answers" },
  ],
  u2l1: [{ kind: "PDF", title: "Kirchhoff part 1 slides.pdf", detail: "1.1 MB" }],
}

/** Resources for a lesson: the seeded list plus anything the teacher attached in the builder. */
export function resourcesFor(lessonId: string, content?: LessonContent): Resource[] {
  const list = [...(RESOURCES[lessonId] ?? [])]
  if (content?.file && content.downloadable !== false && !/\.mp4$/i.test(content.file.name))
    list.push({ kind: "File", title: content.file.name, detail: content.file.size })
  for (const a of content?.attachments ?? []) {
    if (!list.some((r) => r.title === a)) list.push({ kind: /\.pdf$/i.test(a) ? "PDF" : "File", title: a })
  }
  return list
}
