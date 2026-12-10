// Altrio LMS demo data. Copy to src/data/lms.ts.
// This file is the source of truth: if a reference design shows a different number, use this one.
// Aggregates (412 students, fee totals) are stored as numbers because only a sample of students is listed.
import type { Role } from "../lib/permissions";

export type Tone = "violet" | "green" | "amber" | "red" | "blue" | "teal" | "neutral";
export type AvatarColor = { bg: string; fg: string };

const av = (bg: string, fg: string): AvatarColor => ({ bg, fg });

/* ---------------- Demo accounts ---------------- */
export const DEMO_ACCOUNTS = [
  { role: "teacher" as const, email: "teacher@altriolms.com", password: "demo1234", name: "Dilshan Fernando", subtitle: "Owner, Dilshan Physics Academy", initials: "DF", color: av("#ede9fe", "#5b21b6"), home: "/t" },
  { role: "student" as const, email: "student@altriolms.com", password: "demo1234", name: "Sanduni Silva", subtitle: "2027 A/L · enrolled in 3 workspaces", initials: "SS", color: av("#fce7f3", "#9d174d"), home: "/s" },
];

/* ---------------- Workspaces ---------------- */
export const WORKSPACES = [
  { id: "dpa", name: "Dilshan Physics Academy", owner: "Dilshan Fernando", initials: "DP", color: av("#6d28d9", "#ffffff"), code: "DPA-27TH", plan: "Pro plan", subject: "A/L & O/L physics · Colombo & online", students: 412, storageUsedGb: 38.4, storageGb: 100 },
  { id: "ncl", name: "Nethmi Chem Lab", owner: "Nethmi Rajapaksha", initials: "NC", color: av("#0f766e", "#ffffff"), code: "NCL-27", plan: "Starter", subject: "A/L chemistry", students: 188, storageUsedGb: 9.1, storageGb: 25 },
  { id: "rvm", name: "Ravi Maths", owner: "Ravi Gunatilake", initials: "RM", color: av("#1d4ed8", "#ffffff"), code: "RVM-CM27", plan: "Starter", subject: "Combined maths", students: 240, storageUsedGb: 12.6, storageGb: 25 },
  { id: "sbh", name: "Sahan Biology Hub", owner: "Sahan Wickramasinghe", initials: "SB", color: av("#f3f1f9", "#6b6585"), code: "SBH-27", plan: "Starter", subject: "A/L biology", students: 131, storageUsedGb: 4.2, storageGb: 25 },
  // Not one of Sanduni's workspaces yet: lets the Join page show a code that really joins.
  { id: "lea", name: "Lakmini English Academy", owner: "Lakmini Perera", initials: "LE", color: av("#be123c", "#ffffff"), code: "LEA-ENG27", plan: "Starter", subject: "English for A/L & O/L · online", students: 156, storageUsedGb: 3.8, storageGb: 25 },
];

/* ---------------- Batches (Dilshan Physics Academy) ---------------- */
export type JoinMode = "open" | "approval" | "invite";
export type BatchType = "A/L" | "O/L" | "Revision" | "Paper class" | "Team";
export interface Batch {
  id: string; name: string; short: string; type: BatchType; students: number; monthlyFee: number;
  joinMode: JoinMode; progress: number; progressLabel: string; color: AvatarColor;
  slots: { day: string; time: string; where: string }[]; courseIds: string[]; staffIds: string[];
}
export const BATCHES: Batch[] = [
  { id: "b27t", name: "2027 A/L Physics — Theory", short: "2027 A/L Theory", type: "A/L", students: 142, monthlyFee: 4000, joinMode: "approval", progress: 68, progressLabel: "Syllabus covered", color: av("#ede9fe", "#5b21b6"),
    slots: [{ day: "Sat", time: "8:00 am – 12:00 pm", where: "Main hall + Zoom" }, { day: "Thu", time: "4:00 – 6:00 pm", where: "Zoom" }], courseIds: ["mech", "elec", "waves"], staffIds: ["ishara", "nadeesha"] },
  { id: "b26r", name: "2026 A/L Physics — Revision", short: "2026 Revision", type: "Revision", students: 96, monthlyFee: 4500, joinMode: "approval", progress: 84, progressLabel: "Revision plan", color: av("#dbeafe", "#1e3a8a"),
    slots: [{ day: "Sun", time: "1:00 – 5:00 pm", where: "Main hall + YouTube live" }], courseIds: ["past"], staffIds: ["ishara"] },
  { id: "b28t", name: "2028 A/L Physics — Theory", short: "2028 A/L Theory", type: "A/L", students: 58, monthlyFee: 4000, joinMode: "open", progress: 22, progressLabel: "Syllabus covered", color: av("#fef3c7", "#92400e"),
    slots: [{ day: "Sat", time: "1:30 – 4:30 pm", where: "Main hall" }], courseIds: ["units", "mech"], staffIds: ["nadeesha"] },
  { id: "bol11", name: "O/L Science — Grade 11", short: "O/L Grade 11", type: "O/L", students: 74, monthlyFee: 2500, joinMode: "open", progress: 71, progressLabel: "Syllabus covered", color: av("#ccfbf1", "#115e59"),
    slots: [{ day: "Wed", time: "3:30 – 5:30 pm", where: "Room 2" }], courseIds: ["ol"], staffIds: ["kasun"] },
  { id: "bpc26", name: "Paper Class 2026", short: "Paper class", type: "Paper class", students: 30, monthlyFee: 1500, joinMode: "approval", progress: 47, progressLabel: "Papers done (14 of 30)", color: av("#f4f4f5", "#3f3f46"),
    slots: [{ day: "Sun", time: "8:00 – 11:00 am", where: "Main hall" }], courseIds: ["papers"], staffIds: ["ruwan"] },
  { id: "boly", name: "Physics Olympiad Team", short: "Olympiad team", type: "Team", students: 12, monthlyFee: 0, joinMode: "invite", progress: 35, progressLabel: "Problem sets", color: av("#f3e8ff", "#6b21a8"),
    slots: [{ day: "Fri", time: "6:00 – 8:00 pm", where: "Zoom" }], courseIds: ["oly"], staffIds: [] },
];

/** Fees for December 2026. expected = Σ students × fee = 1,462,000; collected = Σ paid × fee = 1,184,500; 75 unpaid owe 277,500 */
export const FEES_DEC_2026 = {
  month: "December 2026", dueDate: "10 Dec",
  expected: 1_462_000, collected: 1_184_500, outstanding: 277_500, unpaidStudents: 75, freeStudents: 12, // Olympiad team (no fee)
  byBatch: [
    { batchId: "b27t", paid: 114, of: 142 },
    { batchId: "b26r", paid: 80, of: 96 },
    { batchId: "b28t", paid: 44, of: 58 },
    { batchId: "bol11", paid: 62, of: 74 },
    { batchId: "bpc26", paid: 25, of: 30 },
  ],
};

/* ---------------- Students (sample; workspace total is 412) ---------------- */
export type StudentStatus = "active" | "pending" | "inactive";
export type FeeStatus = "paid" | "due" | "overdue" | "none";
export interface Student {
  id: string; name: string; initials: string; color: AvatarColor; school: string; phone: string;
  batchIds: string[]; progress: number; attendance: number | null; fee: FeeStatus; lastActive: string; status: StudentStatus;
}
export const STUDENT_COUNTS = { all: 412, active: 399, pending: 4, inactive: 9 };
export const STUDENTS: Student[] = [
  { id: "DPA-27-0142", name: "Sanduni Silva", initials: "SS", color: av("#fce7f3", "#9d174d"), school: "Visakha Vidyalaya", phone: "077 412 8890", batchIds: ["b27t", "bpc26"], progress: 64, attendance: 96, fee: "paid", lastActive: "9:42 am", status: "active" },
  { id: "DPA-27-0087", name: "Kavindu Rathnayake", initials: "KR", color: av("#dbeafe", "#1e3a8a"), school: "Royal College", phone: "071 238 1045", batchIds: ["b27t"], progress: 58, attendance: 91, fee: "due", lastActive: "9:15 am", status: "active" },
  { id: "DPA-26-0311", name: "Malsha Nanayakkara", initials: "MN", color: av("#d1fae5", "#065f46"), school: "Devi Balika", phone: "076 590 2231", batchIds: ["b26r", "bpc26"], progress: 81, attendance: 88, fee: "due", lastActive: "8:58 am", status: "active" },
  { id: "PENDING-1", name: "Hiruni Wijesinghe", initials: "HW", color: av("#e0e7ff", "#3730a3"), school: "Musaeus College", phone: "070 115 6672", batchIds: ["b27t"], progress: 0, attendance: null, fee: "none", lastActive: "Requested today", status: "pending" },
  { id: "DPA-OL-0044", name: "Tharindu Jayawardena", initials: "TJ", color: av("#fef3c7", "#92400e"), school: "Ananda College", phone: "072 664 3109", batchIds: ["bol11"], progress: 47, attendance: 84, fee: "paid", lastActive: "Yesterday", status: "active" },
  { id: "DPA-28-0019", name: "Dulmini Perera", initials: "DP", color: av("#ffe4e6", "#9f1239"), school: "Holy Family Convent", phone: "075 220 8194", batchIds: ["b28t"], progress: 12, attendance: 62, fee: "overdue", lastActive: "12 days ago", status: "inactive" },
  { id: "DPA-27-0203", name: "Yasiru Bandara", initials: "YB", color: av("#ede9fe", "#5b21b6"), school: "Trinity College", phone: "077 903 4471", batchIds: ["b27t"], progress: 72, attendance: 94, fee: "due", lastActive: "2 hours ago", status: "active" },
  { id: "DPA-26-0278", name: "Ishani Kumari", initials: "IK", color: av("#ccfbf1", "#115e59"), school: "Sujatha Vidyalaya", phone: "071 776 0021", batchIds: ["b26r"], progress: 88, attendance: 97, fee: "paid", lastActive: "Yesterday", status: "active" },
  { id: "DPA-28-0033", name: "Chamod Herath", initials: "CH", color: av("#fae8ff", "#86198f"), school: "Dharmaraja College", phone: "070 448 9013", batchIds: ["b28t"], progress: 9, attendance: 58, fee: "due", lastActive: "10 days ago", status: "inactive" },
  { id: "DPA-26-0074", name: "Nimesh Fonseka", initials: "NF", color: av("#ccfbf1", "#115e59"), school: "St. Joseph's College", phone: "075 341 0098", batchIds: ["b26r"], progress: 66, attendance: 86, fee: "due", lastActive: "Yesterday", status: "active" },
  { id: "DPA-PC-0011", name: "Ama Kulatunga", initials: "AK", color: av("#dcfce7", "#166534"), school: "Ladies' College", phone: "078 223 6540", batchIds: ["bpc26"], progress: 52, attendance: 90, fee: "paid", lastActive: "Today", status: "active" },
];

export const JOIN_REQUESTS = [
  { id: "r1", name: "Hiruni Wijesinghe", initials: "HW", color: av("#e0e7ff", "#3730a3"), text: "Wants to join 2027 A/L Physics — Theory", batchId: "b27t" },
  { id: "r2", name: "Pasan Dissanayake", initials: "PD", color: av("#ccfbf1", "#115e59"), text: "Wants to join 2028 A/L Physics — Theory", batchId: "b28t" },
  { id: "r3", name: "Nethmi Gunasekara", initials: "NG", color: av("#fef3c7", "#92400e"), text: "Enrolled in Mechanics Masterclass · paid LKR 6,000", courseId: "mech" },
  { id: "r4", name: "Ravindu Senanayake", initials: "RS", color: av("#fce7f3", "#9d174d"), text: "Wants to join O/L Science — Grade 11", batchId: "bol11" },
];

/* ---------------- Staff ---------------- */
export const STAFF: { id: string; name: string; initials: string; email: string; role: Role; batchIds: string[] | "all"; lastActive: string; status: "active" | "invited"; color: AvatarColor }[] = [
  { id: "dilshan", name: "Dilshan Fernando", initials: "DF", email: "teacher@altriolms.com", role: "owner", batchIds: "all", lastActive: "Now", status: "active", color: av("#ede9fe", "#5b21b6") },
  { id: "kasun", name: "Kasun Abeysekara", initials: "KA", email: "kasun@dpa.lk", role: "teacher", batchIds: ["bol11"], lastActive: "1 hour ago", status: "active", color: av("#e0e7ff", "#3730a3") },
  { id: "ishara", name: "Ishara Jayasuriya", initials: "IJ", email: "ishara@dpa.lk", role: "assistant", batchIds: ["b27t", "b26r"], lastActive: "12 min ago", status: "active", color: av("#ccfbf1", "#115e59") },
  { id: "nadeesha", name: "Nadeesha Peris", initials: "NP", email: "nadeesha@dpa.lk", role: "classAdmin", batchIds: ["b27t", "b28t"], lastActive: "Yesterday", status: "active", color: av("#fef3c7", "#92400e") },
  { id: "ruwan", name: "Ruwan Weerasinghe", initials: "RW", email: "ruwan@dpa.lk", role: "marker", batchIds: ["bpc26"], lastActive: "3 days ago", status: "active", color: av("#dbeafe", "#1e3a8a") },
  { id: "chathuri", name: "Chathuri Mendis", initials: "CM", email: "chathuri@dpa.lk", role: "accountant", batchIds: "all", lastActive: "—", status: "invited", color: av("#fce7f3", "#9d174d") },
];

/* ---------------- Courses ---------------- */
export type LessonType = "video" | "youtube" | "pdf" | "quiz" | "assignment" | "live" | "text" | "paper";
export interface Lesson { id: string; title: string; type: LessonType; meta: string; release?: "now" | { date: string } | "afterPrevious"; draft?: boolean; youtubeUrl?: string }
export interface Unit { id: string; title: string; lessons: Lesson[] }
export interface Course {
  id: string; workspaceId: string; title: string; level: string; glyph: string; cover: AvatarColor;
  status: "published" | "draft" | "private"; lessons: number; lessonsLabel: string; students: number;
  batchIds: string[]; access: string; price: number | "included" | "free"; units?: Unit[];
}
export const LIBRARY_STATS = { videos: 214, youtubeLinks: 96, pdfs: 380, questions: 1240 };

export const COURSES: Course[] = [
  { id: "mech", workspaceId: "dpa", title: "Mechanics Masterclass", level: "A/L", glyph: "F = ma", cover: av("#5b21b6", "#ede9fe"), status: "published", lessons: 42, lessonsLabel: "42 lessons", students: 236, batchIds: ["b27t", "b28t"], access: "Batches + sold separately", price: 6000 },
  { id: "elec", workspaceId: "dpa", title: "Current Electricity", level: "A/L", glyph: "V = IR", cover: av("#1e1240", "#c4b5fd"), status: "published", lessons: 42, lessonsLabel: "42 lessons · weekly release", students: 142, batchIds: ["b27t"], access: "Batch members", price: "included",
    units: [
      { id: "u1", title: "Unit 1 · Basics", lessons: [
        { id: "u1l1", title: "Charge, current and drift velocity", type: "video", meta: "Video · 32 min" },
        { id: "u1l2", title: "Ohm’s law experiment demo", type: "youtube", meta: "YouTube · 9 min", youtubeUrl: "https://youtu.be/ohms-law-demo" },
        { id: "u1l3", title: "Resistance & resistivity quiz", type: "quiz", meta: "Quiz · 20 MCQ" },
      ] },
      { id: "u2", title: "Unit 2 · Kirchhoff’s laws", lessons: [
        { id: "u2l1", title: "Kirchhoff’s laws, part 1", type: "video", meta: "Video · 41 min" },
        { id: "u2l2", title: "Kirchhoff’s laws, part 2", type: "video", meta: "Video · 38 min" },
        { id: "u2l3", title: "Kirchhoff notes", type: "pdf", meta: "PDF · 8 pages" },
        { id: "u2l4", title: "Structured questions", type: "assignment", meta: "Assignment · due Fri 11 Dec", release: "afterPrevious" },
      ] },
      { id: "u3", title: "Unit 3 · Potentiometer", lessons: [
        { id: "u3l1", title: "Potentiometer principle", type: "video", meta: "Opens 17 Dec", release: { date: "2026-12-17T18:00" } },
        { id: "u3l2", title: "Comparing EMFs", type: "video", meta: "Opens 17 Dec", release: { date: "2026-12-17T18:00" } },
        { id: "u3l3", title: "Thursday live: potentiometer problems", type: "live", meta: "Live · Thu 17 Dec, 4:00 pm" },
        { id: "u3l4", title: "Paper 15 · Electricity section", type: "paper", meta: "Paper · 25 MCQ" },
      ] },
    ] },
  { id: "waves", workspaceId: "dpa", title: "Waves & Oscillations", level: "A/L", glyph: "λ", cover: av("#0f766e", "#ccfbf1"), status: "draft", lessons: 18, lessonsLabel: "11 of 18 ready", students: 0, batchIds: ["b27t"], access: "Batch members", price: "included" },
  { id: "past", workspaceId: "dpa", title: "Past papers 2015–2025", level: "Revision", glyph: "15–25", cover: av("#1d4ed8", "#dbeafe"), status: "published", lessons: 11, lessonsLabel: "11 papers · 550 MCQs", students: 96, batchIds: ["b26r"], access: "Batch members", price: "included" },
  { id: "units", workspaceId: "dpa", title: "Measurements & Units", level: "A/L", glyph: "SI", cover: av("#a15c07", "#fef3c7"), status: "published", lessons: 9, lessonsLabel: "9 lessons", students: 58, batchIds: ["b28t"], access: "Free preview", price: "free" },
  { id: "ol", workspaceId: "dpa", title: "O/L Science — Physics units", level: "O/L", glyph: "g", cover: av("#be123c", "#ffe4e6"), status: "published", lessons: 24, lessonsLabel: "24 lessons", students: 74, batchIds: ["bol11"], access: "Batch members", price: "included" },
  { id: "papers", workspaceId: "dpa", title: "Weekly papers 1–30", level: "Paper class", glyph: "P14", cover: av("#3f3f46", "#f4f4f5"), status: "published", lessons: 30, lessonsLabel: "14 of 30 papers", students: 30, batchIds: ["bpc26"], access: "Batch members", price: "included" },
  { id: "oly", workspaceId: "dpa", title: "Olympiad problem sets", level: "Team", glyph: "∮", cover: av("#2d1b5e", "#e9d5ff"), status: "private", lessons: 8, lessonsLabel: "8 sets", students: 12, batchIds: ["boly"], access: "Invite only", price: "free" },
  { id: "prac", workspaceId: "dpa", title: "Practicals Crash Course", level: "A/L", glyph: "lab", cover: av("#6d28d9", "#f1ebfe"), status: "published", lessons: 12, lessonsLabel: "12 lessons · 4h", students: 41, batchIds: [], access: "Sold separately", price: 2000 },
];

/* ---------------- Student: Sanduni ---------------- */
export const STUDENT_ME = {
  id: "DPA-27-0142", name: "Sanduni Silva", stream: "2027 A/L · Physical Science", school: "Visakha Vidyalaya",
  workspaces: [{ id: "dpa", status: "member" }, { id: "ncl", status: "member" }, { id: "rvm", status: "member" }, { id: "sbh", status: "pending", since: "Tuesday" }],
  streakDays: 12, bestStreak: 19, weekMinutes: 400, weekGoalMinutes: 480,
  continue: { courseId: "elec", lessonId: "u2l2", watched: "14:20", length: "38:05" },
  myCourses: [
    { title: "Current Electricity", workspace: "Dilshan Physics", glyph: "Ω", next: "Kirchhoff’s laws, part 2", progress: 64, cover: "linear-gradient(135deg, #6d28d9, #a78bfa)" },
    { title: "Mechanics · Unit 1–3", workspace: "Dilshan Physics", glyph: "F", next: "Circular motion recap", progress: 82, cover: "linear-gradient(135deg, #4c1d95, #7c3aed)" },
    { title: "Organic Chemistry", workspace: "Nethmi Chem Lab", glyph: "C", next: "Reaction mechanisms", progress: 41, cover: "linear-gradient(135deg, #0f766e, #2dd4bf)" },
    { title: "Combined Maths · Vectors", workspace: "Ravi Maths", glyph: "v", next: "Dot product exercises", progress: 23, cover: "linear-gradient(135deg, #1d4ed8, #60a5fa)" },
    { title: "Measurements & Units", workspace: "Dilshan Physics", glyph: "m", next: "Certificate ready", progress: 100, cover: "linear-gradient(135deg, #3730a3, #818cf8)" },
  ],
  due: [
    { kind: "Quiz", title: "Resistance & resistivity · 20 MCQ", course: "Current Electricity", due: "Tonight 11:59", urgency: "red" as Tone, to: "/s/quiz/resistance" },
    { kind: "Upload", title: "Unit 2 structured questions", course: "Current Electricity", due: "Fri, 11 Dec", urgency: "amber" as Tone },
    { kind: "Paper", title: "Paper 15 · full past paper", course: "2027 Paper class", due: "Sun, 13 Dec", urgency: "neutral" as Tone },
  ],
  today: [
    { time: "4:00 PM", title: "2027 Theory · live", by: "Dilshan Fernando · Zoom", live: true },
    { time: "7:30 PM", title: "Chemistry · Organic recap", by: "Nethmi Chem Lab · recording", live: false },
  ],
  latestResult: { paper: "Paper 14 · MCQ", score: 44, of: 50, rank: 9, classSize: 118, classAvg: 36.2, wrong: 6 },
};

/* ---------------- Assessments ---------------- */
export const PAPER_14 = {
  title: "Paper 14 · MCQ + structured", batchId: "b27t", submitted: 118, of: 142, mcqAvg: 36.2, mcqOutOf: 50, passRate: 78, toMark: 38,
  distribution: [{ range: "0–10", n: 2 }, { range: "11–20", n: 6 }, { range: "21–30", n: 19 }, { range: "31–40", n: 54 }, { range: "41–45", n: 26 }, { range: "46–50", n: 11 }],
  hardest: [
    { q: 23, topic: "Kirchhoff’s loop rule", correct: 21, wrong: "B", wrongPct: 71 },
    { q: 41, topic: "Potentiometer balance length", correct: 34, wrong: "C", wrongPct: 48 },
    { q: 17, topic: "Drift velocity", correct: 42, wrong: "A", wrongPct: 39 },
    { q: 8, topic: "Internal resistance", correct: 55, wrong: "D", wrongPct: 27 },
  ],
  structured: { question: "Question 2 · Kirchhoff network", marks: 15,
    rubric: [
      { label: "Correct loop equations", max: 6, steps: [0, 2, 4, 6] },
      { label: "Solving simultaneous equations", max: 5, steps: [0, 2, 4, 5] },
      { label: "Final answer with units", max: 2, steps: [0, 1, 2] },
      { label: "Clear working", max: 2, steps: [0, 1, 2] },
    ] },
};

/* ---------------- Quiz (student) ---------------- */
export const QUIZ_RESISTANCE = {
  id: "resistance", title: "Resistance & resistivity quiz", course: "Current Electricity · Unit 1", minutes: 20, questionsTotal: 20, attemptsAllowed: 2, instantFeedback: true,
  questions: [
    { text: "The SI unit of resistivity is", options: ["Ω", "Ω m", "Ω m⁻¹", "S m"], answer: 1, why: "ρ = RA / L, so the unit is Ω × m² / m = Ω m." },
    { text: "For an ohmic conductor at constant temperature, a graph of V against I is", options: ["a straight line through the origin", "a curve bending upward", "a horizontal line", "a straight line with a positive intercept"], answer: 0, why: "Ohm’s law says V ∝ I at constant temperature, so the graph is a straight line through the origin with gradient R." },
    { text: "When the temperature of a metal wire rises, its resistance", options: ["falls", "stays the same", "rises", "becomes zero"], answer: 2, why: "Lattice ions vibrate more, so electrons collide more often and resistance rises." },
    { text: "A uniform wire of resistance R is stretched to twice its length, keeping its volume constant. Its new resistance is", options: ["R / 2", "2R", "4R", "R / 4"], answer: 2, figure: "stretched-wire", why: "Doubling L at constant volume halves A. R = ρL / A, so R becomes ρ(2L)/(A/2) = 4R." },
    { text: "Two resistors of 6 Ω and 3 Ω are connected in parallel. The combined resistance is", options: ["9 Ω", "4.5 Ω", "2 Ω", "18 Ω"], answer: 2, why: "1/R = 1/6 + 1/3 = 1/2, so R = 2 Ω." },
    { text: "Three 4 Ω resistors are connected in series across a 6 V supply. The current through each resistor is", options: ["0.5 A", "1.5 A", "2 A", "4.5 A"], answer: 0, why: "In series R = 4 + 4 + 4 = 12 Ω, and the same current flows through each: I = V / R = 6 / 12 = 0.5 A." },
    { text: "Wire Y is made of the same metal as wire X, with twice the length and twice the diameter. The ratio R_Y : R_X is", options: ["1 : 1", "1 : 2", "2 : 1", "1 : 4"], answer: 1, why: "Twice the diameter gives four times the area. R = ρL / A, so R_Y = ρ(2L) / (4A) = R_X / 2." },
    { text: "A cell of EMF 3.0 V and internal resistance 0.5 Ω is connected to a 2.5 Ω resistor. The terminal voltage is", options: ["3.0 V", "2.5 V", "0.5 V", "1.5 V"], answer: 1, why: "I = E / (R + r) = 3.0 / 3.0 = 1 A. Terminal voltage V = IR = 1 × 2.5 = 2.5 V (the other 0.5 V is lost inside the cell)." },
    { text: "The resistivity of a material depends on", options: ["its length", "its cross-sectional area", "its temperature", "the current through it"], answer: 2, why: "Resistivity is a property of the material at a given temperature. Length and area change the resistance, not the resistivity." },
    { text: "A 12 V, 24 W lamp is working normally. Its resistance is", options: ["0.5 Ω", "2 Ω", "6 Ω", "288 Ω"], answer: 2, why: "P = V² / R, so R = V² / P = 144 / 24 = 6 Ω." },
    { text: "As the temperature of an intrinsic semiconductor such as silicon rises, its resistance", options: ["rises", "falls", "stays the same", "rises, then falls"], answer: 1, why: "More electrons gain enough energy to become free charge carriers, so the number of carriers rises sharply and resistance falls." },
    { text: "A copper wire is 2 m long with a cross-sectional area of 1 × 10⁻⁶ m². Copper’s resistivity is 1.7 × 10⁻⁸ Ω m. The resistance of the wire is", options: ["0.017 Ω", "0.034 Ω", "0.34 Ω", "3.4 Ω"], answer: 1, why: "R = ρL / A = (1.7 × 10⁻⁸ × 2) / (1 × 10⁻⁶) = 3.4 × 10⁻² Ω = 0.034 Ω." },
    { text: "The I–V graph of a filament lamp bends towards the V axis at higher voltages because", options: ["the filament gets hotter and its resistance rises", "the filament gets shorter", "fewer electrons are available", "the lamp obeys Ohm’s law"], answer: 0, why: "A larger current heats the filament. Its resistance rises with temperature, so equal steps of V give smaller and smaller increases in I." },
    { text: "Two resistors connected in series have a combined resistance of 9 Ω. Connected in parallel, their combined resistance is 2 Ω. The two resistors are", options: ["4 Ω and 5 Ω", "3 Ω and 6 Ω", "1 Ω and 8 Ω", "2 Ω and 7 Ω"], answer: 1, why: "R₁ + R₂ = 9 and R₁R₂ / (R₁ + R₂) = 2, so R₁R₂ = 18. The pair that adds to 9 and multiplies to 18 is 3 Ω and 6 Ω." },
    { text: "A wire carries a current of 0.2 A when the potential difference across it is 3 V. The charge passing a point in 1 minute and its resistance are", options: ["12 C and 15 Ω", "0.2 C and 15 Ω", "12 C and 0.6 Ω", "3.3 C and 15 Ω"], answer: 0, why: "Q = It = 0.2 × 60 = 12 C, and R = V / I = 3 / 0.2 = 15 Ω." },
    { text: "The temperature coefficient of resistance of a metal is 4 × 10⁻³ K⁻¹. Its resistance is 10 Ω at 0 °C. At 50 °C its resistance is", options: ["10.2 Ω", "12 Ω", "14 Ω", "20 Ω"], answer: 1, why: "R = R₀(1 + αθ) = 10(1 + 4 × 10⁻³ × 50) = 10 × 1.2 = 12 Ω." },
    { text: "A 6 Ω resistor and a 12 Ω resistor are in parallel across a 12 V supply. The current from the supply is", options: ["0.67 A", "1 A", "2 A", "3 A"], answer: 3, why: "Each branch has the full 12 V: 12 / 6 = 2 A and 12 / 12 = 1 A. The supply gives 2 + 1 = 3 A." },
    { text: "A wire of resistance 16 Ω is cut into four equal pieces, which are then joined in parallel. The combined resistance is", options: ["1 Ω", "4 Ω", "16 Ω", "64 Ω"], answer: 0, why: "Each piece is 16 / 4 = 4 Ω. Four 4 Ω resistors in parallel give 4 / 4 = 1 Ω." },
    { text: "Superconductors are useful in strong electromagnets because below their critical temperature they", options: ["have very high resistivity", "have zero resistance, so no energy is lost as heat", "stop all current", "become semiconductors"], answer: 1, why: "With zero resistance, a large current flows with no I²R heating, so very strong magnetic fields can be kept up cheaply." },
    { text: "In a metre bridge, the balance point is 40 cm from the end joined to an unknown resistor X. The other gap holds a 6 Ω resistor. X is", options: ["2.4 Ω", "4 Ω", "6 Ω", "9 Ω"], answer: 1, why: "At balance X / 6 = 40 / 60, so X = 6 × 40 / 60 = 4 Ω." },
  ],
  demoResult: { score: 17, of: 20, classAvg: 71, time: "14 min 32 s" },
};

/* ---------------- Dashboard ---------------- */
export const DASHBOARD = {
  newStudentsThisMonth: 18, attendance: 89, toGrade: 38,
  today: [
    { time: "4:00 pm", batch: "2027 A/L Theory", topic: "Kirchhoff’s laws, part 2", where: "Zoom", students: 142 },
    { time: "6:30 pm", batch: "2026 Revision", topic: "Past paper 2023 discussion", where: "Main hall + YouTube live", students: 96 },
    { time: "8:00 pm", batch: "Paper Class 2026", topic: "Paper 14 answers", where: "Zoom", students: 30 },
  ],
  lessonViews: { labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], views: [620, 540, 710, 880, 650, 1240, 980], completed: [410, 350, 480, 610, 420, 900, 690], avgQuiz: [68, 71, 66, 74, 70, 77, 72] },
  attention: [
    { text: "9 students inactive for 10+ days", to: "/t/students?tab=inactive", tone: "red" as Tone },
    { text: "75 unpaid for December · LKR 277,500", to: "/t/payments?tab=unpaid", tone: "amber" as Tone },
    { text: "Q23 on Paper 14: only 21% correct", to: "/t/assessments", tone: "violet" as Tone },
    { text: "14 unanswered questions in Q&A", to: "/t/courses/elec", tone: "blue" as Tone },
  ],
};

/** Latest submissions shown on the teacher dashboard (score null = waiting to be marked). */
export const RECENT_SUBMISSIONS: { id: string; studentId: string; assessment: string; batchId: string; submitted: string; score: number | null; of: number; auto: boolean }[] = [
  { id: "rs1", studentId: "DPA-27-0142", assessment: "Paper 14 · MCQ", batchId: "b27t", submitted: "9:42 am", score: 44, of: 50, auto: true },
  { id: "rs2", studentId: "DPA-27-0087", assessment: "Paper 14 · structured", batchId: "b27t", submitted: "9:15 am", score: null, of: 15, auto: false },
  { id: "rs3", studentId: "DPA-26-0311", assessment: "Paper 14 · MCQ", batchId: "b26r", submitted: "8:58 am", score: 39, of: 50, auto: true },
  { id: "rs4", studentId: "DPA-OL-0044", assessment: "Lab report · Ohm’s law", batchId: "bol11", submitted: "Yesterday", score: null, of: 20, auto: false },
];

export const formatLKR = (n: number) => "LKR " + n.toLocaleString("en-US");
