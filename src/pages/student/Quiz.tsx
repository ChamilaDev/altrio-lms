import { useParams } from "react-router-dom"

import { PlaceholderPage } from "@/components/shared/PlaceholderPage"

export default function SQuiz() {
  const { id } = useParams()
  return (
    <PlaceholderPage
      title="Quiz"
      path={`/s/quiz/${id}`}
      description="Timed questions, question grid and result view."
    />
  )
}
