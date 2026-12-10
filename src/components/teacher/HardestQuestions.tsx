import { ProgressBar } from "@/components/shared/ProgressBar"
import { StatusTag } from "@/components/shared/StatusTag"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { PAPER_14 } from "@/data/lms"

type Row = (typeof PAPER_14.hardest)[number]

const barTone = (pct: number) => (pct < 30 ? "red" : pct < 50 ? "amber" : "brand")
const wrongTone = (pct: number) => (pct >= 60 ? "red" : pct >= 35 ? "amber" : "neutral")

/** Questions with the lowest correct rate and the wrong option most students picked. */
export function HardestQuestions({ rows }: { rows: Row[] }) {
  return (
    <>
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[12%]">Q</TableHead>
              <TableHead className="w-[38%]">Topic</TableHead>
              <TableHead className="w-[26%]">Correct</TableHead>
              <TableHead className="w-[24%]">Most chosen wrong</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.q}>
                <TableHead scope="row" className="h-auto font-semibold text-ink tabular-nums">
                  {r.q}
                </TableHead>
                <TableCell className="text-ink">{r.topic}</TableCell>
                <TableCell>
                  <span className="flex items-center gap-2">
                    <ProgressBar value={r.correct} tone={barTone(r.correct)} label={`Question ${r.q} answered correctly by ${r.correct}%`} className="flex-1" />
                    <b className="w-9 text-right text-[12px] tabular-nums">{r.correct}%</b>
                  </span>
                </TableCell>
                <TableCell>
                  <StatusTag tone={wrongTone(r.wrongPct)}>
                    {r.wrong} · {r.wrongPct}%
                  </StatusTag>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <ul className="flex flex-col divide-y divide-line md:hidden" aria-label="Hardest questions">
        {rows.map((r) => (
          <li key={r.q} className="flex flex-col gap-2 px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <b className="text-[13.5px] text-ink">
                Q{r.q} · {r.topic}
              </b>
              <StatusTag tone={wrongTone(r.wrongPct)}>
                Wrong: {r.wrong} · {r.wrongPct}%
              </StatusTag>
            </div>
            <span className="flex items-center gap-2 text-[12px] text-ink-3">
              <ProgressBar value={r.correct} tone={barTone(r.correct)} label={`Question ${r.q} answered correctly by ${r.correct}%`} className="flex-1" />
              {r.correct}% correct
            </span>
          </li>
        ))}
      </ul>
    </>
  )
}
