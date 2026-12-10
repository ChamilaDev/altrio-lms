import { Check, CircleCheck, CloudUpload, Library, Loader2, Play, Plus, Trash2, X } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useEffect, useId, useRef, useState } from "react"
import { toast } from "sonner"

import { ProgressBar } from "@/components/shared/ProgressBar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { pop } from "@/lib/motion"
import { cn, fakeDelay, plural } from "@/lib/utils"
import type { LessonContent, McqQuestion } from "@/store/courses"

import { parseYouTube } from "./course-meta"

/* ------------------------------------------------------------------ YouTube */

interface YouTubeFieldProps {
  url: string
  title: string
  disabled?: boolean
  onSave: (url: string) => void
}

/** URL field with a live preview card: the preview follows the input as soon as the link parses. */
export function YouTubeField({ url, title, disabled, onSave }: YouTubeFieldProps) {
  const id = useId()
  const [value, setValue] = useState(url)
  const [fetching, setFetching] = useState(false)
  const videoId = parseYouTube(value)
  const invalid = value.trim() !== "" && !videoId
  const saved = !!videoId && value.trim() === url

  async function fetchVideo() {
    if (!videoId) {
      toast.error("Paste a YouTube link like https://youtu.be/abc123")
      return
    }
    setFetching(true)
    await fakeDelay(500, 800)
    setFetching(false)
    onSave(value.trim())
    toast.success("YouTube video linked · students watch it inside Altrio LMS")
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={id}>YouTube link</Label>
        <div className="flex gap-2">
          <Input
            id={id}
            type="url"
            inputMode="url"
            value={value}
            disabled={disabled}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), void fetchVideo())}
            placeholder="https://youtu.be/…"
            aria-invalid={invalid}
            aria-describedby={invalid ? `${id}-err` : undefined}
          />
          <Button variant="secondary" onClick={fetchVideo} disabled={disabled || fetching || !videoId || saved}>
            {fetching ? <Loader2 className="animate-spin" aria-hidden /> : saved ? <Check aria-hidden /> : null}
            {fetching ? "Fetching…" : saved ? "Linked" : "Fetch"}
          </Button>
        </div>
        {invalid && (
          <p id={`${id}-err`} className="text-[12.5px] font-medium text-red">
            That isn’t a YouTube link. Use a youtube.com or youtu.be address.
          </p>
        )}
      </div>

      <AnimatePresence mode="wait">
        {videoId ? (
          <motion.div
            key={videoId}
            variants={pop}
            initial="hidden"
            animate="show"
            exit="exit"
            className="flex flex-col gap-3.5 rounded-[14px] border border-line bg-sunken p-3 sm:flex-row sm:items-center"
            aria-label="Video preview"
            role="group"
          >
            <div className="relative grid aspect-video w-full shrink-0 place-items-center overflow-hidden rounded-[10px] bg-deep sm:w-[220px]">
              <span aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,var(--deep-2),transparent_70%)]" />
              <span className="relative grid h-[30px] w-11 place-items-center rounded-lg bg-red text-primary-foreground">
                <Play className="size-4 fill-current" aria-hidden />
              </span>
              <span className="absolute right-2 bottom-2 rounded bg-ink/80 px-1.5 py-0.5 text-[11px] font-semibold text-primary-foreground tabular-nums">
                9:12
              </span>
            </div>
            <div className="flex min-w-0 flex-col gap-1.5">
              <b className="text-[13.5px] text-ink">{title || "Untitled video"}</b>
              <span className="text-[12px] text-ink-3">Dilshan Physics · Unlisted · 9 min</span>
              <span className="text-[12px] break-all text-ink-4">youtu.be/{videoId}</span>
              <span className="flex items-center gap-1.5 text-[12px] font-semibold text-green">
                <Check className="size-3.5" aria-hidden />
                Students can watch inside Altrio LMS
              </span>
            </div>
          </motion.div>
        ) : (
          !invalid && (
            <p className="rounded-[14px] border border-dashed border-line-2 px-4 py-6 text-center text-[13px] text-ink-3">
              Paste a public or unlisted link to see a preview here.
            </p>
          )
        )}
      </AnimatePresence>
    </div>
  )
}

/* ------------------------------------------------------------------ Upload */

const formatSize = (bytes: number) =>
  bytes > 1e9 ? `${(bytes / 1e9).toFixed(1)} GB` : bytes > 1e6 ? `${Math.round(bytes / 1e6)} MB` : `${Math.max(1, Math.round(bytes / 1e3))} KB`

interface UploadFieldProps {
  kind: "video" | "document"
  file?: LessonContent["file"]
  downloadable?: boolean
  disabled?: boolean
  onUploaded: (file: NonNullable<LessonContent["file"]>) => void
  onDownloadableChange?: (on: boolean) => void
}

/** Dashed dropzone (click or drop) with a fake upload progress bar, then a file row with Replace. */
export function UploadField({ kind, file, downloadable, disabled, onUploaded, onDownloadableChange }: UploadFieldProps) {
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const timer = useRef<number | undefined>(undefined)
  const [uploading, setUploading] = useState<{ name: string; size: string; pct: number } | null>(null)
  const [over, setOver] = useState(false)

  useEffect(
    () => () => {
      window.clearInterval(timer.current)
      window.clearTimeout(timer.current)
    },
    []
  )

  const accept = kind === "video" ? "video/mp4,video/quicktime,.mp4,.mov" : "application/pdf,.pdf"

  function start(f: File) {
    const ok = kind === "video" ? /\.(mp4|mov)$/i.test(f.name) || f.type.startsWith("video/") : /\.pdf$/i.test(f.name)
    if (!ok) {
      toast.error(kind === "video" ? "Use an MP4 or MOV video" : "Use a PDF file")
      return
    }
    const size = formatSize(f.size || 48e6)
    let pct = 0
    setUploading({ name: f.name, size, pct })
    window.clearInterval(timer.current)
    timer.current = window.setInterval(() => {
      pct = Math.min(100, pct + 6 + Math.round(Math.random() * 10))
      setUploading((u) => (u ? { ...u, pct } : u))
      if (pct < 100) return
      window.clearInterval(timer.current)
      // finish a moment later so the bar is seen at 100%
      timer.current = window.setTimeout(() => {
        setUploading(null)
        onUploaded({ name: f.name, size, detail: kind === "video" ? "Processing HD + data saver · watermark on" : "View only" })
        toast.success(kind === "video" ? "Video uploaded · we’ll email you when HD is ready" : "PDF uploaded")
      }, 300)
    }, 180)
  }

  function cancel() {
    window.clearInterval(timer.current)
    window.clearTimeout(timer.current)
    setUploading(null)
    toast("Upload cancelled")
  }

  const picker = (
    <input
      ref={inputRef}
      id={inputId}
      type="file"
      accept={accept}
      className="sr-only"
      tabIndex={-1}
      disabled={disabled}
      onChange={(e) => {
        const f = e.target.files?.[0]
        if (f) start(f)
        e.target.value = ""
      }}
    />
  )

  if (uploading) {
    return (
      <div className="flex flex-col gap-2 rounded-[14px] border border-line p-3.5" aria-live="polite">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
            <CloudUpload className="size-5" aria-hidden />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <b className="truncate text-[13px] text-ink">{uploading.name}</b>
            <span className="text-[12px] text-ink-3 tabular-nums">
              Uploading · {uploading.pct}% of {uploading.size}
            </span>
          </span>
          <Button variant="ghost" size="icon-sm" onClick={cancel} aria-label="Cancel upload">
            <X aria-hidden />
          </Button>
        </div>
        <ProgressBar value={uploading.pct} label="Upload progress" className="[&>div]:animate-none [&>div]:transition-[width] [&>div]:duration-200" />
      </div>
    )
  }

  if (file) {
    return (
      <div className="flex flex-col gap-3 rounded-[12px] border border-line p-3 sm:flex-row sm:items-center">
        {picker}
        <span
          aria-hidden
          className={cn(
            "grid h-12 w-10 shrink-0 place-items-center rounded-md text-[11px] font-extrabold",
            kind === "video" ? "bg-brand-soft text-brand" : "bg-red-bg text-red"
          )}
        >
          {kind === "video" ? "MP4" : "PDF"}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <b className="truncate text-[13px] text-ink">{file.name}</b>
          <span className="text-[12px] text-ink-3">
            {file.size}
            {file.detail && ` · ${file.detail}`}
            {kind === "document" && ` · ${downloadable ? "students can download" : "download disabled, view only"}`}
          </span>
        </span>
        <div className="flex items-center gap-3">
          {kind === "document" && onDownloadableChange && (
            <label className="flex items-center gap-2 text-[12.5px] text-ink-2">
              <Switch checked={!!downloadable} onCheckedChange={onDownloadableChange} disabled={disabled} aria-label="Allow download" />
              Download
            </label>
          )}
          <Button variant="secondary" size="sm" onClick={() => inputRef.current?.click()} disabled={disabled}>
            Replace
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div>
      {picker}
      <button
        type="button"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setOver(false)
          const f = e.dataTransfer.files?.[0]
          if (f) start(f)
        }}
        className={cn(
          "flex w-full flex-col items-center gap-2 rounded-[14px] border-[1.5px] border-dashed px-5 py-5 text-center transition-colors disabled:opacity-60",
          over ? "border-brand bg-brand-soft" : "border-brand-line bg-brand-soft/60 hover:bg-brand-soft"
        )}
      >
        <CloudUpload className="size-6 text-brand" aria-hidden />
        <b className="text-[13.5px] text-ink">{kind === "video" ? "Drop a video or click to upload" : "Drop a PDF or click to upload"}</b>
        <span className="max-w-md text-[12px] text-ink-3">
          {kind === "video"
            ? "MP4 or MOV up to 4 GB. We make HD and data-saver versions and add a watermark with the student’s phone number."
            : "PDF up to 50 MB. Students read it inside Altrio LMS; you choose whether they can download it."}
        </span>
      </button>
    </div>
  )
}

/* ------------------------------------------------------------------ MCQ editor */

const LETTERS = "ABCDEF"
const qid = () => Math.random().toString(36).slice(2, 8)

const BANK: Omit<McqQuestion, "id">[] = [
  {
    text: "Two 4 Ω resistors in series are connected to a 12 V battery. What current flows?",
    options: [
      { id: "a", text: "0.75 A" },
      { id: "b", text: "1.5 A" },
      { id: "c", text: "3 A" },
      { id: "d", text: "6 A" },
    ],
    correctId: "b",
    marks: 1,
  },
  {
    text: "Kirchhoff’s first law is a statement of the conservation of",
    options: [
      { id: "a", text: "energy" },
      { id: "b", text: "charge" },
      { id: "c", text: "momentum" },
      { id: "d", text: "mass" },
    ],
    correctId: "b",
    marks: 1,
  },
]

interface McqEditorProps {
  questions: McqQuestion[]
  timeLimit: number
  disabled?: boolean
  onChange: (questions: McqQuestion[]) => void
  onTimeLimitChange: (minutes: number) => void
}

/** MCQ editor: question text, options with "mark correct", add/remove options and questions, pull from the bank. */
export function McqEditor({ questions, timeLimit, disabled, onChange, onTimeLimitChange }: McqEditorProps) {
  const [pulling, setPulling] = useState(false)
  const timeId = useId()

  const edit = (id: string, fn: (q: McqQuestion) => McqQuestion) => onChange(questions.map((q) => (q.id === id ? fn(q) : q)))

  function addQuestion() {
    onChange([
      ...questions,
      { id: qid(), text: "", options: [{ id: qid(), text: "" }, { id: qid(), text: "" }], correctId: null, marks: 1 },
    ])
  }

  async function fromBank() {
    setPulling(true)
    await fakeDelay(400, 700)
    const q = BANK[questions.length % BANK.length]
    onChange([...questions, { ...q, id: qid(), options: q.options.map((o) => ({ ...o })) }])
    setPulling(false)
    toast.success("1 question added from the bank")
  }

  const missingAnswer = questions.filter((q) => !q.correctId).length

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-[13px]">
          <b className="text-ink">
            {plural(questions.length, "question")} · auto-marked
          </b>
          <label htmlFor={timeId} className="flex items-center gap-1.5 text-ink-3">
            <Input
              id={timeId}
              type="number"
              min={5}
              max={180}
              step={5}
              value={timeLimit}
              disabled={disabled}
              onChange={(e) => onTimeLimitChange(Math.min(180, Math.max(5, Number(e.target.value) || 5)))}
              className="h-8 w-16 px-2 text-center tabular-nums"
            />
            minutes
          </label>
        </div>
        <Button variant="soft" size="sm" onClick={fromBank} disabled={disabled || pulling}>
          {pulling ? <Loader2 className="animate-spin" aria-hidden /> : <Library aria-hidden />}
          From question bank
        </Button>
      </div>

      {missingAnswer > 0 && (
        <p className="rounded-lg bg-amber-bg px-3 py-2 text-[12.5px] font-medium text-amber" role="status">
          {plural(missingAnswer, "question")} still {missingAnswer === 1 ? "needs" : "need"} a correct answer.
        </p>
      )}

      <AnimatePresence initial={false}>
        {questions.map((q, qi) => (
          <motion.fieldset
            key={q.id}
            layout="position"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex flex-col gap-2.5 rounded-[12px] border border-line p-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <legend className="contents">
                <span className="text-[12px] text-ink-3">
                  Question {qi + 1} · MCQ · {plural(q.marks, "mark")}
                </span>
              </legend>
              <Button
                variant="ghost"
                size="icon-sm"
                disabled={disabled}
                onClick={() => onChange(questions.filter((x) => x.id !== q.id))}
                aria-label={`Delete question ${qi + 1}`}
              >
                <Trash2 aria-hidden />
              </Button>
            </div>
            <Textarea
              value={q.text}
              disabled={disabled}
              onChange={(e) => edit(q.id, (x) => ({ ...x, text: e.target.value }))}
              placeholder="Type the question"
              aria-label={`Question ${qi + 1} text`}
              className="min-h-14 font-semibold"
            />
            <ul className="grid gap-1.5 sm:grid-cols-2">
              {q.options.map((o, oi) => {
                const correct = q.correctId === o.id
                return (
                  <li
                    key={o.id}
                    className={cn(
                      "flex items-center gap-1.5 rounded-lg border p-1 pl-1.5 transition-colors",
                      correct ? "border-green bg-green-bg" : "border-line"
                    )}
                  >
                    <button
                      type="button"
                      disabled={disabled}
                      aria-pressed={correct}
                      onClick={() => edit(q.id, (x) => ({ ...x, correctId: o.id }))}
                      aria-label={`Mark option ${LETTERS[oi]} correct`}
                      title={correct ? "Correct answer" : "Mark correct"}
                      className={cn(
                        "grid size-7 shrink-0 place-items-center rounded-md text-[12px] font-bold transition-colors",
                        correct ? "bg-green text-primary-foreground" : "bg-sunken text-ink-2 hover:bg-green-bg hover:text-green"
                      )}
                    >
                      {correct ? <CircleCheck className="size-4" aria-hidden /> : LETTERS[oi]}
                    </button>
                    <input
                      value={o.text}
                      disabled={disabled}
                      onChange={(e) =>
                        edit(q.id, (x) => ({ ...x, options: x.options.map((y) => (y.id === o.id ? { ...y, text: e.target.value } : y)) }))
                      }
                      placeholder={`Option ${LETTERS[oi]}`}
                      aria-label={`Question ${qi + 1}, option ${LETTERS[oi]}${correct ? " (correct)" : ""}`}
                      className="h-7 min-w-0 flex-1 rounded bg-transparent px-1 text-[13px] text-ink outline-none placeholder:text-ink-4 focus-visible:ring-2 focus-visible:ring-brand/40"
                    />
                    {correct && <span className="sr-only">Correct answer</span>}
                    <button
                      type="button"
                      disabled={disabled || q.options.length <= 2}
                      onClick={() =>
                        edit(q.id, (x) => ({
                          ...x,
                          options: x.options.filter((y) => y.id !== o.id),
                          correctId: x.correctId === o.id ? null : x.correctId,
                        }))
                      }
                      aria-label={`Remove option ${LETTERS[oi]}`}
                      className="grid size-6 shrink-0 place-items-center rounded text-ink-4 hover:bg-hover hover:text-ink disabled:invisible"
                    >
                      <X className="size-3.5" aria-hidden />
                    </button>
                  </li>
                )
              })}
            </ul>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Button
                variant="ghost"
                size="sm"
                disabled={disabled || q.options.length >= 6}
                onClick={() => edit(q.id, (x) => ({ ...x, options: [...x.options, { id: qid(), text: "" }] }))}
              >
                <Plus aria-hidden />
                Add option
              </Button>
              <span className={cn("text-[12px]", q.correctId ? "text-green" : "text-amber")}>
                {q.correctId
                  ? `Answer: ${LETTERS[q.options.findIndex((o) => o.id === q.correctId)]}`
                  : "Click a letter to mark the correct answer"}
              </span>
            </div>
          </motion.fieldset>
        ))}
      </AnimatePresence>

      {questions.length === 0 && (
        <p className="rounded-[12px] border border-dashed border-line-2 px-4 py-6 text-center text-[13px] text-ink-3">
          No questions yet. Write one or pull from the bank.
        </p>
      )}

      <Button variant="secondary" onClick={addQuestion} disabled={disabled} className="self-start">
        <Plus aria-hidden />
        Add question
      </Button>
    </div>
  )
}
