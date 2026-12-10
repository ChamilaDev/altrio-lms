import { Award, BookOpen, Check, ChevronLeft, ChevronRight, Lock, SearchX } from "lucide-react"
import { motion } from "motion/react"
import { useEffect, useMemo, useReducer, useState } from "react"
import { Link, useParams, useSearchParams } from "react-router-dom"
import { toast } from "sonner"

import { EmptyState } from "@/components/shared/EmptyState"
import { ProgressBar } from "@/components/shared/ProgressBar"
import { CourseContentList } from "@/components/student/CourseContentSidebar"
import { ActivityStage, PdfStage, YouTubeStage } from "@/components/student/LessonStage"
import { LessonTabs } from "@/components/student/LessonTabs"
import { chaptersFor, lessonSeconds, parseClock, playerLessons, type PlayerLesson, type Quality } from "@/components/student/player-meta"
import { VideoStage } from "@/components/student/VideoStage"
import { Button } from "@/components/ui/button"
import { BATCHES, STUDENT_ME, WORKSPACES } from "@/data/lms"
import { useMediaQuery } from "@/hooks/use-media-query"
import { rise, stagger } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { getCourseSettings, useCourses } from "@/store/courses"
import { courseProgress, lessonsDone, useLearning } from "@/store/learning"

/* ---------------- Simulated playback ---------------- */

interface Player {
  times: Record<string, number>
  playing: boolean
  /** Bumped on every seek so the ticking interval restarts from the new time. */
  seek: number
}
type PlayerAction =
  | { type: "toggle" }
  | { type: "pause" }
  | { type: "seek"; lessonId: string; sec: number }
  | { type: "tick"; lessonId: string; sec: number }

function playerReducer(s: Player, a: PlayerAction): Player {
  switch (a.type) {
    case "toggle":
      return { ...s, playing: !s.playing }
    case "pause":
      return { ...s, playing: false }
    case "seek":
      return { ...s, times: { ...s.times, [a.lessonId]: a.sec }, seek: s.seek + 1 }
    case "tick":
      return { ...s, times: { ...s.times, [a.lessonId]: a.sec } }
  }
}

const TICK_MS = 250
const CONTINUE_AT = parseClock(STUDENT_ME.continue.watched) ?? 0

export default function SCoursePlayer() {
  const { id = "" } = useParams()
  const [params, setParams] = useSearchParams()
  const course = useCourses((s) => s.courses.find((c) => c.id === id))
  const content = useCourses((s) => s.content)
  const settings = useCourses((s) => s.settings)
  const completed = useLearning((s) => s.completed)
  const earlierDone = useLearning((s) => s.earlierDone)
  const fixedPercent = useLearning((s) => s.fixedPercent)
  const current = useLearning((s) => s.current)
  const completeLesson = useLearning((s) => s.completeLesson)
  const uncompleteLesson = useLearning((s) => s.uncompleteLesson)
  const setCurrentLesson = useLearning((s) => s.setCurrentLesson)
  const wide = useMediaQuery("(min-width: 1024px)")

  const done = useMemo(() => completed[id] ?? [], [completed, id])
  const lessons = useMemo(
    () => (course?.units ? playerLessons(course.units, done, getCourseSettings(settings, id).lockNextUntilDone) : []),
    [course, done, settings, id]
  )

  const requested = lessons.find((l) => l.id === params.get("lesson") && !l.locked)
  const remembered = lessons.find((l) => l.id === current[id] && !l.locked)
  const lesson = requested ?? remembered ?? lessons.find((l) => !l.locked && !done.includes(l.id)) ?? lessons[0]

  const [player, dispatch] = useReducer(playerReducer, {
    times: { [STUDENT_ME.continue.lessonId]: CONTINUE_AT },
    playing: false,
    seek: 0,
  })
  const [speed, setSpeed] = useState(1)
  const [quality, setQuality] = useState<Quality>("Auto (720p)")
  const [tab, setTab] = useState("qa")

  const isVideo = lesson?.type === "video"
  const duration = lesson && isVideo ? lessonSeconds(lesson) : 0
  const time = lesson ? (player.times[lesson.id] ?? 0) : 0

  // Tick the fake video clock while playing; stop at the end and offer to mark the lesson done.
  useEffect(() => {
    if (!player.playing || !lesson || !isVideo) return
    let t = player.times[lesson.id] ?? 0
    const lessonId = lesson.id
    const title = lesson.title
    const iv = window.setInterval(() => {
      t = Math.min(duration, t + (TICK_MS / 1000) * speed)
      dispatch({ type: "tick", lessonId, sec: t })
      if (t >= duration) {
        window.clearInterval(iv)
        dispatch({ type: "pause" })
        toast("Video finished", {
          description: title,
          action: { label: "Mark complete", onClick: () => completeLesson(id, lessonId) },
        })
      }
    }, TICK_MS)
    return () => window.clearInterval(iv)
    // player.times is read once at start; seeks restart the effect through player.seek.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player.playing, player.seek, lesson?.id, isVideo, duration, speed, id, completeLesson])

  if (!course) {
    return (
      <EmptyState
        icon={SearchX}
        title="Course not found"
        description="It may have been removed, or the link is wrong."
        action={
          <Button asChild>
            <Link to="/s">Back to home</Link>
          </Button>
        }
      />
    )
  }

  if (!lesson) {
    return (
      <EmptyState
        icon={BookOpen}
        title={`${course.title} isn’t in the demo yet`}
        description="Its lessons live with the teacher. Try Current Electricity to see the course player."
        action={
          <Button asChild>
            <Link to="/s/courses/elec">Open Current Electricity</Link>
          </Button>
        }
      />
    )
  }

  const pct = courseProgress({ completed, earlierDone, fixedPercent }, course)
  const nDone = lessonsDone({ completed, earlierDone, fixedPercent }, course.id)
  const ws = WORKSPACES.find((w) => w.id === course.workspaceId)
  const batch = BATCHES.find((b) => course.batchIds.includes(b.id))
  const idx = lessons.findIndex((l) => l.id === lesson.id)
  const prev = lessons[idx - 1]
  const next = lessons[idx + 1]
  const isDone = done.includes(lesson.id)

  const pick = (l: PlayerLesson) => {
    if (l.locked) {
      toast(l.title, { description: l.lockNote ?? "This lesson is locked." })
      return
    }
    if (l.id === lesson.id) return
    dispatch({ type: "pause" })
    setCurrentLesson(id, l.id)
    setParams({ lesson: l.id }, { replace: true })
    if (!wide && tab === "content") setTab("qa")
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const toggleDone = () => {
    if (isDone) {
      uncompleteLesson(id, lesson.id)
      toast("Marked as not done", { description: lesson.title })
      return
    }
    completeLesson(id, lesson.id)
    const after = courseProgress({ completed: { ...completed, [id]: [...done, lesson.id] }, earlierDone, fixedPercent }, course)
    toast.success("Lesson complete", {
      description: `${after}% of ${course.title} done.${next && !next.locked ? ` Up next: ${next.title}` : ""}`,
      action: next && !next.locked ? { label: "Next lesson", onClick: () => pick(next) } : undefined,
    })
  }

  const seek = (sec: number) => dispatch({ type: "seek", lessonId: lesson.id, sec: Math.max(0, Math.min(duration, sec)) })
  const activeTab = wide && tab === "content" ? "qa" : tab

  const contentList = <CourseContentList lessons={lessons} done={done} currentId={lesson.id} onPick={pick} />

  return (
    <motion.div variants={stagger(0.06)} initial="hidden" animate="show" className="flex flex-col gap-4.5">
      <motion.div variants={rise} className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-[12px] text-ink-3">
            {ws?.name}
            {batch && ` · ${batch.short}`}
          </span>
          <h2 className="text-h1 text-ink">{course.title}</h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex w-[200px] flex-col gap-1">
            <div className="flex justify-between text-[12px]">
              <span className="text-ink-2">Course progress</span>
              <b className="text-ink tabular-nums">{pct}%</b>
            </div>
            <ProgressBar value={pct} label="Course progress" />
          </div>
          {pct >= 100 ? (
            <Button asChild variant="secondary" size="sm">
              <Link to="/s/certificates">
                <Award aria-hidden />
                Get certificate
              </Link>
            </Button>
          ) : (
            <Button variant="secondary" size="sm" disabled title="Finish every lesson to unlock the certificate">
              <Award aria-hidden />
              Certificate at 100%
            </Button>
          )}
        </div>
      </motion.div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-4">
          <motion.div variants={rise} key={lesson.id}>
            {lesson.type === "video" ? (
              <VideoStage
                title={lesson.title}
                time={time}
                duration={duration}
                playing={player.playing}
                speed={speed}
                quality={quality}
                chapters={chaptersFor(lesson.id)}
                watermark={`${STUDENT_ME.name} · ${STUDENT_ME.id}`}
                onToggle={() => dispatch({ type: "toggle" })}
                onSeek={seek}
                onSpeed={(s) => {
                  setSpeed(s)
                  toast(`Speed ${s === 1 ? "normal" : `${s}×`}`)
                }}
                onQuality={(q) => {
                  setQuality(q)
                  toast(`Quality set to ${q}`, { description: q.includes("saver") ? "Uses about 70% less data." : undefined })
                }}
              />
            ) : lesson.type === "youtube" ? (
              <YouTubeStage lesson={lesson} />
            ) : lesson.type === "pdf" ? (
              <PdfStage lesson={lesson} content={content[lesson.id]} />
            ) : (
              <ActivityStage lesson={lesson} content={content[lesson.id]} />
            )}
          </motion.div>

          <motion.div variants={rise} className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 flex-col gap-0.5">
              <h3 className="text-h2 text-ink">{lesson.title}</h3>
              <span className="text-[13px] text-ink-3">
                {lesson.meta} · Unit {lesson.unitIndex}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" disabled={!prev} onClick={() => prev && pick(prev)} aria-label={prev ? `Previous: ${prev.title}` : "Previous"}>
                <ChevronLeft aria-hidden />
                Previous
              </Button>
              <Button
                variant="secondary"
                disabled={!next || next.locked}
                onClick={() => next && pick(next)}
                title={next?.locked ? next.lockNote : undefined}
                aria-label={next ? `Next: ${next.title}${next.locked ? ` (locked, ${next.lockNote})` : ""}` : "Next"}
              >
                Next
                {next?.locked ? <Lock aria-hidden /> : <ChevronRight aria-hidden />}
              </Button>
              <Button
                onClick={toggleDone}
                aria-pressed={isDone}
                variant={isDone ? "soft" : "default"}
                className={cn(isDone && "text-green")}
              >
                <Check aria-hidden />
                {isDone ? "Completed" : "Mark complete"}
              </Button>
            </div>
          </motion.div>

          <motion.div variants={rise}>
            <LessonTabs
              courseId={id}
              lesson={lesson}
              time={isVideo ? time : null}
              onSeek={(sec) => {
                seek(sec)
                if (isVideo) window.scrollTo({ top: 0, behavior: "smooth" })
              }}
              contentTab={wide ? undefined : contentList}
              tab={activeTab}
              onTab={setTab}
            />
          </motion.div>
        </div>

        {wide && (
          <motion.aside variants={rise} aria-label="Course content" className="overflow-hidden rounded-xl border border-line bg-surface shadow-xs lg:sticky lg:top-20">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h3 className="text-h3 text-ink">Course content</h3>
              <span className="text-[12px] text-ink-3 tabular-nums">
                {nDone} of {course.lessons} done
              </span>
            </div>
            <div className="max-h-[calc(100vh-10rem)] overflow-y-auto">{contentList}</div>
          </motion.aside>
        )}
      </div>
    </motion.div>
  )
}
