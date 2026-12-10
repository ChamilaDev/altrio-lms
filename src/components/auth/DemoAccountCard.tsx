import { motion } from "motion/react"

import { Avatar } from "@/components/shared/Avatar"
import { StatusTag } from "@/components/shared/StatusTag"
import type { DemoAccount } from "@/store/session"
import { lift, rise } from "@/lib/motion"
import { cn } from "@/lib/utils"

interface DemoAccountCardProps {
  account: DemoAccount
  selected: boolean
  onPick: () => void
}

/** Demo account picker card from the sign-in reference (aria-pressed toggle). */
export function DemoAccountCard({ account, selected, onPick }: DemoAccountCardProps) {
  const teacher = account.role === "teacher"
  return (
    <motion.button
      type="button"
      variants={rise}
      {...lift}
      onClick={onPick}
      aria-pressed={selected}
      aria-label={`Use the ${account.role} demo account: ${account.name}, ${account.subtitle}`}
      className={cn(
        "flex flex-col gap-3 rounded-xl border bg-surface p-4 text-left transition-[border-color,box-shadow] hover:border-brand-line",
        selected ? "border-brand shadow-[0_0_0_3px_var(--brand-soft)]" : "border-line shadow-xs"
      )}
    >
      <span className="flex items-center justify-between">
        <Avatar name={account.name} initials={account.initials} color={account.color} size={40} />
        <StatusTag tone={teacher ? "violet" : "teal"}>{teacher ? "Teacher" : "Student"}</StatusTag>
      </span>
      <span className="flex flex-col gap-0.5">
        <b className="font-semibold text-ink">{account.name}</b>
        <span className="text-[12px] text-ink-3">{account.subtitle}</span>
      </span>
      <span className="flex flex-col gap-0.5 rounded-md bg-sunken px-2.5 py-2 font-mono text-[12px] break-all">
        <span className="text-ink">{account.email}</span>
        <span className="text-ink-3">{account.password}</span>
      </span>
    </motion.button>
  )
}
