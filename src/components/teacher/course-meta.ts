import {
  CirclePlay,
  ClipboardPen,
  FileStack,
  FileText,
  ListChecks,
  Pilcrow,
  Radio,
  SquarePlay,
  type LucideIcon,
} from "lucide-react"

import type { Course, Lesson, LessonType } from "@/data/lms"
import { formatDate, formatTime } from "@/lib/utils"

export interface LessonTypeMeta {
  label: string
  desc: string
  icon: LucideIcon
  /** Soft tile classes (theme tokens). */
  tile: string
  /** Default meta line for a new draft lesson. */
  noun: string
}

export const LESSON_TYPES: Record<LessonType, LessonTypeMeta> = {
  video: { label: "Video lesson", desc: "Upload MP4, we stream it securely", icon: SquarePlay, tile: "bg-brand-soft text-brand", noun: "video" },
  youtube: { label: "YouTube video", desc: "Paste a public or unlisted link", icon: CirclePlay, tile: "bg-red-bg text-red", noun: "YouTube video" },
  pdf: { label: "Notes / PDF", desc: "View-only or downloadable", icon: FileText, tile: "bg-blue-bg text-blue", noun: "notes" },
  quiz: { label: "Quiz / MCQ paper", desc: "Auto-marked, timed, from the bank", icon: ListChecks, tile: "bg-green-bg text-green", noun: "quiz" },
  assignment: { label: "Assignment", desc: "Students upload answers to mark", icon: ClipboardPen, tile: "bg-amber-bg text-amber", noun: "assignment" },
  live: { label: "Live class", desc: "Zoom, Meet or in-person, with attendance", icon: Radio, tile: "bg-teal-bg text-teal", noun: "live class" },
  text: { label: "Text & images", desc: "Write a lesson page", icon: Pilcrow, tile: "bg-sunken text-ink-2", noun: "text lesson" },
  paper: { label: "Past paper", desc: "Upload paper + marking scheme", icon: FileStack, tile: "bg-deep text-brand-3", noun: "past paper" },
}

export const LESSON_TYPE_ORDER: LessonType[] = ["video", "youtube", "pdf", "quiz", "assignment", "live", "text", "paper"]

export function priceLabel(price: Course["price"]): string {
  if (price === "included") return "Included"
  if (price === "free") return "Free"
  return `LKR ${price.toLocaleString("en-US")}`
}

export type ReleaseKind = "now" | "scheduled" | "after"

export function releaseKind(release: Lesson["release"]): ReleaseKind {
  if (!release || release === "now") return "now"
  if (release === "afterPrevious") return "after"
  return "scheduled"
}

export function releaseHelp(release: Lesson["release"]): string {
  const kind = releaseKind(release)
  if (kind === "now") return "Visible to students straight away."
  if (kind === "after") return "Opens when the student finishes the previous lesson."
  const date = (release as { date: string }).date
  const long = formatDate(date, "long").replace(/ \d{4}$/, "")
  return `Opens on ${long.replace(",", "")} at ${formatTime(date)}.`
}

/** Public / unlisted YouTube links: youtu.be/ID, youtube.com/watch?v=ID, /shorts/ID, /embed/ID. */
export function parseYouTube(url: string): string | null {
  try {
    const u = new URL(url.trim())
    const host = u.hostname.replace(/^www\.|^m\./, "")
    if (host === "youtu.be") return u.pathname.slice(1) || null
    if (host === "youtube.com" || host === "youtube-nocookie.com") {
      if (u.pathname === "/watch") return u.searchParams.get("v")
      const m = u.pathname.match(/^\/(shorts|embed|live)\/([^/]+)/)
      return m?.[2] ?? null
    }
  } catch {
    return null
  }
  return null
}

/** Meta line for a draft lesson once it is saved, e.g. "Quiz · 2 MCQ". */
export function publishedMeta(lesson: Lesson, content: { questions?: unknown[]; file?: { detail?: string } } | undefined): string {
  if (!lesson.draft) return lesson.meta
  const q = content?.questions?.length ?? 0
  switch (lesson.type) {
    case "video":
      return content?.file ? "Video · processing" : "Video · no file yet"
    case "youtube":
      return lesson.youtubeUrl ? "YouTube · 9 min" : "YouTube · no link yet"
    case "pdf":
      return content?.file ? `PDF · ${content.file.detail ?? "view only"}` : "PDF · no file yet"
    case "quiz":
      return `Quiz · ${q} MCQ`
    case "paper":
      return `Paper · ${q} MCQ`
    case "assignment":
      return "Assignment · no due date"
    case "live":
      return "Live · time to be set"
    case "text":
      return "Reading"
  }
}
