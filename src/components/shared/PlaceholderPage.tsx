import { motion } from "motion/react"
import { Construction } from "lucide-react"
import { Link } from "react-router-dom"

import { Button } from "@/components/ui/button"
import { rise } from "@/lib/motion"

interface PlaceholderPageProps {
  title: string
  path: string
  description?: string
}

/** Temporary page body used until each screen is built from its reference design. */
export function PlaceholderPage({ title, path, description }: PlaceholderPageProps) {
  const home = path.startsWith("/s") ? "/s" : path.startsWith("/t") ? "/t" : "/login"

  return (
    <main className="min-h-dvh bg-bg px-7 py-8 lg:px-12">
      <motion.div variants={rise} initial="hidden" animate="show" className="mx-auto max-w-3xl">
        <p className="group-label">{path}</p>
        <h1 className="mt-2 text-h1">{title}</h1>
        {description && <p className="mt-2 text-ink-3">{description}</p>}

        <div className="mt-6 flex flex-col items-center gap-3 rounded-xl border border-line bg-surface px-6 py-12 text-center shadow-xs">
          <span className="grid size-12 place-items-center rounded-[12px] bg-brand-soft text-brand-ink">
            <Construction className="size-6" strokeWidth={1.8} aria-hidden />
          </span>
          <h2 className="text-h3">This screen is coming next</h2>
          <p className="max-w-sm text-[13px] text-ink-3">
            The route is wired up. The layout from the reference design will be built here.
          </p>
          <Button asChild variant="secondary" size="sm" className="mt-2">
            <Link to={home}>Back to home</Link>
          </Button>
        </div>
      </motion.div>
    </main>
  )
}
