import { zodResolver } from "@hookform/resolvers/zod"
import { ChevronUp, Download, ExternalLink, Loader2, MessageCircleQuestion, NotebookPen, Paperclip, PenLine, Trash2 } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useState, type ReactNode } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { Avatar } from "@/components/shared/Avatar"
import { EmptyState } from "@/components/shared/EmptyState"
import { StatusTag } from "@/components/shared/StatusTag"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import type { Tone } from "@/data/lms"
import { pop } from "@/lib/motion"
import { ROLE_LABEL } from "@/lib/permissions"
import { cn, fakeDelay } from "@/lib/utils"
import { useCourses } from "@/store/courses"
import { useLearning, type QaThread } from "@/store/learning"

import { clock, EXERCISES, parseClock, resourcesFor, type PlayerLesson } from "./player-meta"

interface LessonTabsProps {
  courseId: string
  lesson: PlayerLesson
  /** Current video time in seconds, for video lessons. */
  time: number | null
  onSeek: (sec: number) => void
  /** Under 1024px the course content list moves into a tab. */
  contentTab?: ReactNode
  tab: string
  onTab: (tab: string) => void
}

export function LessonTabs({ courseId, lesson, time, onSeek, contentTab, tab, onTab }: LessonTabsProps) {
  const qaCount = useLearning((s) => s.qa.filter((t) => t.courseId === courseId && t.lessonId === lesson.id).length)
  const noteCount = useLearning((s) => s.notes.filter((n) => n.courseId === courseId && n.lessonId === lesson.id).length)

  return (
    <section aria-label="Lesson tools" className="rounded-xl border border-line bg-surface shadow-xs">
      <Tabs value={tab} onValueChange={onTab} className="gap-0">
        <TabsList variant="underline" aria-label="Lesson tools">
          {contentTab && <TabsTrigger value="content">Course content</TabsTrigger>}
          <TabsTrigger value="qa">
            Q&amp;A {qaCount > 0 && <span data-count>{qaCount}</span>}
          </TabsTrigger>
          <TabsTrigger value="notes">
            My notes {noteCount > 0 && <span data-count>{noteCount}</span>}
          </TabsTrigger>
          <TabsTrigger value="resources">Resources</TabsTrigger>
          <TabsTrigger value="exercise">Exercise</TabsTrigger>
        </TabsList>
        {contentTab && <TabsContent value="content">{contentTab}</TabsContent>}
        <TabsContent value="qa">
          <QaPanel courseId={courseId} lesson={lesson} time={time} onSeek={onSeek} />
        </TabsContent>
        <TabsContent value="notes">
          <NotesPanel courseId={courseId} lesson={lesson} time={time} onSeek={onSeek} />
        </TabsContent>
        <TabsContent value="resources">
          <ResourcesPanel lesson={lesson} />
        </TabsContent>
        <TabsContent value="exercise">
          <ExercisePanel key={lesson.id} lesson={lesson} />
        </TabsContent>
      </Tabs>
    </section>
  )
}

/* ---------------- Q&A ---------------- */

const askSchema = z.object({ text: z.string().trim().min(8, "Write a little more so staff can help.").max(500) })

function TimeChip({ time, onSeek, canSeek }: { time: string; onSeek: (sec: number) => void; canSeek: boolean }) {
  const sec = parseClock(time)
  if (!canSeek || sec === null) return <span className="text-ink-3">at {time}</span>
  return (
    <button type="button" onClick={() => onSeek(sec)} className="font-semibold text-brand-ink hover:underline" aria-label={`Play from ${time}`}>
      at {time}
    </button>
  )
}

function QaPanel({ courseId, lesson, time, onSeek }: { courseId: string; lesson: PlayerLesson; time: number | null; onSeek: (sec: number) => void }) {
  const all = useLearning((s) => s.qa)
  const ask = useLearning((s) => s.askQuestion)
  const upvote = useLearning((s) => s.toggleUpvote)
  const threads = all.filter((t) => t.courseId === courseId && t.lessonId === lesson.id).sort((a, b) => Number(!!b.mine && b.ago === "Just now") - Number(!!a.mine && a.ago === "Just now") || b.votes - a.votes)
  const isVideo = time !== null

  const form = useForm<z.infer<typeof askSchema>>({ resolver: zodResolver(askSchema), defaultValues: { text: "" } })
  const err = form.formState.errors.text?.message

  const submit = form.handleSubmit(async ({ text }) => {
    await fakeDelay(400, 700)
    const stamp = text.match(/\b(\d{1,2}:\d{2})\b/)?.[1] ?? (isVideo ? clock(time) : undefined)
    ask({ courseId, lessonId: lesson.id, text: text.trim(), time: stamp })
    form.reset()
    toast.success("Question posted", { description: "Your teacher and their assistants usually reply within a day." })
  })

  return (
    <div className="flex flex-col gap-4 px-5 py-4.5">
      <form onSubmit={submit} className="flex flex-col gap-1.5" noValidate>
        <div className="flex gap-2.5">
          <Avatar name="Sanduni Silva" initials="SS" size={32} className="hidden sm:inline-grid" />
          <Input
            {...form.register("text")}
            placeholder={isVideo ? `Ask about this lesson. Add a timestamp like ${clock(time)}` : "Ask about this lesson"}
            aria-label="Ask a question"
            aria-invalid={!!err}
            aria-describedby={err ? "ask-error" : undefined}
            className="flex-1"
          />
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting && <Loader2 aria-hidden className="animate-spin" />}
            Ask
          </Button>
        </div>
        {err ? (
          <p id="ask-error" className="text-[12px] font-medium text-red sm:pl-10.5">
            {err}
          </p>
        ) : (
          isVideo && <p className="text-[12px] text-ink-3 sm:pl-10.5">Without a timestamp, we’ll attach the current time ({clock(time)}).</p>
        )}
      </form>

      {threads.length ? (
        <ul className="flex flex-col gap-4">
          <AnimatePresence initial={false}>
            {threads.map((t) => (
              <motion.li key={t.id} layout variants={pop} initial="hidden" animate="show" exit="exit">
                <QaItem thread={t} onUpvote={() => upvote(t.id)} onSeek={onSeek} canSeek={isVideo} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      ) : (
        <EmptyState variant="plain" icon={MessageCircleQuestion} title="No questions yet" description="Be the first to ask about this lesson." />
      )}
    </div>
  )
}

function QaItem({ thread: t, onUpvote, onSeek, canSeek }: { thread: QaThread; onUpvote: () => void; onSeek: (sec: number) => void; canSeek: boolean }) {
  return (
    <article className="flex items-start gap-3">
      <Avatar name={t.name} initials={t.initials} color={t.color} size={32} />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="text-[13px] text-ink-3">
          <b className="text-ink">{t.mine ? "You" : t.name}</b>
          {t.time && (
            <>
              {" · "}
              <TimeChip time={t.time} onSeek={onSeek} canSeek={canSeek} />
            </>
          )}
          {` · ${t.ago}`}
        </p>
        <p className="text-[14px] text-ink-2">{t.text}</p>
        {t.answers.map((a, i) => (
          <div key={i} className={cn("mt-1 flex items-start gap-2.5 rounded-xl p-3", a.role ? "bg-brand-soft" : "bg-sunken")}>
            <Avatar name={a.name} initials={a.initials} color={a.color} size={28} />
            <div className="flex flex-col gap-1">
              <p className="flex flex-wrap items-center gap-1.5 text-[13px]">
                <b className="text-ink">{a.name}</b>
                {a.role && <StatusTag tone="violet">{a.role === "owner" ? "Teacher" : ROLE_LABEL[a.role]}</StatusTag>}
              </p>
              <p className="text-[14px] text-ink-2">{a.text}</p>
            </div>
          </div>
        ))}
        {!t.answers.length && <p className="text-[12px] text-ink-3 italic">Waiting for an answer from staff</p>}
      </div>
      <button
        type="button"
        onClick={onUpvote}
        aria-pressed={t.upvoted}
        aria-label={`${t.upvoted ? "Remove upvote" : "Upvote"}. ${t.votes} ${t.votes === 1 ? "vote" : "votes"}`}
        className={cn(
          "flex min-w-11 shrink-0 flex-col items-center rounded-lg border px-2 py-1 text-[12px] font-semibold tabular-nums transition-colors",
          t.upvoted ? "border-brand bg-brand-soft text-brand-ink" : "border-line-2 text-ink-3 hover:border-brand-line hover:text-brand-ink"
        )}
      >
        <ChevronUp aria-hidden className="size-4" />
        {t.votes}
      </button>
    </article>
  )
}

/* ---------------- Notes ---------------- */

const noteSchema = z.object({ text: z.string().trim().min(1, "Write something first.").max(600) })

function NotesPanel({ courseId, lesson, time, onSeek }: { courseId: string; lesson: PlayerLesson; time: number | null; onSeek: (sec: number) => void }) {
  const all = useLearning((s) => s.notes)
  const addNote = useLearning((s) => s.addNote)
  const removeNote = useLearning((s) => s.removeNote)
  const notes = all
    .filter((n) => n.courseId === courseId && n.lessonId === lesson.id)
    .sort((a, b) => (parseClock(a.time) ?? 0) - (parseClock(b.time) ?? 0))
  const stamp = time !== null ? clock(time) : ""

  const form = useForm<z.infer<typeof noteSchema>>({ resolver: zodResolver(noteSchema), defaultValues: { text: "" } })
  const err = form.formState.errors.text?.message

  const submit = form.handleSubmit(async ({ text }) => {
    await fakeDelay(300, 500)
    addNote({ courseId, lessonId: lesson.id, time: stamp, text: text.trim() })
    form.reset()
    toast.success(stamp ? `Note saved at ${stamp}` : "Note saved")
  })

  return (
    <div className="flex flex-col gap-2.5 px-5 py-4.5">
      {notes.length ? (
        <ul className="flex flex-col gap-2">
          <AnimatePresence initial={false}>
            {notes.map((n) => (
              <motion.li
                key={n.id}
                layout
                variants={pop}
                initial="hidden"
                animate="show"
                exit="exit"
                className="group flex items-start gap-2.5 rounded-lg bg-sunken px-3 py-2.5"
              >
                {n.time &&
                  (time !== null ? (
                    <button type="button" onClick={() => onSeek(parseClock(n.time) ?? 0)} aria-label={`Play from ${n.time}`} className="shrink-0">
                      <StatusTag tone="violet" className="cursor-pointer tabular-nums hover:bg-brand-line">
                        {n.time}
                      </StatusTag>
                    </button>
                  ) : (
                    <StatusTag tone="violet" className="shrink-0 tabular-nums">
                      {n.time}
                    </StatusTag>
                  ))}
                <p className="flex-1 text-[14px] text-ink">{n.text}</p>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Delete note"
                  className="-my-1 opacity-60 group-hover:opacity-100 focus-visible:opacity-100"
                  onClick={() => {
                    removeNote(n.id)
                    toast("Note deleted")
                  }}
                >
                  <Trash2 aria-hidden />
                </Button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      ) : (
        <EmptyState variant="plain" icon={NotebookPen} title="No notes for this lesson" description="Notes you write are saved on this device and tied to the video time." />
      )}

      <form onSubmit={submit} className="flex flex-col gap-2" noValidate>
        <Textarea
          {...form.register("text")}
          placeholder={stamp ? `Write a note at ${stamp}…` : "Write a note…"}
          aria-label="New note"
          aria-invalid={!!err}
          rows={3}
          className="resize-none"
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) void submit()
          }}
        />
        <div className="flex items-center justify-between gap-2">
          <span className={cn("text-[12px]", err ? "font-medium text-red" : "text-ink-3")}>{err ?? "Ctrl + Enter to save"}</span>
          <Button type="submit" size="sm" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? <Loader2 aria-hidden className="animate-spin" /> : <PenLine aria-hidden />}
            {stamp ? `Save note at ${stamp}` : "Save note"}
          </Button>
        </div>
      </form>
    </div>
  )
}

/* ---------------- Resources ---------------- */

const KIND_TONE: Record<string, Tone> = { PDF: "red", Link: "blue", Sheet: "amber", File: "neutral" }

function ResourcesPanel({ lesson }: { lesson: PlayerLesson }) {
  const content = useCourses((s) => s.content[lesson.id])
  const list = resourcesFor(lesson.id, content)

  if (!list.length)
    return (
      <div className="px-5 py-4.5">
        <EmptyState variant="plain" icon={Paperclip} title="No resources" description="Your teacher hasn’t attached anything to this lesson." />
      </div>
    )

  return (
    <ul className="flex flex-col px-5 pt-2 pb-3.5">
      {list.map((r) => (
        <li key={r.title} className="flex items-center gap-3 border-b border-line py-3 last:border-b-0">
          <StatusTag tone={KIND_TONE[r.kind]} className="w-12 justify-center">
            {r.kind}
          </StatusTag>
          <span className="min-w-0 flex-1 text-[14px] text-ink">
            {r.title}
            {r.detail && <span className="text-ink-3"> · {r.detail}</span>}
          </span>
          {r.href ? (
            <Button asChild variant="ghost" size="icon-sm">
              <a href={r.href} target="_blank" rel="noreferrer" aria-label={`Open ${r.title} in a new tab`}>
                <ExternalLink aria-hidden />
              </a>
            </Button>
          ) : (
            <Button variant="ghost" size="icon-sm" aria-label={`Download ${r.title}`} onClick={() => toast.success(`Downloading ${r.title}`, { description: r.detail })}>
              <Download aria-hidden />
            </Button>
          )}
        </li>
      ))}
    </ul>
  )
}

/* ---------------- Exercise ---------------- */

const KEYS = ["A", "B", "C", "D"]

function ExercisePanel({ lesson }: { lesson: PlayerLesson }) {
  const ex = EXERCISES[lesson.id]
  const [picked, setPicked] = useState<number | null>(null)

  if (!ex)
    return (
      <div className="px-5 py-4.5">
        <EmptyState variant="plain" title="No quick check for this lesson" description="Exercises appear here for video and notes lessons." />
      </div>
    )

  const answered = picked !== null
  const right = picked === ex.answer

  return (
    <div className="flex flex-col gap-3 px-5 py-4.5">
      <b className="text-[13px] text-ink">Quick check · after this lesson</b>
      <p id="ex-prompt" className="text-[14px] text-ink-2">
        {ex.prompt}
      </p>
      <div role="radiogroup" aria-labelledby="ex-prompt" className="flex flex-col gap-2">
        {ex.options.map((o, i) => {
          const isRight = answered && i === ex.answer
          const isWrong = answered && picked === i && !isRight
          return (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={picked === i}
              disabled={answered}
              onClick={() => setPicked(i)}
              className={cn(
                "flex items-center gap-2.5 rounded-xl border-[1.5px] px-3.5 py-3 text-left text-[14px] text-ink transition-colors disabled:cursor-default",
                isRight ? "border-green bg-green-bg" : isWrong ? "border-red bg-red-bg" : "border-line-2 bg-surface hover:border-brand-line"
              )}
            >
              <b className="w-5.5">{KEYS[i]}</b>
              <span className="flex-1">{o}</span>
              {isRight && <StatusTag tone="green">Correct answer</StatusTag>}
              {isWrong && <StatusTag tone="red">Your answer</StatusTag>}
            </button>
          )
        })}
      </div>
      <div aria-live="polite">
        {answered && (
          <motion.div variants={pop} initial="hidden" animate="show" className="flex flex-wrap items-center justify-between gap-2">
            <p className={cn("text-[14px] font-semibold", right ? "text-green" : "text-red")}>{right ? ex.right : ex.wrong}</p>
            <Button variant="ghost" size="sm" onClick={() => setPicked(null)}>
              Try again
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  )
}
