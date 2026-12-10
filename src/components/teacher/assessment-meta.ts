import { PAPER_14 } from "@/data/lms"
import { PAPER_14_ID } from "@/store/grading"

export interface PaperStats {
  id: string
  label: string
  submitted: number
  of: number
  avg: number
  outOf: number
  avgLabel: string
  /** Change against the previous paper, e.g. +2.4. */
  trend?: { value: string; vs: string; up: boolean }
  passRate: number
  passMark: number
  distribution: { range: string; n: number }[]
  hardest: typeof PAPER_14.hardest
  /** Only Paper 14 has a structured part in the marking queue. */
  hasQueue: boolean
}

/** Paper 14 numbers come from lms.ts; the other three are smaller demo papers in the same batch. */
export const PAPERS: PaperStats[] = [
  {
    id: PAPER_14_ID,
    label: "Paper 14 · MCQ + structured",
    submitted: PAPER_14.submitted,
    of: PAPER_14.of,
    avg: PAPER_14.mcqAvg,
    outOf: PAPER_14.mcqOutOf,
    avgLabel: "Average (MCQ)",
    trend: { value: "+2.4", vs: "Paper 13", up: true },
    passRate: PAPER_14.passRate,
    passMark: 50,
    distribution: PAPER_14.distribution,
    hardest: PAPER_14.hardest,
    hasQueue: true,
  },
  {
    id: "essay4",
    label: "Unit 4 essay",
    submitted: 96,
    of: 142,
    avg: 14.1,
    outOf: 20,
    avgLabel: "Average",
    passRate: 84,
    passMark: 50,
    distribution: [
      { range: "0–4", n: 1 },
      { range: "5–8", n: 4 },
      { range: "9–12", n: 21 },
      { range: "13–16", n: 47 },
      { range: "17–18", n: 15 },
      { range: "19–20", n: 8 },
    ],
    hardest: [],
    hasQueue: false,
  },
  {
    id: "lab-ohm",
    label: "Lab report · Ohm’s law",
    submitted: 131,
    of: 142,
    avg: 8.3,
    outOf: 10,
    avgLabel: "Average",
    trend: { value: "−0.4", vs: "last lab", up: false },
    passRate: 93,
    passMark: 50,
    distribution: [
      { range: "0–2", n: 0 },
      { range: "3–4", n: 3 },
      { range: "5–6", n: 11 },
      { range: "7–8", n: 52 },
      { range: "9", n: 41 },
      { range: "10", n: 24 },
    ],
    hardest: [],
    hasQueue: false,
  },
  {
    id: "quiz-res",
    label: "Quiz · resistance",
    submitted: 127,
    of: 142,
    avg: 15.6,
    outOf: 20,
    avgLabel: "Average",
    trend: { value: "+1.1", vs: "last quiz", up: true },
    passRate: 88,
    passMark: 50,
    distribution: [
      { range: "0–4", n: 2 },
      { range: "5–8", n: 5 },
      { range: "9–12", n: 13 },
      { range: "13–16", n: 49 },
      { range: "17–18", n: 37 },
      { range: "19–20", n: 21 },
    ],
    hardest: [
      { q: 14, topic: "Resistors in parallel", correct: 38, wrong: "C", wrongPct: 44 },
      { q: 9, topic: "Resistivity and length", correct: 51, wrong: "A", wrongPct: 31 },
      { q: 3, topic: "Temperature and resistance", correct: 64, wrong: "D", wrongPct: 22 },
    ],
    hasQueue: false,
  },
]

/** What each student wrote for Question 2 (page 1 of their answer sheet). */
export const ANSWER_SHEETS: Record<string, { lines: string[]; note: string }> = {
  "Kavindu Rathnayake": {
    lines: [
      "Loop ABCDA:  12 − 2I₁ − 4(I₁ − I₂) = 0",
      "Loop BEFCB:  −3I₂ + 4(I₁ − I₂) − 6 = 0",
      "⇒ 6I₁ − 4I₂ = 12  …(1)",
      "⇒ 4I₁ − 7I₂ = 6   …(2)",
      "Solving: I₁ = 2.31, I₂ = 0.46",
    ],
    note: "✓ correct loops · ✓ algebra · ✗ unit missing on final answer",
  },
  "Yasiru Bandara": {
    lines: [
      "Loop ABCDA:  12 = 2I₁ + 4(I₁ − I₂)",
      "Loop BEFCB:  6 = 4(I₁ − I₂) − 3I₂",
      "6I₁ − 4I₂ = 12 ;  4I₁ − 7I₂ = 6",
      "I₁ = 2.31 A ,  I₂ = 0.46 A",
    ],
    note: "✓ correct loops · ✓ answer with units · working a little brief",
  },
  "Sanduni Silva": {
    lines: [
      "Take clockwise currents I₁ (left), I₂ (right)",
      "Left loop:  12 − 2I₁ − 4(I₁ − I₂) = 0",
      "Right loop:  4(I₁ − I₂) − 3I₂ − 6 = 0",
      "From (1): I₁ = (12 + 4I₂) / 6",
      "Sub. into (2): I₂ = 0.46 A ,  I₁ = 2.31 A",
      "Current in 4 Ω = I₁ − I₂ = 1.85 A",
    ],
    note: "✓ clear method · ✓ units · ✓ extra step for the 4 Ω branch",
  },
  "Hiruni Wijesinghe": {
    lines: [
      "Loop 1:  12 − 2I₁ − 4I₂ = 0",
      "Loop 2:  −3I₂ − 6 = 0",
      "I₂ = −2 A",
      "I₁ = 10 A",
    ],
    note: "✗ shared 4 Ω branch current treated wrongly · answers off",
  },
  "Dulmini Perera": {
    lines: [
      "Loop ABCDA:  12 − 2I₁ − 4(I₁ − I₂) = 0",
      "6I₁ − 4I₂ = 12",
      "(second loop not attempted)",
    ],
    note: "✓ first loop only · incomplete",
  },
  "Nimesh Fonseka": {
    lines: [
      "Loop ABCDA:  12 − 2I₁ − 4(I₁ − I₂) = 0",
      "Loop BEFCB:  −3I₂ + 4(I₁ − I₂) − 6 = 0",
      "6I₁ − 4I₂ = 12 ;  4I₁ − 7I₂ = 6",
      "× 2 / × 3 :  I₂ = 0.64 A  (arithmetic slip)",
      "I₁ = 2.43 A",
    ],
    note: "✓ correct loops · ✗ arithmetic slip when solving",
  },
}
