# Altrio LMS — pages

Reference file in brackets. Teacher routes use the teacher shell, student routes the student shell.

## /login  [Main.dc.html]
Two columns. Left: logo, "Welcome back" heading, email + password (show/hide), remember me, forgot link, Sign in, divider, Continue with Google (toast "Demo only"), sign-up line. **Two demo cards**: Teacher (Dilshan Fernando, Owner of Dilshan Physics Academy, `teacher@altriolms.com` / `demo1234`) and Student (Sanduni Silva, `student@altriolms.com` / `demo1234`). Clicking a card fills the form and changes the CTA to "Sign in as Dilshan / Sanduni". Submit validates (zod) and signs in to `/t` or `/s`. Right: deep-purple panel with headline and three floating preview cards (fees collected, Paper 14 result, live class) that loop gently.

## Teacher

### /t — Dashboard  [TDashboard.dc.html]
Greeting + date, actions. KPI row: students (+18 this month), active batches, attendance, December fees (LKR 1,184,500 of 1,462,000 · 81%), to grade (38). Today's classes (time, batch, room/online, Start). Join requests list with Approve / Decline and "Approve all" (updates the store and the Students page). Lesson views bar chart with a Views / Completed / Avg quiz % segmented toggle. Needs attention panel (inactive students, unpaid fees, hardest question, unanswered Q&A) — each links to its page. Recent submissions table.

### /t/students  [TStudents.dc.html]
Class code box (DPA-27TH) with Copy and an "Approve new students" switch. Tabs All / Active / Pending / Inactive with counts, batch filter, search. Table with checkboxes: student (avatar, name, ID, school), batches, progress, attendance (red under 75%), fee status, last active, row menu. Selecting rows shows a bulk bar: Assign to batch, Enroll in course, Send SMS. Add student dialog (name, phone, school, batch chips, send login by SMS switch) adds a row and toasts.

### /t/batches  [TBatches.dc.html]
Type chips (All, A/L, O/L, Revision, Paper class, Team). Batch cards (name, type tag, students, schedule, monthly fee, fill bar). Selecting a card opens the detail panel: schedule, linked courses, assigned staff, join mode segmented (Open / Approval / Invite only), class code. New batch dialog with six templates (A/L theory, Revision, O/L, Paper class, Team/club, Custom).

### /t/courses  [TCourses.dc.html]
Library stats (videos, YouTube links, PDFs, question bank). Status chips. Course cards with generated covers, status, lesson count, students, batches, access and price. Click → builder.

### /t/courses/:id  [TBuilder.dc.html]
Left: curriculum tree (units → lessons with type icons: video, YouTube, PDF, quiz, assignment, live, text, paper), drag handles (dnd optional), add-lesson menu. Centre: lesson editor that changes by type (YouTube URL preview, upload dropzone, MCQ editor, PDF). Release: Now / Scheduled date / After previous lesson. Switches: allow comments, lock next lesson until done. Right: access (which batches, sold separately price), progress overview, completion rule. Save toasts.

### /t/assessments  [TGrades.dc.html]
Paper chips. KPIs (submitted 118/142, MCQ average 36.2/50, pass rate, structured left to mark). MCQ score histogram. Hardest questions table (correct %, most-chosen wrong option). Marking queue: student list → answer sheet viewer → marking scheme with point buttons per criterion, feedback, total, "Save & next" (marks a tick in the list and decrements the count). "Release results when done" switch.

### /t/payments  [TPayments.dc.html]
Month segmented. Deep summary card: collected, progress bar, % paid, students unpaid, outstanding, free/scholarship. By-batch table. Fee table with tabs All / Paid / Unpaid, checkboxes, Mark paid (single + bulk), SMS reminder to all unpaid, Receipt dialog (receipt number, student, method, received by, PDF / Send by SMS). Marking paid updates totals live.

### /t/staff  [TStaff.dc.html]
Team table (name, role tag, batch scope, last active, status; Chathuri is "Invited"). Role permission matrix: 12 permissions × 6 roles (Owner locked), switches, unsaved-changes count, Save / Discard. Invite staff dialog: email, role chips with help text, batch scope chips, require 2FA switch.

### /t/live, /t/announcements, /t/settings
Not designed. Build simple, on-brand placeholder pages with an EmptyState and the main action (Schedule class, New announcement); Settings holds workspace name, class code, and the "View as role" select.

## Student

### /s — Home  [SHome.dc.html]
Deep "continue" hero (last lesson, minutes watched, Continue + Practice quiz) with streak and weekly-time tiles. My courses (In progress / Completed) cards with workspace tag, next lesson and progress. Due soon table (quiz / upload / paper with due tags). Right column: Today's classes with Join button, latest result ring (Paper 14 · 44/50 · 88%, class rank), announcements.

### /s/join  [SJoin.dc.html]
Class code input (uppercase, validates `DPA-27TH`; shows workspace preview card or an error) + QR button. My workspaces list (member / pending). Selected teacher's catalog: chips All / Batches / Courses / Teams; item cards with schedule/meta, description, price. States: Enroll (open course → enrolled immediately), Request to join (batch/team → "Awaiting approval", appears in the teacher's join requests), Open (already in). Help strip explaining approval and paid batches.

### /s/courses/:id  [SCourse.dc.html]
Header with course progress and certificate button. Stage changes by lesson type: video (watermark with student name/ID, chapter markers on the scrubber, play/pause, speed, quality), YouTube (embedded player frame), PDF viewer. Title row with Previous / Mark complete. Tabs: Q&A (ask with timestamp, teacher/assistant answers highlighted, upvotes), My notes (timestamped), Resources, Exercise (instant-feedback MCQ). Right sidebar: units with done / current / locked lessons ("Opens 17 Dec"). Progress updates when lessons are completed.

### /s/quiz/:id  [SQuiz.dc.html]
Header with countdown timer and Submit. Question card (number, flag for review, optional figure, options as radio cards, Check answer → correct/wrong highlight + explanation, Prev / Next). Question grid (answered, current, flagged) with legend and attempts note. Submit → result view (score ring, class average, tags, Review answers / Back to course).

### /s/assignments, /s/live, /s/fees, /s/certificates, /s/settings
Not designed; on-brand simple pages from the same components (fees: list of months with Paid tags and receipt links; certificates: card per completed course).
