import { createBrowserRouter, Navigate } from "react-router-dom"

import { AppShell } from "@/components/layout/AppShell"
import { RequirePermission } from "@/components/layout/RequirePermission"
import { RedirectIfSignedIn, RequireRole } from "@/components/layout/RouteGuards"
import NotFound from "@/pages/NotFound"
import SignIn from "@/pages/SignIn"
import SAssignments from "@/pages/student/Assignments"
import SCertificates from "@/pages/student/Certificates"
import SCoursePlayer from "@/pages/student/CoursePlayer"
import SFees from "@/pages/student/Fees"
import SHome from "@/pages/student/Home"
import SJoin from "@/pages/student/Join"
import SLive from "@/pages/student/Live"
import SQuiz from "@/pages/student/Quiz"
import SSettings from "@/pages/student/Settings"
import TAnnouncements from "@/pages/teacher/Announcements"
import TAssessments from "@/pages/teacher/Assessments"
import TBatches from "@/pages/teacher/Batches"
import TCourseBuilder from "@/pages/teacher/CourseBuilder"
import TCourses from "@/pages/teacher/Courses"
import TDashboard from "@/pages/teacher/Dashboard"
import TLive from "@/pages/teacher/Live"
import TPayments from "@/pages/teacher/Payments"
import TSettings from "@/pages/teacher/Settings"
import TStaff from "@/pages/teacher/Staff"
import TStudents from "@/pages/teacher/Students"

/** `handle.title` is shown in the top bar and the browser tab. */
export interface RouteHandle {
  title: string
}
const t = (title: string): RouteHandle => ({ title })

export const router = createBrowserRouter([
  { path: "/", element: <Navigate to="/login" replace /> },
  {
    path: "/login",
    handle: t("Sign in"),
    element: (
      <RedirectIfSignedIn>
        <SignIn />
      </RedirectIfSignedIn>
    ),
  },
  {
    path: "/t",
    element: (
      <RequireRole role="teacher">
        <AppShell role="teacher" />
      </RequireRole>
    ),
    children: [
      { index: true, handle: t("Dashboard"), element: <TDashboard /> },
      { path: "students", handle: t("Students"), element: <RequirePermission perm="students.approve"><TStudents /></RequirePermission> },
      { path: "batches", handle: t("Batches & teams"), element: <TBatches /> },
      { path: "courses", handle: t("Courses"), element: <RequirePermission perm="content.upload"><TCourses /></RequirePermission> },
      { path: "courses/:id", handle: t("Course builder"), element: <RequirePermission perm="content.upload"><TCourseBuilder /></RequirePermission> },
      { path: "assessments", handle: t("Assessments"), element: <RequirePermission perm="grading.mark"><TAssessments /></RequirePermission> },
      { path: "payments", handle: t("Payments"), element: <RequirePermission perm="payments.view"><TPayments /></RequirePermission> },
      { path: "staff", handle: t("Staff & permissions"), element: <RequirePermission perm="workspace.manage"><TStaff /></RequirePermission> },
      { path: "live", handle: t("Live classes"), element: <RequirePermission perm="live.run"><TLive /></RequirePermission> },
      { path: "announcements", handle: t("Announcements"), element: <RequirePermission perm="comms.send"><TAnnouncements /></RequirePermission> },
      { path: "settings", handle: t("Settings"), element: <TSettings /> },
      { path: "*", handle: t("Not found"), element: <NotFound /> },
    ],
  },
  {
    path: "/s",
    element: (
      <RequireRole role="student">
        <AppShell role="student" />
      </RequireRole>
    ),
    children: [
      { index: true, handle: t("Home"), element: <SHome /> },
      { path: "join", handle: t("Join & enroll"), element: <SJoin /> },
      { path: "courses/:id", handle: t("Course"), element: <SCoursePlayer /> },
      { path: "quiz/:id", handle: t("Quiz"), element: <SQuiz /> },
      { path: "assignments", handle: t("Assignments"), element: <SAssignments /> },
      { path: "live", handle: t("Live classes"), element: <SLive /> },
      { path: "fees", handle: t("My fees"), element: <SFees /> },
      { path: "certificates", handle: t("Certificates"), element: <SCertificates /> },
      { path: "settings", handle: t("Settings"), element: <SSettings /> },
      { path: "*", handle: t("Not found"), element: <NotFound /> },
    ],
  },
  { path: "*", element: <NotFound /> },
])
