import { Link } from "react-router-dom"

import { StatusTag } from "@/components/shared/StatusTag"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { Tone } from "@/data/lms"

export interface DueItem {
  kind: string
  title: string
  course: string
  due: string
  urgency: Tone
  to?: string
}

const KIND_TONE: Record<string, Tone> = { Quiz: "violet", Upload: "blue", Paper: "teal" }
const ACTION: Record<string, string> = { Quiz: "Start", Upload: "Upload", Paper: "Open" }

function Action({ item }: { item: DueItem }) {
  const label = ACTION[item.kind] ?? "Open"
  return item.kind === "Quiz" ? (
    <Button asChild size="sm">
      <Link to={item.to ?? "/s/assignments"} aria-label={`${label} ${item.title}`}>
        {label}
      </Link>
    </Button>
  ) : (
    <Button asChild variant="secondary" size="sm">
      <Link to={item.to ?? "/s/assignments"} aria-label={`${label} ${item.title}`}>
        {label}
      </Link>
    </Button>
  )
}

/** Tasks due soon: table on desktop, stacked cards under 768px. Urgency has a coloured tag and its due text. */
export function DueTable({ items }: { items: DueItem[] }) {
  return (
    <>
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[46%]">Task</TableHead>
              <TableHead className="w-[22%]">Course</TableHead>
              <TableHead className="w-[18%]">Due</TableHead>
              <TableHead className="w-[14%]">
                <span className="sr-only">Action</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((d) => (
              <TableRow key={d.title}>
                <TableHead scope="row" className="h-auto py-3 font-normal text-ink">
                  <span className="flex items-center gap-2.5">
                    <StatusTag tone={KIND_TONE[d.kind] ?? "neutral"}>{d.kind}</StatusTag>
                    <span className="text-[13.5px] font-medium">{d.title}</span>
                  </span>
                </TableHead>
                <TableCell className="text-[13px] text-ink-2">{d.course}</TableCell>
                <TableCell>
                  <StatusTag tone={d.urgency}>{d.due}</StatusTag>
                </TableCell>
                <TableCell className="text-right">
                  <Action item={d} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <ul className="flex flex-col divide-y divide-line md:hidden" aria-label="Due soon">
        {items.map((d) => (
          <li key={d.title} className="flex items-center gap-3 px-4 py-3">
            <span className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className="text-[13.5px] font-semibold text-ink">{d.title}</span>
              <span className="flex flex-wrap items-center gap-1.5 text-[12px] text-ink-3">
                <StatusTag tone={KIND_TONE[d.kind] ?? "neutral"}>{d.kind}</StatusTag>
                <StatusTag tone={d.urgency}>{d.due}</StatusTag>
                {d.course}
              </span>
            </span>
            <Action item={d} />
          </li>
        ))}
      </ul>
    </>
  )
}
