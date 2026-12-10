import { Loader2, QrCode } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useId } from "react"
import { toast } from "sonner"

import { Avatar } from "@/components/shared/Avatar"
import { StatusTag } from "@/components/shared/StatusTag"
import { Button } from "@/components/ui/button"
import { findWorkspace, type Workspace } from "@/components/student/student-meta"
import { cn } from "@/lib/utils"
import type { StudentWorkspace } from "@/store/workspace"

interface JoinCodeInputProps {
  value: string
  onChange: (value: string) => void
  /** The student's membership of the matched workspace, if any. */
  membership?: StudentWorkspace
  /** Whether the matched workspace asks the teacher to approve new students. */
  needsApproval: (ws: Workspace) => boolean
  busy: boolean
  onJoin: (ws: Workspace) => void
  onOpen: (ws: Workspace) => void
}

/** Big uppercase class-code field with a live preview of the matching workspace, or an error. */
export function JoinCodeInput({ value, onChange, membership, needsApproval, busy, onJoin, onOpen }: JoinCodeInputProps) {
  const id = useId()
  const match = findWorkspace(value)
  const invalid = !match && value.trim().length >= 6

  return (
    <div className="flex flex-col gap-3">
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (!match) return
          if (membership) onOpen(match)
          else onJoin(match)
        }}
      >
        <label htmlFor={id} className="sr-only">
          Class code
        </label>
        <input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 12))}
          placeholder="e.g. DPA-27TH"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={invalid}
          aria-describedby={`${id}-status`}
          className={cn(
            "h-13 min-w-0 flex-1 rounded-lg border bg-surface px-4 font-mono text-[20px] font-semibold tracking-[0.12em] text-ink uppercase outline-none placeholder:tracking-normal placeholder:text-ink-4 placeholder:normal-case focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/20",
            invalid ? "border-red" : "border-line-2"
          )}
        />
        <Button
          type="button"
          variant="secondary"
          size="icon"
          className="size-13"
          aria-label="Scan QR code"
          onClick={() => toast("Camera isn’t available in the demo", { description: "Type the code from the class notice instead." })}
        >
          <QrCode aria-hidden className="size-5" />
        </Button>
      </form>

      <div id={`${id}-status`} aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          {match ? (
            <motion.div
              key={match.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="flex flex-wrap items-center gap-3 rounded-lg border border-brand-line bg-brand-soft/60 p-3"
            >
              <Avatar name={match.name} initials={match.initials} color={match.color} shape="rounded" size={40} />
              <div className="min-w-0 flex-1">
                <b className="block truncate text-[14px] text-ink">{match.name}</b>
                <span className="block text-[12px] text-ink-3">
                  {match.subject} · {needsApproval(match) ? "teacher approves new students" : "join right away"}
                </span>
              </div>
              {membership ? (
                <>
                  <StatusTag tone={membership.status === "member" ? "green" : "amber"} dot>
                    {membership.status === "member" ? "You’re a member" : "Request pending"}
                  </StatusTag>
                  <Button size="sm" variant="secondary" onClick={() => onOpen(match)}>
                    Open catalog
                  </Button>
                </>
              ) : (
                <>
                  <StatusTag tone="green" dot>
                    Code valid
                  </StatusTag>
                  <Button size="sm" disabled={busy} onClick={() => onJoin(match)}>
                    {busy && <Loader2 aria-hidden className="animate-spin" />}
                    {needsApproval(match) ? "Ask to join" : "Join workspace"}
                  </Button>
                </>
              )}
            </motion.div>
          ) : invalid ? (
            <motion.p
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-[13px] font-medium text-red"
            >
              No workspace uses that code. Check the letters and try again.
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  )
}
