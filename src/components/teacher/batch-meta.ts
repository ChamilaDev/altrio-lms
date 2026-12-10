import type { Batch, BatchType, JoinMode } from "@/data/lms"

export const JOIN_MODE_TONE = { open: "green", approval: "amber", invite: "neutral" } as const

export const JOIN_MODE_HELP: Record<JoinMode, string> = {
  open: "Anyone with the class code can join straight away.",
  approval: "Students request to join and you or your staff approve.",
  invite: "Only students you add can see this batch.",
}

export interface BatchTemplate {
  id: string
  label: string
  desc: string
  type: BatchType
  name: string
  short: string
  fee: number
  joinMode: JoinMode
  progressLabel: string
  slots: Batch["slots"]
}

/** The six New-batch templates. Each one pre-fills the form; everything can be changed afterwards. */
export const BATCH_TEMPLATES: BatchTemplate[] = [
  {
    id: "al",
    label: "A/L batch",
    desc: "Exam year, weekly theory, monthly fee",
    type: "A/L",
    name: "2029 A/L Physics — Theory",
    short: "2029 A/L Theory",
    fee: 4000,
    joinMode: "approval",
    progressLabel: "Syllabus covered",
    slots: [{ day: "Sat", time: "8:00 am – 12:00 pm", where: "Main hall + Zoom" }],
  },
  {
    id: "ol",
    label: "O/L batch",
    desc: "Grade, weekly class, monthly fee",
    type: "O/L",
    name: "O/L Science — Grade 10",
    short: "O/L Grade 10",
    fee: 2500,
    joinMode: "open",
    progressLabel: "Syllabus covered",
    slots: [{ day: "Tue", time: "3:30 – 5:30 pm", where: "Room 2" }],
  },
  {
    id: "rev",
    label: "Revision",
    desc: "Past papers and model papers",
    type: "Revision",
    name: "2027 A/L Physics — Revision",
    short: "2027 Revision",
    fee: 4500,
    joinMode: "approval",
    progressLabel: "Revision plan",
    slots: [{ day: "Sun", time: "1:00 – 5:00 pm", where: "Main hall + YouTube live" }],
  },
  {
    id: "paper",
    label: "Paper class",
    desc: "Weekly timed papers with marking",
    type: "Paper class",
    name: "Paper Class 2027",
    short: "Paper class 2027",
    fee: 1500,
    joinMode: "approval",
    progressLabel: "Papers done",
    slots: [{ day: "Sun", time: "8:00 – 11:00 am", where: "Main hall" }],
  },
  {
    id: "team",
    label: "Group / team",
    desc: "Olympiad, project or study group",
    type: "Team",
    name: "Science Project Team",
    short: "Project team",
    fee: 0,
    joinMode: "invite",
    progressLabel: "Milestones",
    slots: [{ day: "Fri", time: "6:00 – 8:00 pm", where: "Zoom" }],
  },
  {
    id: "custom",
    label: "Custom",
    desc: "Start empty",
    type: "A/L",
    name: "",
    short: "",
    fee: 0,
    joinMode: "approval",
    progressLabel: "Progress",
    slots: [],
  },
]

const TYPE_CODE: Record<BatchType, string> = { "A/L": "TH", "O/L": "OL", Revision: "RV", "Paper class": "PC", Team: "TM" }

/**
 * Class code students type to join this batch. The flagship batch uses the workspace code (DPA-27TH);
 * the others get a code built from the year/grade in their name and the batch type.
 */
export function batchCode(batch: Batch, workspaceCode: string): string {
  if (batch.id === "b27t") return workspaceCode
  const prefix = workspaceCode.split("-")[0] || "DPA"
  const num = batch.name.match(/\d{2,}/)?.[0]
  const tail = num ? `${num.slice(-2)}${TYPE_CODE[batch.type]}` : batch.short.replace(/[^A-Za-z]/g, "").slice(0, 4).toUpperCase()
  return `${prefix}-${tail || TYPE_CODE[batch.type]}`
}

export function feeLabel(fee: number): string {
  return fee > 0 ? `LKR ${fee.toLocaleString("en-US")} / month` : "Free"
}

export function whenLine(batch: Batch): string {
  return batch.slots.length ? batch.slots.map((s) => `${s.day} ${s.time}`).join(" · ") : "No schedule yet"
}
