import { ListChecks, NotebookPen, Play } from "lucide-react"
import { motion } from "motion/react"
import { Link } from "react-router-dom"

import { Button } from "@/components/ui/button"
import { STUDENT_ME } from "@/data/lms"
import { rise } from "@/lib/motion"
import { greeting } from "@/lib/utils"
import { useCourses } from "@/store/courses"
import { useLearning } from "@/store/learning"

import { StreakCard } from "./StreakCard"

/** Deep hero: greeting, the lesson to pick up, Continue / Practice quiz, and the streak tiles. */
export function ContinueHero() {
  const { courseId, lessonId: seedLesson, watched, length } = STUDENT_ME.continue
  const lessonId = useLearning((s) => s.current[courseId]) ?? seedLesson
  const course = useCourses((s) => s.courses.find((c) => c.id === courseId))
  const unit = course?.units?.find((u) => u.lessons.some((l) => l.id === lessonId))
  const lesson = unit?.lessons.find((l) => l.id === lessonId)
  const first = STUDENT_ME.name.split(" ")[0]
  const progress = lessonId === seedLesson ? `${watched} of ${length} watched` : lesson?.meta

  return (
    <motion.section
      variants={rise}
      aria-labelledby="continue-title"
      className="relative overflow-hidden rounded-2xl bg-deep p-6 text-primary-foreground shadow-xs sm:p-7"
    >
      <span aria-hidden className="pointer-events-none absolute -top-24 right-24 size-72 rounded-full bg-deep-2 opacity-70" />
      <span aria-hidden className="pointer-events-none absolute -bottom-28 -left-10 size-64 rounded-full bg-brand opacity-20 blur-2xl" />
      <div className="relative flex flex-wrap items-center justify-between gap-6">
        <div className="flex max-w-[560px] flex-col gap-2">
          <p className="text-[13px] font-semibold text-brand-3">
            {greeting()}, {first}
          </p>
          <h2 id="continue-title" className="font-display text-[26px] leading-tight font-semibold tracking-[-0.01em] sm:text-[30px]">
            Pick up where you left off: {lesson?.title ?? "your next lesson"}
          </h2>
          <p className="text-[13px] text-deep-ink">
            {course?.title} · {unit?.title.split(" · ")[0]} · {progress}
          </p>
          <div className="mt-2 flex flex-wrap gap-2.5">
            <Button asChild size="lg" className="bg-surface text-deep hover:bg-surface/90">
              <Link to={`/s/courses/${courseId}?lesson=${lessonId}`}>
                <Play className="fill-current" aria-hidden />
                Continue lesson
              </Link>
            </Button>
            <Button asChild size="lg" className="bg-surface/12 text-primary-foreground hover:bg-surface/20">
              <Link to="/s/quiz/resistance">
                <ListChecks aria-hidden />
                Practice quiz
              </Link>
            </Button>
            <Button asChild size="lg" variant="ghost" className="text-primary-foreground hover:bg-surface/10 hover:text-primary-foreground">
              <Link to={`/s/courses/${courseId}?lesson=${lessonId}&tab=notes`}>
                <NotebookPen aria-hidden />
                My notes
              </Link>
            </Button>
          </div>
        </div>
        <StreakCard />
      </div>
    </motion.section>
  )
}
