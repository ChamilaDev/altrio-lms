import { ArrowRight, Loader2, Lock } from "lucide-react"
import { motion } from "motion/react"
import { Link } from "react-router-dom"

import { StatusTag } from "@/components/shared/StatusTag"
import { Button } from "@/components/ui/button"
import type { CatalogItem } from "@/hooks/use-catalog"
import { lift, rise } from "@/lib/motion"

interface CatalogItemCardProps {
  item: CatalogItem
  /** The student's membership of this workspace is still pending: actions wait for it. */
  locked?: boolean
  busy?: boolean
  onAction: (item: CatalogItem) => void
}

const CTA: Partial<Record<CatalogItem["state"], string>> = {
  enroll: "Enroll",
  join: "Join now",
  request: "Request to join",
}

/** One batch, course or team in a teacher's catalog, with the student's state for it. */
export function CatalogItemCard({ item, locked = false, busy = false, onAction }: CatalogItemCardProps) {
  const cta = CTA[item.state]

  return (
    <motion.article
      variants={rise}
      {...lift}
      className="flex h-full flex-col gap-2.5 rounded-xl border border-line bg-surface p-4 shadow-xs"
    >
      <div className="flex items-center justify-between gap-2">
        <StatusTag tone={item.tone}>{item.kind}</StatusTag>
        <span className="truncate text-[12px] text-ink-3">{item.meta}</span>
      </div>
      <h3 className="font-display text-[17px] leading-snug font-semibold text-ink">{item.title}</h3>
      <p className="text-[13px] leading-relaxed text-ink-2">{item.desc}</p>

      <div className="mt-auto flex items-end justify-between gap-3 pt-2">
        <p className="flex flex-col">
          <b className="text-[14px] text-ink tabular-nums">{item.price}</b>
          {item.per && <span className="text-[12px] text-ink-3">{item.per}</span>}
        </p>

        {item.state === "in" && (
          <Button asChild variant="soft" size="sm">
            <Link to={item.to ?? "/s"} aria-label={`Open ${item.title}`}>
              Open
              <ArrowRight aria-hidden />
            </Link>
          </Button>
        )}
        {item.state === "pending" && (
          <StatusTag tone="amber" dot>
            Awaiting approval
          </StatusTag>
        )}
        {item.state === "invite" && (
          <StatusTag tone="neutral">
            <Lock aria-hidden className="size-3" />
            Invite only
          </StatusTag>
        )}
        {item.state === "elsewhere" && <StatusTag tone="neutral">{item.per.replace(/^in /, "With ")}</StatusTag>}
        {cta && (
          <Button
            size="sm"
            variant={item.state === "request" ? "secondary" : "default"}
            disabled={locked || busy}
            onClick={() => onAction(item)}
            aria-label={`${cta}: ${item.title}`}
          >
            {busy && <Loader2 aria-hidden className="animate-spin" />}
            {cta}
          </Button>
        )}
      </div>
    </motion.article>
  )
}
