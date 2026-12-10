import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

import { BATCHES, FEES_DEC_2026, STUDENT_ME, STUDENTS, type Student } from "@/data/lms"
import { useWorkspace } from "@/store/workspace"

export type MonthKey = `${number}-${string}` // "2026-12"
export const CURRENT_MONTH: MonthKey = "2026-12"
export const MONTHS: { key: MonthKey; label: string }[] = [
  { key: "2026-11", label: "November 2026" },
  { key: "2026-12", label: "December 2026" },
  { key: "2027-01", label: "January 2027" },
]

export type PaymentMethod = "Cash" | "Bank transfer" | "Bank slip" | "Card" | "Online"

export interface Receipt {
  number: string
  studentId: string
  month: MonthKey
  amount: number
  method: PaymentMethod
  receivedBy: string
  date: string
}

export interface FeeSummary {
  expected: number
  collected: number
  outstanding: number
  unpaidStudents: number
  freeStudents: number
  byBatch: { batchId: string; paid: number; of: number }[]
}

const key = (studentId: string, month: MonthKey) => `${studentId}:${month}` as const

/** Monthly fee a student pays: the fee of their first (primary) batch. */
export function monthlyFeeFor(student: Pick<Student, "batchIds">): { amount: number; batchId?: string } {
  const batchId = student.batchIds[0]
  const batch = BATCHES.find((b) => b.id === batchId)
  return { amount: batch?.monthlyFee ?? 0, batchId }
}

// Receipts already issued in December 2026: 325 paid, so numbering continues from 0326.
const PAID_SO_FAR = FEES_DEC_2026.byBatch.reduce((n, b) => n + b.paid, 0)

function seedReceipts(): Record<string, Receipt> {
  const out: Record<string, Receipt> = {}
  let n = 301 // sample receipts sit somewhere inside the 325 already issued
  for (const s of STUDENTS) {
    if (s.fee !== "paid") continue
    const { amount } = monthlyFeeFor(s)
    out[key(s.id, CURRENT_MONTH)] = {
      number: `RC-2612-${String(n++).padStart(4, "0")}`,
      studentId: s.id,
      month: CURRENT_MONTH,
      amount,
      method: s.id === STUDENT_ME.id ? "Bank slip" : "Cash",
      receivedBy: s.id === STUDENT_ME.id ? "Chathuri Mendis" : "Nadeesha Peris",
      date: "2026-12-05",
    }
  }
  // November 2026 is closed: everyone paid except students already behind on fees
  let nov = 288
  for (const s of STUDENTS) {
    if (s.status === "pending" || s.fee === "overdue" || s.id === STUDENT_ME.id) continue
    const { amount } = monthlyFeeFor(s)
    if (!amount) continue
    out[key(s.id, "2026-11")] = {
      number: `RC-2611-${String(nov++).padStart(4, "0")}`,
      studentId: s.id,
      month: "2026-11",
      amount,
      method: "Cash",
      receivedBy: "Nadeesha Peris",
      date: "2026-11-06",
    }
  }
  // Sanduni's earlier months, for the student Fees page
  for (const [month, day, num] of [["2026-10", "2026-10-06", "RC-2610-0291"], ["2026-11", "2026-11-04", "RC-2611-0303"]] as const) {
    out[key(STUDENT_ME.id, month)] = {
      number: num,
      studentId: STUDENT_ME.id,
      month,
      amount: 4000,
      method: "Bank slip",
      receivedBy: "Nadeesha Peris",
      date: day,
    }
  }
  return out
}

/** A month's summary from paid counts per batch (enrolment as in December). */
function monthSummary(paid: Record<string, number>): FeeSummary {
  const byBatch = FEES_DEC_2026.byBatch.map((b) => ({ batchId: b.batchId, of: b.of, paid: paid[b.batchId] ?? 0 }))
  return { ...computeSummary(byBatch), freeStudents: FEES_DEC_2026.freeStudents, byBatch }
}

/**
 * Totals worked out from the per-batch counts, so they can never drift from the table:
 * expected = Σ enrolled × fee, collected = Σ paid × fee, outstanding = expected − collected.
 */
export function computeSummary(byBatch: FeeSummary["byBatch"]) {
  let expected = 0
  let collected = 0
  let unpaidStudents = 0
  for (const b of byBatch) {
    const fee = BATCHES.find((x) => x.id === b.batchId)?.monthlyFee ?? 0
    expected += b.of * fee
    collected += b.paid * fee
    unpaidStudents += b.of - b.paid
  }
  const outstanding = expected - collected
  const pct = expected ? Math.round((collected / expected) * 100) : 0
  return { expected, collected, outstanding, unpaidStudents, pct }
}

const seed = () => ({
  receipts: seedReceipts(),
  summaries: {
    [CURRENT_MONTH]: {
      expected: FEES_DEC_2026.expected,
      collected: FEES_DEC_2026.collected,
      outstanding: FEES_DEC_2026.outstanding,
      unpaidStudents: FEES_DEC_2026.unpaidStudents,
      freeStudents: FEES_DEC_2026.freeStudents,
      byBatch: FEES_DEC_2026.byBatch.map((b) => ({ ...b })),
    },
    // November is almost fully collected; January opens on 10 Jan with nothing paid yet
    "2026-11": monthSummary({ b27t: 136, b26r: 93, b28t: 55, bol11: 72, bpc26: 29 }),
    "2027-01": monthSummary({}),
  } as Record<string, FeeSummary>,
  nextReceiptNo: PAID_SO_FAR + 1,
})

interface PaymentsState extends ReturnType<typeof seed> {
  /** Records payments for students who haven't paid this month. Returns the receipts issued. */
  markPaid: (studentIds: string[], opts?: { month?: MonthKey; method?: PaymentMethod; receivedBy?: string }) => Receipt[]
  reset: () => void
}

export const usePayments = create<PaymentsState>()(
  persist(
    (set, get) => ({
      ...seed(),

      markPaid: (studentIds, { month = CURRENT_MONTH, method = "Cash", receivedBy = "Dilshan Fernando" } = {}) => {
        const s = get()
        const students = useWorkspace.getState().students
        const receipts = { ...s.receipts }
        let summary = s.summaries[month] ? structuredClone(s.summaries[month]) : undefined
        // receipt numbers run per month: next after the receipts already issued that month
        let seq = summary ? summary.byBatch.reduce((n, b) => n + b.paid, 0) + 1 : s.nextReceiptNo
        const issued: Receipt[] = []
        const [yyyy, mm] = month.split("-")

        for (const id of studentIds) {
          const student = students.find((st) => st.id === id)
          if (!student || receipts[key(id, month)]) continue
          const { amount, batchId } = monthlyFeeFor(student)
          if (amount === 0) continue
          const receipt: Receipt = {
            number: `RC-${yyyy.slice(2)}${mm}-${String(seq++).padStart(4, "0")}`,
            studentId: id,
            month,
            amount,
            method,
            receivedBy,
            date: new Date().toISOString(),
          }
          receipts[key(id, month)] = receipt
          issued.push(receipt)
          if (summary) {
            summary.collected += amount
            summary.outstanding = Math.max(0, summary.outstanding - amount)
            summary.unpaidStudents = Math.max(0, summary.unpaidStudents - 1)
            summary.byBatch = summary.byBatch.map((b) => (b.batchId === batchId ? { ...b, paid: Math.min(b.of, b.paid + 1) } : b))
          }
          if (month === CURRENT_MONTH) useWorkspace.getState().setStudentFee(id, "paid")
        }

        if (issued.length) {
          set({
            receipts,
            nextReceiptNo: month === CURRENT_MONTH ? seq : s.nextReceiptNo,
            summaries: summary ? { ...s.summaries, [month]: summary } : s.summaries,
          })
        }
        return issued
      },

      reset: () => set(seed()),
    }),
    {
      name: "altrio:payments",
      version: 2,
      // v2 adds November and January; start from fresh seed data
      migrate: () => seed() as unknown as PaymentsState,
      storage: createJSONStorage(() => localStorage),
    }
  )
)

export const receiptFor = (receipts: Record<string, Receipt>, studentId: string, month: MonthKey = CURRENT_MONTH) =>
  receipts[key(studentId, month)]
