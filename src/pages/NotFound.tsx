import { useLocation } from "react-router-dom"

import { PlaceholderPage } from "@/components/shared/PlaceholderPage"

export default function NotFound() {
  const { pathname } = useLocation()
  const inShell = pathname.startsWith("/t/") || pathname.startsWith("/s/")
  return (
    <PlaceholderPage
      title="Page not found"
      path={pathname}
      description="That page doesn't exist or has moved."
      standalone={!inShell}
    />
  )
}
