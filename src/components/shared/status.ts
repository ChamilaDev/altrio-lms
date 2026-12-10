import type { BatchType, FeeStatus, JoinMode, StudentStatus, Tone } from "@/data/lms"

/** Status meaning from DESIGN.md: green = paid/active/correct, amber = due/pending/draft, red = overdue/inactive/wrong,
 *  blue = upload/revision, teal = O/L/team, violet = batch/quiz, neutral = info. */
export const FEE_TAG: Record<FeeStatus, { tone: Tone; label: string }> = {
  paid: { tone: "green", label: "Paid" },
  due: { tone: "amber", label: "Due" },
  overdue: { tone: "red", label: "Overdue" },
  none: { tone: "neutral", label: "No fee" },
}

export const STUDENT_STATUS_TAG: Record<StudentStatus, { tone: Tone; label: string }> = {
  active: { tone: "green", label: "Active" },
  pending: { tone: "amber", label: "Pending" },
  inactive: { tone: "red", label: "Inactive" },
}

export const BATCH_TYPE_TONE: Record<BatchType, Tone> = {
  "A/L": "violet",
  "O/L": "teal",
  Revision: "blue",
  "Paper class": "neutral",
  Team: "teal",
}

export const JOIN_MODE_LABEL: Record<JoinMode, string> = {
  open: "Open",
  approval: "Approval",
  invite: "Invite only",
}

export const COURSE_STATUS_TAG: Record<"published" | "draft" | "private", { tone: Tone; label: string }> = {
  published: { tone: "green", label: "Published" },
  draft: { tone: "amber", label: "Draft" },
  private: { tone: "neutral", label: "Private" },
}

/** Soft icon tiles / highlights per tone (Needs attention, stat icons). */
export const TONE_TILE: Record<Tone, string> = {
  violet: "bg-brand-soft text-brand",
  green: "bg-green-bg text-green",
  amber: "bg-amber-bg text-amber",
  red: "bg-red-bg text-red",
  blue: "bg-blue-bg text-blue",
  teal: "bg-teal-bg text-teal",
  neutral: "bg-sunken text-ink-2",
}
