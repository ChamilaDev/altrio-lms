import { Layers, Plus } from "lucide-react"
import { motion } from "motion/react"
import { useId, useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"

import { ChipGroup } from "@/components/shared/ChipGroup"
import { EmptyState } from "@/components/shared/EmptyState"
import { PageHeader } from "@/components/shared/PageHeader"
import { BatchCard } from "@/components/teacher/BatchCard"
import { BatchDetail } from "@/components/teacher/BatchDetail"
import { NewBatchDialog } from "@/components/teacher/NewBatchDialog"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import type { BatchType } from "@/data/lms"
import { useCan } from "@/hooks/use-can"
import { useMediaQuery } from "@/hooks/use-media-query"
import { rise, stagger } from "@/lib/motion"
import { useWorkspace } from "@/store/workspace"

type TypeFilter = "all" | BatchType
const TYPES: BatchType[] = ["A/L", "O/L", "Revision", "Paper class", "Team"]

export default function TBatches() {
  const batches = useWorkspace((s) => s.batches)
  const allowed = useCan()
  const canCreate = allowed("students.manage")
  const wide = useMediaQuery("(min-width: 1280px)")
  const titleId = useId()

  const [params, setParams] = useSearchParams()
  const [filter, setFilter] = useState<TypeFilter>("all")
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [newOpen, setNewOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  // "New batch" from the Create menu arrives as ?new=1
  const newFromUrl = params.get("new") === "1" && canCreate
  const dialogOpen = newOpen || newFromUrl
  const onNewOpenChange = (open: boolean) => {
    setNewOpen(open)
    if (!open && params.has("new")) setParams((p) => (p.delete("new"), p), { replace: true })
  }

  const visible = useMemo(() => (filter === "all" ? batches : batches.filter((b) => b.type === filter)), [batches, filter])
  const chips = useMemo(
    () => [
      { value: "all" as TypeFilter, label: "All", count: batches.length },
      ...TYPES.map((t) => ({ value: t as TypeFilter, label: t, count: batches.filter((b) => b.type === t).length })),
    ],
    [batches]
  )

  // Keep a batch selected: the picked one if it's still visible, otherwise the first in the list.
  const selected = visible.find((b) => b.id === selectedId) ?? visible[0] ?? null
  const editing = batches.find((b) => b.id === editingId) ?? null

  function select(id: string) {
    setSelectedId(id)
    if (!wide) setSheetOpen(true)
  }

  return (
    <motion.div variants={stagger(0.06)} initial="hidden" animate="show" className="flex flex-col gap-5">
      <PageHeader
        title="Batches & teams"
        description="Group students by exam year, class type or any team you like. Each batch has its own schedule, courses, staff and fee."
        actions={
          <Button onClick={() => setNewOpen(true)} disabled={!canCreate}>
            <Plus aria-hidden />
            New batch
          </Button>
        }
      />

      <motion.div variants={rise}>
        <ChipGroup options={chips} value={filter} onChange={setFilter} label="Batch type" />
      </motion.div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        {visible.length ? (
          <motion.ul
            key={filter}
            variants={stagger()}
            initial="hidden"
            animate="show"
            aria-label="Batches"
            className="grid gap-4 sm:grid-cols-2"
          >
            {visible.map((b) => (
              <li key={b.id} className="flex">
                <BatchCard batch={b} selected={wide && selected?.id === b.id} onSelect={() => select(b.id)} />
              </li>
            ))}
          </motion.ul>
        ) : (
          <EmptyState
            icon={Layers}
            title={filter === "all" ? "No batches yet" : `No ${filter} batches`}
            description="Create a batch from a template and share its class code with students."
            action={
              canCreate && (
                <Button onClick={() => setNewOpen(true)}>
                  <Plus aria-hidden />
                  New batch
                </Button>
              )
            }
          />
        )}

        {wide && selected && (
          <motion.aside
            variants={rise}
            aria-labelledby={titleId}
            className="sticky top-[84px] overflow-hidden rounded-xl border border-line bg-surface shadow-xs"
          >
            <BatchDetail key={selected.id} batch={selected} titleId={titleId} onEdit={() => setEditingId(selected.id)} />
          </motion.aside>
        )}
      </div>

      {!wide && (
        <Sheet open={sheetOpen && !!selected} onOpenChange={setSheetOpen}>
          <SheetContent side="right" className="w-full gap-0 overflow-y-auto p-0 sm:max-w-[420px]">
            <SheetTitle className="sr-only">{selected?.name ?? "Batch"}</SheetTitle>
            <SheetDescription className="sr-only">Schedule, courses, staff and how students join</SheetDescription>
            {selected && <BatchDetail batch={selected} onEdit={() => setEditingId(selected.id)} />}
          </SheetContent>
        </Sheet>
      )}

      <NewBatchDialog
        open={dialogOpen}
        onOpenChange={onNewOpenChange}
        onSaved={(id) => {
          setFilter("all")
          setSelectedId(id)
        }}
      />
      <NewBatchDialog
        key={editingId ?? "none"}
        open={!!editing}
        batch={editing}
        onOpenChange={(o) => !o && setEditingId(null)}
      />
    </motion.div>
  )
}
