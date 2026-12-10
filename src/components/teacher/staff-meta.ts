import type { Batch, Tone } from "@/data/lms"
import type { Role } from "@/lib/permissions"
import type { StaffMember } from "@/store/workspace"

export const ROLE_TONE: Record<Role, Tone> = {
  owner: "violet",
  teacher: "blue",
  assistant: "teal",
  classAdmin: "amber",
  marker: "neutral",
  accountant: "green",
}

/** Staff roles an owner can invite (Owner is never invited). */
export const INVITABLE_ROLES = ["teacher", "assistant", "classAdmin", "marker", "accountant"] as const satisfies readonly Role[]

/** Batches a staff member can see, as short names, or a sentence for whole-workspace access. */
export function staffScope(member: Pick<StaffMember, "role" | "batchIds">, batches: Batch[]): { all: true; label: string } | { all: false; names: string[] } {
  if (member.batchIds === "all") {
    return { all: true, label: member.role === "accountant" ? "All batches · payments only" : "All batches" }
  }
  const ids = member.batchIds
  return { all: false, names: batches.filter((b) => ids.includes(b.id)).map((b) => b.short) }
}
