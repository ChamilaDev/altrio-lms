import { Loader2, RotateCcw } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { fakeDelay } from "@/lib/utils"
import { resetDemoData } from "@/store"

/** "Reset demo data" with a confirm step: puts every store back to the lms.ts seed. */
export function ResetDemoButton() {
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)

  async function reset() {
    setPending(true)
    await fakeDelay(400, 700)
    resetDemoData()
    setPending(false)
    setOpen(false)
    toast.success("Demo data reset")
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !pending && setOpen(o)}>
      <DialogTrigger asChild>
        <Button variant="secondary">
          <RotateCcw aria-hidden />
          Reset demo data
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reset demo data?</DialogTitle>
          <DialogDescription>
            Approvals, enrolments, progress, marks, payments and permission changes go back to the starting
            data. You stay signed in.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary" disabled={pending}>
              Cancel
            </Button>
          </DialogClose>
          <Button onClick={reset} disabled={pending}>
            {pending && <Loader2 className="animate-spin" aria-hidden />}
            {pending ? "Resetting…" : "Reset data"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
