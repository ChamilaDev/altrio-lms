import { motion } from "motion/react"
import { useState } from "react"

import { Segmented } from "@/components/shared/Segmented"
import { SectionCard } from "@/components/shared/SectionCard"
import { DASHBOARD } from "@/data/lms"
import { ease } from "@/lib/motion"
import { cn } from "@/lib/utils"

type Metric = "views" | "completed" | "avgQuiz"
const METRICS = [
  { value: "views", label: "Views" },
  { value: "completed", label: "Completed" },
  { value: "avgQuiz", label: "Avg. quiz %" },
] as const satisfies readonly { value: Metric; label: string }[]

const PLOT = 170 // px for the tallest bar

/** Plain-div bar chart (matches the reference). Bars regrow when the metric changes. */
export function LessonViewsChart() {
  const [metric, setMetric] = useState<Metric>("views")
  const { labels } = DASHBOARD.lessonViews
  const values = DASHBOARD.lessonViews[metric]
  const max = Math.max(...values)
  const fmt = (v: number) => (metric === "avgQuiz" ? `${v}%` : v.toLocaleString("en-US"))
  const label = METRICS.find((m) => m.value === metric)!.label

  return (
    <SectionCard
      title="Lesson views"
      subtitle="Last 7 days · all batches"
      action={<Segmented label="Metric" options={METRICS} value={metric} onChange={setMetric} />}
      bodyClassName="px-5 pt-5 pb-4"
    >
      <div aria-hidden className="flex h-[210px] items-end gap-2 border-b border-line px-1 sm:gap-3.5">
        {values.map((v, i) => {
          const last = i === values.length - 1
          return (
            <div key={labels[i]} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
              <span className="text-[11px] font-semibold text-ink-2 tabular-nums sm:text-[12px]">{fmt(v)}</span>
              <motion.span
                key={`${metric}-${i}`}
                className={cn("block w-full max-w-11 rounded-t-lg rounded-b-[3px]", last ? "bg-brand" : "bg-brand-3")}
                style={{ height: Math.max(4, Math.round((v / max) * PLOT)), originY: 1 }}
                initial={{ scaleY: 0, opacity: 0 }}
                animate={{ scaleY: 1, opacity: 1 }}
                transition={{ duration: 0.6, ease, delay: i * 0.04 }}
              />
            </div>
          )
        })}
      </div>
      <div aria-hidden className="flex gap-2 px-1 pt-2 sm:gap-3.5">
        {labels.map((l) => (
          <span key={l} className="flex-1 text-center text-[12px] text-ink-3">
            {l}
          </span>
        ))}
      </div>

      {/* Same numbers for screen readers */}
      <table className="sr-only">
        <caption>
          {label}, last 7 days
        </caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">{label}</th>
          </tr>
        </thead>
        <tbody>
          {labels.map((l, i) => (
            <tr key={l}>
              <th scope="row">{l}</th>
              <td>{fmt(values[i])}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </SectionCard>
  )
}
