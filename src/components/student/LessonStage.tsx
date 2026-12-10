import { ArrowRight, ChevronLeft, ChevronRight, ClipboardList, Download, FileText, Lock, Play, Radio, ScrollText, Upload } from "lucide-react"
import { useState } from "react"
import { Link } from "react-router-dom"
import { toast } from "sonner"

import { StatusTag } from "@/components/shared/StatusTag"
import { Button } from "@/components/ui/button"
import { QUIZ_RESISTANCE } from "@/data/lms"
import type { LessonContent } from "@/store/courses"
import { useLearning } from "@/store/learning"

import { youtubeId, type PlayerLesson } from "./player-meta"

/* ---------------- YouTube ---------------- */

/** A real embed when the teacher's link is a YouTube video; otherwise a placeholder frame. */
export function YouTubeStage({ lesson }: { lesson: PlayerLesson }) {
  const id = youtubeId(lesson.youtubeUrl)
  if (id) {
    return (
      <div className="aspect-video overflow-hidden rounded-2xl bg-ink">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`}
          title={lesson.title}
          className="size-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    )
  }
  return (
    <div
      role="img"
      aria-label={`YouTube video placeholder: ${lesson.title}`}
      className="relative grid aspect-video place-items-center rounded-2xl bg-ink text-primary-foreground"
    >
      <div className="flex flex-col items-center gap-2.5 px-6 text-center">
        <span className="grid h-12 w-17 place-items-center rounded-xl bg-red">
          <Play aria-hidden className="size-5.5 fill-current" />
        </span>
        <b className="text-[15px]">{lesson.title}</b>
        <span className="text-[12px] text-ink-4">YouTube · plays inside Altrio LMS · {lesson.meta.replace(/^YouTube · /, "")}</span>
      </div>
      <span className="absolute bottom-3 left-1/2 w-max max-w-[90%] -translate-x-1/2 text-center text-[11px] text-ink-4">
        Preview frame. A real YouTube link from the teacher plays here.
      </span>
    </div>
  )
}

/* ---------------- PDF ---------------- */

const PAGE_TITLES = ["2.1 Electric circuits", "2.2 Kirchhoff’s first law", "2.3 Kirchhoff’s second law", "2.4 Sign conventions", "2.5 Worked example 1", "2.6 Worked example 2", "2.7 Practice questions", "2.8 Answers"]

/** Document viewer frame with page buttons. Download follows the teacher's setting. */
export function PdfStage({ lesson, content }: { lesson: PlayerLesson; content?: LessonContent }) {
  const pages = Number(lesson.meta.match(/(\d+)\s*pages?/)?.[1] ?? content?.file?.detail?.match(/\d+/)?.[0] ?? 8)
  const [page, setPage] = useState(3)
  const name = lesson.id === "u2l3" ? "Kirchhoff notes.pdf" : (content?.file?.name ?? `${lesson.title}.pdf`)
  const canDownload = content?.downloadable !== false

  return (
    <section aria-label={`Document: ${name}`} className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
        <b className="flex min-w-0 items-center gap-2 text-[13px] text-ink">
          <FileText aria-hidden className="size-4 shrink-0 text-ink-3" />
          <span className="truncate">{name}</span>
          <span className="font-normal text-ink-3 tabular-nums" aria-live="polite">
            · page {page} of {pages}
          </span>
        </b>
        <div className="flex items-center gap-1.5">
          <Button variant="ghost" size="icon-sm" aria-label="Previous page" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            <ChevronLeft aria-hidden />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="Next page" disabled={page >= pages} onClick={() => setPage(page + 1)}>
            <ChevronRight aria-hidden />
          </Button>
          {canDownload ? (
            <Button variant="secondary" size="sm" onClick={() => toast.success(`Downloading ${name}`, { description: content?.file?.size ?? "2.4 MB" })}>
              <Download aria-hidden />
              Download
            </Button>
          ) : (
            <StatusTag tone="neutral">
              <Lock aria-hidden className="size-3" />
              View only
            </StatusTag>
          )}
        </div>
      </div>
      <div className="grid min-h-[380px] place-items-center bg-sunken p-6">
        <div className="flex h-[330px] w-full max-w-[300px] flex-col gap-2.5 rounded-md bg-surface p-6 shadow-md">
          <b className="font-display text-ink">{PAGE_TITLES[(page - 1) % PAGE_TITLES.length]}</b>
          <span className="h-[7px] rounded bg-line" />
          <span className="h-[7px] w-[85%] rounded bg-line" />
          <span className="h-[7px] w-[92%] rounded bg-line" />
          <span className="my-1.5 h-[70px] rounded-lg bg-brand-soft" />
          <span className="h-[7px] rounded bg-line" />
          <span className="h-[7px] w-[70%] rounded bg-line" />
          <span className="h-[7px] w-[80%] rounded bg-line" />
          <span className="mt-auto self-end text-[11px] text-ink-4 tabular-nums">{page}</span>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Quiz, assignment, paper, live, text ---------------- */

/** Panel for lessons that happen somewhere else: a quiz, an upload, a live class. */
export function ActivityStage({ lesson, content }: { lesson: PlayerLesson; content?: LessonContent }) {
  const attempts = useLearning((s) => s.quizAttempts)
  const isResistance = lesson.id === "u1l3"
  const mine = isResistance ? attempts.filter((a) => a.quizId === QUIZ_RESISTANCE.id) : []
  const best = mine.reduce<number | null>((b, a) => (b === null || a.score > b ? a.score : b), null)

  const view = {
    quiz: {
      icon: ClipboardList,
      lead: content?.notes ?? `${QUIZ_RESISTANCE.questionsTotal} questions · ${QUIZ_RESISTANCE.minutes} minutes · ${QUIZ_RESISTANCE.attemptsAllowed} attempts`,
      cta: isResistance ? (
        <Button asChild>
          <Link to={`/s/quiz/${QUIZ_RESISTANCE.id}`}>
            {mine.length ? "Try again" : "Start quiz"}
            <ArrowRight aria-hidden />
          </Link>
        </Button>
      ) : (
        <Button onClick={() => toast("This quiz opens with the next release")}>Start quiz</Button>
      ),
    },
    assignment: {
      icon: Upload,
      lead: content?.notes ?? "Write your answers on paper, take clear photos and upload them before the due date.",
      cta: (
        <Button asChild>
          <Link to="/s/assignments">
            Open assignment
            <ArrowRight aria-hidden />
          </Link>
        </Button>
      ),
    },
    paper: {
      icon: ScrollText,
      lead: content?.notes ?? "A timed paper. It’s marked automatically and your class rank shows when results are released.",
      cta: (
        <Button asChild>
          <Link to="/s/assignments">
            Go to paper
            <ArrowRight aria-hidden />
          </Link>
        </Button>
      ),
    },
    live: {
      icon: Radio,
      lead: content?.where ? `Live on ${content.where}.` : "Live class on Zoom. The recording appears here afterwards.",
      cta: (
        <Button asChild variant="secondary">
          <Link to="/s/live">See live classes</Link>
        </Button>
      ),
    },
    text: { icon: FileText, lead: content?.body ?? "Read this page, then mark it complete.", cta: null },
  } as const

  const v = view[lesson.type as keyof typeof view] ?? view.text

  return (
    <section
      aria-label={lesson.title}
      className="flex min-h-[300px] flex-col items-center justify-center gap-3 rounded-2xl border border-line bg-[linear-gradient(180deg,var(--brand-soft),var(--surface)_70%)] p-8 text-center shadow-xs"
    >
      <span className="grid size-14 place-items-center rounded-2xl bg-surface text-brand shadow-xs">
        <v.icon aria-hidden className="size-6" />
      </span>
      <h3 className="font-display text-[20px] font-semibold text-ink">{lesson.title}</h3>
      <p className="max-w-md text-[14px] text-ink-2">{v.lead}</p>
      {best !== null && (
        <StatusTag tone="green">
          Best score {best} / {QUIZ_RESISTANCE.questionsTotal} · {mine.length} of {QUIZ_RESISTANCE.attemptsAllowed} attempts
        </StatusTag>
      )}
      {v.cta && <div className="mt-1">{v.cta}</div>}
    </section>
  )
}
