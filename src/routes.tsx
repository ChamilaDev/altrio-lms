import { createBrowserRouter, Navigate } from "react-router-dom"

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

// Shells (TeacherSidebar / StudentSidebar) and session guards wrap /t and /s in a later step.
export const router = createBrowserRouter([
  { path: "/", element: <Navigate to="/login" replace /> },
  { path: "/login", element: <SignIn /> },
  {
    path: "/t",
    children: [
      { index: true, element: <TDashboard /> },
      { path: "students", element: <TStudents /> },
      { path: "batches", element: <TBatches /> },
      { path: "courses", element: <TCourses /> },
      { path: "courses/:id", element: <TCourseBuilder /> },
      { path: "assessments", element: <TAssessments /> },
      { path: "payments", element: <TPayments /> },
      { path: "staff", element: <TStaff /> },
      { path: "live", element: <TLive /> },
      { path: "announcements", element: <TAnnouncements /> },
      { path: "settings", element: <TSettings /> },
    ],
  },
  {
    path: "/s",
    children: [
      { index: true, element: <SHome /> },
      { path: "join", element: <SJoin /> },
      { path: "courses/:id", element: <SCoursePlayer /> },
      { path: "quiz/:id", element: <SQuiz /> },
      { path: "assignments", element: <SAssignments /> },
      { path: "live", element: <SLive /> },
      { path: "fees", element: <SFees /> },
      { path: "certificates", element: <SCertificates /> },
      { path: "settings", element: <SSettings /> },
    ],
  },
  { path: "*", element: <NotFound /> },
])
