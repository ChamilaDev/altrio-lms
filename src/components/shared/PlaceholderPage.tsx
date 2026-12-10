import { Construction } from "lucide-react"
import { Link } from "react-router-dom"

import { EmptyState } from "@/components/shared/EmptyState"
import { PageHeader } from "@/components/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface PlaceholderPageProps {
  title: string
  path: string
  description?: string
  /** Rendered outside the app shell (e.g. the top-level 404), so it brings its own page padding. */
  standalone?: boolean
}

/** Temporary page body used until each screen is built from its reference design. */
export function PlaceholderPage({ title, path, description, standalone = false }: PlaceholderPageProps) {
  const home = path.startsWith("/s") ? "/s" : path.startsWith("/t") ? "/t" : "/login"

  return (
    <div className={cn("flex flex-col gap-6", standalone && "mx-auto min-h-dvh w-full max-w-3xl px-6 py-12")}>
      <PageHeader eyebrow={path} title={title} description={description} />
      <EmptyState
        variant="card"
        icon={Construction}
        title="This screen is coming next"
        description="The route is wired up. The layout from the reference design will be built here."
        action={
          <Button asChild variant="secondary" size="sm">
            <Link to={home}>Back to home</Link>
          </Button>
        }
      />
    </div>
  )
}
