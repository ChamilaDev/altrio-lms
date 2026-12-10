import { useParams } from "react-router-dom"

import { PlaceholderPage } from "@/components/shared/PlaceholderPage"

export default function SCoursePlayer() {
  const { id } = useParams()
  return (
    <PlaceholderPage
      title="Course player"
      path={`/s/courses/${id}`}
      description="Lesson stage, tabs and course content sidebar."
    />
  )
}
