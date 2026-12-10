import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { COURSES } from "@/data/lms"
import { fakeDelay } from "@/lib/utils"
import { useCourses } from "@/store/courses"
import { useWorkspace } from "@/store/workspace"

import { CourseCover } from "./CourseCover"

const LEVELS = ["A/L", "O/L", "Revision", "Paper class", "Team"] as const
/** Cover colour pairs come from the seed courses, so new courses match the library. */
const COVERS = COURSES.map((c) => c.cover)

const schema = z.object({
  title: z.string().trim().min(3, "Give the course a title, e.g. Thermal Physics").max(60, "Keep it under 60 characters"),
  level: z.enum(LEVELS),
  glyph: z.string().trim().min(1, "Add 1–5 characters for the cover").max(5, "Use 5 characters or fewer"),
})
type Values = z.infer<typeof schema>

const defaults: Values = { title: "", level: "A/L", glyph: "Aa" }

interface NewCourseDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function NewCourseDialog({ open, onOpenChange }: NewCourseDialogProps) {
  const courses = useCourses((s) => s.courses)
  const addCourse = useCourses((s) => s.addCourse)
  const addUnit = useCourses((s) => s.addUnit)
  const workspaceId = useWorkspace((s) => s.workspaceId)
  const navigate = useNavigate()

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: defaults })
  const [title, level, glyph] = useWatch({ control, name: ["title", "level", "glyph"] })
  const cover = COVERS[courses.length % COVERS.length]

  async function onSubmit(v: Values) {
    await fakeDelay(450, 750)
    const course = addCourse({
      workspaceId,
      title: v.title,
      level: v.level,
      glyph: v.glyph,
      cover,
      status: "draft",
      lessons: 0,
      lessonsLabel: "No lessons yet",
      students: 0,
      batchIds: [],
      access: "Not shared yet",
      price: "free",
    })
    addUnit(course.id, "Unit 1")
    toast.success(`${v.title} created as a draft · add your first lesson`)
    reset(defaults)
    onOpenChange(false)
    navigate(`/t/courses/${course.id}`)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (isSubmitting) return
        if (!o) reset(defaults)
        onOpenChange(o)
      }}
    >
      <DialogContent className="sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle>New course</DialogTitle>
          <DialogDescription>It starts as a draft. Students can’t see it until you publish it.</DialogDescription>
        </DialogHeader>

        <form id="course-form" noValidate onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_180px]">
          <div className="flex flex-col gap-3.5">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="nc-title">Course title</Label>
              <Input
                id="nc-title"
                placeholder="e.g. Thermal Physics"
                autoComplete="off"
                aria-invalid={!!errors.title}
                aria-describedby={errors.title ? "nc-title-err" : undefined}
                {...register("title")}
              />
              {errors.title && (
                <p id="nc-title-err" className="text-[12.5px] font-medium text-red">
                  {errors.title.message}
                </p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="nc-level">Level</Label>
                <Controller
                  control={control}
                  name="level"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="nc-level" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {LEVELS.map((l) => (
                          <SelectItem key={l} value={l}>
                            {l}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="nc-glyph">Cover glyph</Label>
                <Input
                  id="nc-glyph"
                  placeholder="e.g. Q = mcΔθ"
                  aria-invalid={!!errors.glyph}
                  aria-describedby={errors.glyph ? "nc-glyph-err" : undefined}
                  {...register("glyph")}
                />
              </div>
            </div>
            {errors.glyph && (
              <p id="nc-glyph-err" className="-mt-2 text-[12.5px] font-medium text-red">
                {errors.glyph.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5" aria-hidden>
            <span className="text-[13px] font-semibold text-ink">Preview</span>
            <div className="overflow-hidden rounded-xl border border-line">
              <CourseCover
                course={{ ...COURSES[0], title: title || "Untitled", level, glyph: glyph || "Aa", cover, status: "draft" }}
              />
            </div>
          </div>
        </form>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary" disabled={isSubmitting}>
              Cancel
            </Button>
          </DialogClose>
          <Button type="submit" form="course-form" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="animate-spin" aria-hidden />}
            {isSubmitting ? "Creating…" : "Create course"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
