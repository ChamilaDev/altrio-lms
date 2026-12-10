# Altrio LMS — project rules for Claude Code

Altrio LMS is a learning platform for tuition teachers and their students (Sri Lankan A/L, O/L and paper classes, plus any other batch or team).
- A **teacher** owns a **workspace** (example: "Dilshan Physics Academy"). In it they add students, create **batches / teams** (2027 A/L Theory, O/L Grade 11, Paper Class, Olympiad Team…), build **courses**, invite **staff** with role-based **permissions**, mark **assessments** and track **monthly fees**.
- A **student** can belong to several teachers' workspaces. They join with a **class code**, enroll in open courses or request to join batches (or are assigned by the teacher), then learn in the **course player** (videos, YouTube links, PDFs, exercises, quizzes, assignments, live classes) and take **quizzes**.

It is **front-end only** for now: no backend, no real auth, no real video, payments or SMS. All seed data lives in `src/data/lms.ts`. App state (session, approvals, enrollments, progress, marks, payments, permission changes) lives in zustand stores persisted to localStorage, so the demo feels real. Every action that "sends" something (SMS, invite, receipt) shows a toast.

## Read these first
- `DESIGN.md` — tokens, components, layout and motion. Follow it exactly.
- `PAGES.md` — every route, its sections in order, and its behaviour.
- `design-system/globals.css` → `src/index.css` (Tailwind v4 + shadcn theme).
- `design-system/motion.ts` → `src/lib/motion.ts`
- `design-system/permissions.ts` → `src/lib/permissions.ts` (roles, permission keys, default matrix, `can()` helper).
- `data/lms.ts` → `src/data/lms.ts` — workspaces, people, batches, courses, curriculum, staff, payments, assessments, quiz. **If a number in a reference file disagrees with `lms.ts`, `lms.ts` wins.**
- `reference/*.dc.html` — the approved designs. Open the matching file in a browser before building a screen (it loads `reference/altrio.css`) and match its layout, spacing and copy. State and sample data for each screen are in the script at the bottom of the file. Rebuild in React + Tailwind; never paste the HTML.

## Stack
- **React 19 + Vite + TypeScript (strict)**
- **Tailwind CSS v4** (`@tailwindcss/vite`) + **shadcn/ui** (Vite setup): Button, Input, Label, Textarea, Select, Checkbox, Switch, Tabs, Dialog, Sheet, DropdownMenu, Popover, Tooltip, Progress, Separator, Sonner, Avatar, Badge, Table
- **React Router v7** (`createBrowserRouter`)
- **zustand** + `persist` for stores
- **motion** (`motion/react`) for entrances, staggers, layout and toggles
- **lucide-react** icons, stroke 1.8
- **react-hook-form + zod** for every form
- **recharts** only for the dashboard lesson-views chart (or plain SVG/divs if simpler; match the reference bars)

## Folder structure
```
src/
  main.tsx, App.tsx, routes.tsx
  index.css
  data/lms.ts
  lib/motion.ts, lib/permissions.ts, lib/utils.ts (cn, formatLKR, initials, relative time)
  store/session.ts        signed-in user + role (teacher | student), sign out
  store/workspace.ts      students, join requests, batches, enrollments, staff, permission overrides
  store/courses.ts        courses, curriculum edits, lesson release settings
  store/learning.ts       student progress, notes, quiz attempts, streak
  store/grading.ts        marks per submission, released flags
  store/payments.ts       paid status per student per month, receipts
  components/layout/      AppShell, TeacherSidebar, StudentSidebar, Topbar, WorkspaceSwitcher, MobileNav (Sheet)
  components/ui/          shadcn components (restyled)
  components/shared/      StatCard, PageHeader, EmptyState, Avatar (initials + colour), StatusTag, ProgressBar, CodeBox, Toast helpers
  components/teacher/     JoinRequests, LessonViewsChart, NeedsAttention, StudentTable, AddStudentDialog, BatchCard, BatchDetail, NewBatchDialog, CourseCard, CourseCover, CurriculumTree, LessonEditor, PermissionMatrix, InviteStaffDialog, MarkingQueue, RubricScorer, ScoreHistogram, FeeTable, ReceiptDialog
  components/student/     ContinueHero, StreakCard, MyCourseCard, DueTable, TodayClasses, ResultRing, JoinCodeInput, CatalogItemCard, VideoStage, LessonTabs, CourseContentSidebar, QuizQuestion, QuestionGrid, QuizResult
  pages/                  SignIn, teacher/*, student/*, NotFound
```

## Rules
- Two route trees: `/t/*` (teacher, uses TeacherSidebar) and `/s/*` (student, uses StudentSidebar). Guard them with the session store: signed out → `/login`; wrong role → that role's home.
- Staff permissions are real in the demo: `can(role, key)` from `lib/permissions.ts` (with overrides from the store) hides nav items and disables actions. Sign-in demo users are the Owner and a student; add a hidden "View as role" select in Settings so the matrix can be tested.
- Money is always LKR, formatted `LKR 1,184,500` (`formatLKR`). Dates are en-LK style ("Thu, 10 Dec"). Keep all demo dates in December 2026 – January 2027.
- No hard-coded hex values in components; use theme tokens. Course cover colours come from data.
- Every list has an empty state; every async-feeling action has a pending state (300–800 ms fake delay) and a toast.
- Accessibility: real `<button>`/`<a>`, labelled icon buttons, `role="switch"` toggles, tables with `<th scope>`, focus rings visible, dialogs trap focus, colour is never the only signal.
- Responsive: desktop 1440 first; sidebar collapses to a Sheet under 1024px; tables become stacked cards under 768px; check 390px.
- `npm run build` and `npm run lint` must pass with zero errors after every prompt.
