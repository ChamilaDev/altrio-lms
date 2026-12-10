import { useParams } from "react-router-dom"

import { PlaceholderPage } from "@/components/shared/PlaceholderPage"

export default function TCourseBuilder() {
  const { id } = useParams()
  return (
    <PlaceholderPage
      title="Course builder"
      path={`/t/courses/${id}`}
      description="Curriculum tree, lesson editor, access settings."
    />
  )
}
