import { STUDENT_ME, WORKSPACES } from "@/data/lms"

export type Workspace = (typeof WORKSPACES)[number]

/** The workspace a class code belongs to (codes are matched in uppercase). */
export const findWorkspace = (code: string) => WORKSPACES.find((w) => w.code === code.trim().toUpperCase())

/** Course ids behind STUDENT_ME.myCourses (same order). Only Dilshan Physics courses open in the player. */
export const MY_COURSE_IDS = ["elec", "mech", "org", "vec", "units"] as const

export const MY_COURSES = STUDENT_ME.myCourses.map((c, i) => ({ ...c, id: MY_COURSE_IDS[i] }))

export const BATCH_DESC: Record<string, string> = {
  b27t: "Full A/L physics syllabus over two years. Live classes, recordings and weekly papers.",
  b26r: "Fast revision of the whole syllabus with past paper discussion before the exam.",
  b28t: "Start the A/L syllabus from the first unit, with weekly theory and practice questions.",
  bol11: "Grade 11 physics units, explained simply, with plenty of practice for the O/L exam.",
  bpc26: "One full model paper every week, marked with feedback and a class rank.",
  boly: "Small group for physics olympiad preparation. Short entry test before approval.",
}

export const COURSE_DESC: Record<string, string> = {
  elec: "Ohm’s law to potentiometers, with videos, notes, MCQs and structured questions.",
  mech: "Motion, forces, energy and circular motion, with a worked example for every idea.",
  past: "Eleven years of past papers with answers and video explanations.",
  units: "SI units, dimensions and measurement errors. Free to start.",
  ol: "The physics units of the O/L science syllabus, with short videos and quizzes.",
  papers: "Thirty weekly papers with marking and class ranks.",
  prac: "Every A/L practical explained with sample readings, graphs and common mistakes.",
}

export type CatalogKind = "Batch" | "Course" | "Team"

/** Catalog entries for workspaces whose data isn't in the teacher-side stores. */
export interface ExternalItem {
  id: string
  kind: CatalogKind
  meta: string
  title: string
  desc: string
  price: string
  per: string
  /** in: already a member · open: enroll now · approve: request to join */
  mode: "in" | "open" | "approve"
}

export const EXTERNAL_CATALOG: Record<string, ExternalItem[]> = {
  ncl: [
    { id: "chem27", kind: "Batch", meta: "Mon · 4:00 pm", title: "2027 A/L Chemistry", desc: "Physical, inorganic and organic chemistry with weekly papers.", price: "LKR 3,500", per: "/ month", mode: "in" },
    { id: "org", kind: "Course", meta: "28 lessons · 11h", title: "Organic Chemistry", desc: "Reaction mechanisms, isomerism and conversions, step by step.", price: "Included", per: "in 2027 A/L Chemistry", mode: "in" },
    { id: "inorg", kind: "Course", meta: "16 lessons · 6h", title: "Inorganic crash course", desc: "The s, p and d blocks in six hours, with a quiz after every lesson.", price: "LKR 1,500", per: "one time", mode: "open" },
  ],
  rvm: [
    { id: "vec", kind: "Course", meta: "20 lessons · 8h", title: "Combined Maths · Vectors", desc: "Vector algebra and geometry with exam-style problems.", price: "LKR 2,500", per: "one time", mode: "in" },
    { id: "cm27", kind: "Batch", meta: "Sat · 1:00 pm", title: "2027 Combined Maths", desc: "Pure and applied maths, two classes a week, monthly papers.", price: "LKR 3,000", per: "/ month", mode: "approve" },
  ],
  sbh: [
    { id: "bio27", kind: "Batch", meta: "Wed · 5:00 pm", title: "2027 A/L Biology", desc: "Full biology syllabus with diagrams, MCQs and essay practice.", price: "LKR 3,000", per: "/ month", mode: "approve" },
  ],
  lea: [
    { id: "spoken", kind: "Course", meta: "14 lessons · 5h", title: "Spoken English basics", desc: "Everyday speaking practice with short videos and recordings you send back.", price: "Free", per: "", mode: "open" },
    { id: "gen27", kind: "Batch", meta: "Sun · 10:00 am", title: "A/L General English", desc: "Weekly class for the General English paper, with marked essays.", price: "LKR 1,500", per: "/ month", mode: "approve" },
    { id: "club", kind: "Team", meta: "Fridays online", title: "Debate club", desc: "Practise speaking in English with a small group every Friday.", price: "Free", per: "", mode: "approve" },
  ],
}

/** "4:00 – 6:00 pm" → "4:00 pm"; "8:00 am – 12:00 pm" → "8:00 am". */
export function startTime(range: string): string {
  const [start, end = ""] = range.split(/\s*–\s*/)
  if (/[ap]m$/i.test(start)) return start
  const suffix = end.match(/[ap]m$/i)?.[0] ?? ""
  return `${start} ${suffix}`.trim()
}
