# Altrio LMS: prompts for Claude Code

## Before you start
1. Unzip this pack into `E:\work\PORTFOLIO-PROJECTS\`. You get a folder called `altrio-lms` (rename it if you like).
2. Make sure `CLAUDE.md` sits directly inside that folder, not one folder deeper.
3. Open a terminal there and run `claude`. Claude Code reads `CLAUDE.md` automatically.
4. Paste the prompts **one at a time**, in order. After each one, check it in the browser (`npm run dev`, usually http://localhost:5173) before the next.
5. Don't rename `design-system`, `data` or `reference`; the prompts look for them by name.

Tip: use plan mode (Shift+Tab twice) for prompt 1, approve the plan, then let it run. Run `/clear` between prompts if the session gets long.

---

## Prompt 1: Project setup
```
Read CLAUDE.md, DESIGN.md and PAGES.md first.

Set up the project in this folder (keep the existing docs and folders):
- React + Vite + TypeScript (react-ts template, in the current folder), following the official shadcn/ui Vite guide with Tailwind CSS v4 and the "@/" alias.
- Install react-router-dom, zustand, motion, lucide-react, sonner, react-hook-form, zod, @hookform/resolvers, tw-animate-css, recharts.
- Replace src/index.css with design-system/globals.css.
- Copy data/lms.ts to src/data/lms.ts, design-system/motion.ts to src/lib/motion.ts, design-system/permissions.ts to src/lib/permissions.ts.
- Add shadcn components: button, input, label, textarea, select, checkbox, switch, tabs, dialog, sheet, dropdown-menu, popover, tooltip, progress, separator, sonner, avatar, badge, table.
- Restyle them to DESIGN.md: buttons 40px radius 10 (sm 32/8, lg 48/12), primary violet, secondary white with line-2 border, ghost, and a "soft" variant (brand-soft / brand-ink); inputs 40px with a violet focus ring; switch 36×20 violet; checkbox 18px radius 5; tabs as chips and as a segmented control.
- App.tsx: <MotionConfig reducedMotion="user">, <Toaster position="bottom-center" />, RouterProvider. routes.tsx with every route from PAGES.md (/login, /t/*, /s/*) pointing to placeholder pages that show their title.

Run npm run build and npm run lint, fix every error, and show me the folder tree.
```

## Prompt 2: Stores, permissions and app shell
```
Build the foundation:
1. Stores in src/store (zustand + persist, seeded from src/data/lms.ts): session, workspace (students, join requests, batches, staff, permission overrides, class code, approval switch), courses, learning, grading, payments — per CLAUDE.md. Add a "Reset demo data" action.
2. lib/utils.ts: cn, formatLKR, initials, formatDate (en-LK, "Thu, 10 Dec").
3. Shared components: PageHeader, StatCard, StatusTag (tone → token colours from DESIGN.md), Avatar (initials + colour pair), ProgressBar (grows from left), EmptyState, CodeBox (copy to clipboard + toast).
4. AppShell with TeacherSidebar and StudentSidebar exactly like the reference files (open reference/TDashboard.dc.html and reference/SHome.dc.html): logo ("Altrio" + small LMS tag), workspace switcher, nav with counts and active state, "Manage" group, storage card / streak card, user row with sign out. Topbar with title, search (⌘K hint), bell with dot, and the role's primary action (Create menu for teacher, Join with code for student). Teacher nav items are hidden when can(role, key) is false (NAV_PERMISSION).
5. Route guards: signed out → /login?next=…; a student on /t/* goes to /s and vice versa. Under 1024px the sidebar becomes a Sheet opened from a menu button.
Build and lint.
```

## Prompt 3: Sign in
```
Open reference/Main.dc.html and build /login per PAGES.md:
- react-hook-form + zod, show/hide password, remember me, Google button (toast "Demo only").
- The two demo cards (Teacher: Dilshan Fernando, Student: Sanduni Silva) from DEMO_ACCOUNTS: picking one fills the fields, marks the card selected and changes the button to "Sign in as Dilshan" / "Sign in as Sanduni".
- Wrong credentials show an inline error. Success signs in through the session store and goes to ?next= or the role's home.
- Right deep-purple panel with headline and three floating preview cards (motion float, offset timing). Hide the panel under 1024px.
Build and lint.
```

## Prompt 4: Teacher dashboard and students
```
Open reference/TDashboard.dc.html and reference/TStudents.dc.html.
1. /t per PAGES.md: KPI row, Today's classes, Join requests (Approve / Decline / Approve all, writing to the workspace store so the Students page counts update), lesson views chart with the Views / Completed / Avg quiz % toggle (bars animate on change), Needs attention links, Recent submissions table.
2. /t/students: class code box with copy + approval switch, tabs with live counts, batch filter, search, table with row selection and the bulk bar (Assign to batch, Enroll in course, Send SMS → dialogs/toasts that really update the store), row menu (view, move batch, deactivate), Add student dialog (zod) that adds the student. Tables become stacked cards under 768px.
Build and lint.
```

## Prompt 5: Batches and courses
```
Open reference/TBatches.dc.html, reference/TCourses.dc.html and reference/TBuilder.dc.html.
1. /t/batches: type chips, batch cards, detail panel (schedule, courses, staff, join mode segmented saved to the store, class code), New batch dialog with the six templates prefilling the form.
2. /t/courses: library stats, status chips, course cards with generated covers (cover colour + glyph from data), click → builder.
3. /t/courses/:id: curriculum tree with type icons and an add-lesson menu (new draft lesson appears and is selected), the lesson editor that switches by type (YouTube URL with live preview, upload dropzone with fake progress, MCQ editor with add option / mark correct, PDF), release settings (Now / Scheduled date picker / After previous), comments and lock-next switches, right panel (access by batch, price, completion rule). Save changes → toast. Reordering lessons with drag and drop is optional; up/down buttons are fine.
Build and lint.
```

## Prompt 6: Staff, assessments and payments
```
Open reference/TStaff.dc.html, reference/TGrades.dc.html and reference/TPayments.dc.html.
1. /t/staff: team table, permission matrix from lib/permissions.ts (Owner column locked, switches write overrides to a draft, "n unsaved changes", Save / Discard), Invite staff dialog (email, role chips with ROLE_HELP, batch scope chips, 2FA switch) that adds an "Invited" row. Add the "View as role" select to /t/settings and make sure nav and actions respect it.
2. /t/assessments: paper chips, KPIs, score histogram (bars grow), hardest questions table, marking queue (student list, answer-sheet viewer, rubric point buttons from PAPER_14.structured, feedback, total, Save & next, "to mark" count goes down), release results switch.
3. /t/payments: month segmented, deep summary card computed from the payments store (marking paid updates collected, % and outstanding live — check the maths matches FEES_DEC_2026), by-batch table, fee table with tabs/selection, Mark paid (single + bulk), SMS reminder to unpaid, Receipt dialog.
Build and lint.
```

## Prompt 7: Student home and join
```
Open reference/SHome.dc.html and reference/SJoin.dc.html.
1. /s: continue hero, streak and weekly time tiles, My courses with In progress / Completed, Due soon table, Today's classes, latest result ring (animated SVG), announcements.
2. /s/join: code input (uppercase, validates against WORKSPACES codes, shows a preview card or an error), my workspaces list, the selected teacher's catalog with All / Batches / Courses / Teams chips, and the three states: Enroll (open course → enrolled now), Request to join (→ "Awaiting approval" and a new join request in the teacher's store, so signing in as the teacher shows it), Open. Help strip.
Build and lint.
```

## Prompt 8: Course player and quiz
```
Open reference/SCourse.dc.html and reference/SQuiz.dc.html.
1. /s/courses/:id using the Current Electricity units: stage by lesson type — video stage with the watermark (student name + ID), chapter markers on the scrubber, play/pause (simulate time with an interval), speed and quality menus; YouTube (real iframe embed when youtubeUrl is a valid URL, otherwise the placeholder frame); PDF viewer frame. Title row with Previous / Next / Mark complete (updates the learning store and the progress bar). Tabs: Q&A (ask with timestamp, answers by staff highlighted, upvote), My notes (add note at current time, persisted), Resources, Exercise (instant feedback). Sidebar with done / current / locked lessons and release dates; locked lessons can't be opened. Under 1024px the sidebar becomes a "Course content" tab.
2. /s/quiz/:id from QUIZ_RESISTANCE (write the 15 missing questions in the same style): countdown timer, flag for review, figure for the stretched-wire question (simple SVG), Check answer with explanation (instant feedback), question grid with answered / current / flagged states, Submit → result view with score ring, then Review answers. Save the attempt to the learning store and bump the streak.
Build and lint.
```

## Prompt 9: Remaining pages and QA
```
1. Build the simple pages listed in PAGES.md (/t/live, /t/announcements, /t/settings, /s/assignments, /s/live, /s/fees, /s/certificates, /s/settings) from existing components, on brand, each with its main action and an EmptyState where it fits. Add a NotFound page.
2. Full pass against PAGES.md, DESIGN.md and the reference files:
- Every route at 1440, 1024, 768 and 390: no overflow, tables become cards on mobile.
- Keyboard through every page; focus rings visible; dialogs and sheets trap focus; switches use role="switch".
- OS "reduce motion" on: nothing moves, everything visible.
- Numbers add up: fee totals vs batch rows, student tab counts, progress vs completed lessons, quiz score.
- Document title per route. No hard-coded hex outside data and globals.css. No any.
- npm run build and npm run lint with zero warnings. Give me a short list of what you changed.
```

## Optional prompt 10: Deploy to Vercel
```
Prepare for Vercel: add a vercel.json rewrite so client-side routes work on refresh, confirm the build output, and give me the exact steps to deploy from GitHub.
```

---

## Notes
- Demo logins: `teacher@altriolms.com` / `demo1234` and `student@altriolms.com` / `demo1234`.
- Everything is demo data in `src/data/lms.ts`; "Reset demo data" in Settings restores it.
- Auth, video hosting, SMS and payments are simulated. A real backend (for example Supabase for auth + Postgres + storage, with row-level security per workspace) is a separate step; the stores are shaped so they can be swapped for API calls later.
