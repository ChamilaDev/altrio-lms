import { useCourses } from "@/store/courses"
import { useGrading } from "@/store/grading"
import { useLearning } from "@/store/learning"
import { usePayments } from "@/store/payments"
import { useSession } from "@/store/session"
import { useWorkspace } from "@/store/workspace"

export { useCourses, useGrading, useLearning, usePayments, useSession, useWorkspace }

/**
 * "Reset demo data": puts every store back to the seed in src/data/lms.ts.
 * The signed-in user stays signed in (only View as role and the student's workspace reset).
 */
export function resetDemoData() {
  useWorkspace.getState().reset()
  useCourses.getState().reset()
  useLearning.getState().reset()
  useGrading.getState().reset()
  usePayments.getState().reset()
  useSession.getState().reset()
}
