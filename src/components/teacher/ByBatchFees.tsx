import { ProgressBar } from "@/components/shared/ProgressBar"
import { SectionCard } from "@/components/shared/SectionCard"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { Batch } from "@/data/lms"
import type { FeeSummary } from "@/store/payments"

/** Paid / enrolled per batch for the selected month. */
export function ByBatchFees({ byBatch, batches }: { byBatch: FeeSummary["byBatch"]; batches: Batch[] }) {
  const rows = byBatch.map((b) => {
    const batch = batches.find((x) => x.id === b.batchId)
    return { ...b, name: batch?.short ?? b.batchId, fee: batch?.monthlyFee ?? 0, pct: b.of ? Math.round((b.paid / b.of) * 100) : 0 }
  })
  return (
    <SectionCard title="By batch" action={<span className="text-[12px] text-ink-3">Paid / enrolled</span>} bodyClassName="p-0">
      <div className="hidden sm:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[42%]">Batch</TableHead>
              <TableHead className="w-[20%]">Fee</TableHead>
              <TableHead className="w-[38%]">Paid</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.batchId}>
                <TableHead scope="row" className="h-auto font-semibold text-ink">
                  {r.name}
                </TableHead>
                <TableCell className="text-ink-2 tabular-nums">{r.fee.toLocaleString("en-US")}</TableCell>
                <TableCell>
                  <span className="flex items-center gap-2">
                    <ProgressBar value={r.pct} label={`${r.name}: ${r.paid} of ${r.of} paid`} className="flex-1" />
                    <span className="w-[58px] text-right text-[12px] text-ink-2 tabular-nums">
                      {r.paid}/{r.of}
                    </span>
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <ul className="flex flex-col divide-y divide-line sm:hidden" aria-label="Fees by batch">
        {rows.map((r) => (
          <li key={r.batchId} className="flex flex-col gap-1.5 px-4 py-3">
            <div className="flex justify-between gap-2 text-[13px]">
              <b className="text-ink">{r.name}</b>
              <span className="text-ink-3 tabular-nums">LKR {r.fee.toLocaleString("en-US")}</span>
            </div>
            <span className="flex items-center gap-2">
              <ProgressBar value={r.pct} label={`${r.name}: ${r.paid} of ${r.of} paid`} className="flex-1" />
              <span className="text-[12px] text-ink-2 tabular-nums">
                {r.paid}/{r.of}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </SectionCard>
  )
}
