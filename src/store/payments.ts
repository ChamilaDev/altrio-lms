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
        let seq = s.nextReceiptNo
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
            nextReceiptNo: seq,
            summaries: summary ? { ...s.summaries, [month]: summary } : s.summaries,
          })
        }
        return issued
      },

      reset: () => set(seed()),
    }),
    {
      name: "altrio:payments",
      version: 1,
      storage: createJSONStorage(() => localStorage),
    }
  )
)

export const receiptFor = (receipts: Record<string, Receipt>, studentId: string, month: MonthKey = CURRENT_MONTH) =>
  receipts[key(studentId, month)]
