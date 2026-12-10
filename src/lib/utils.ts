export { cn } from "cn"

/** The demo is frozen on Thursday, 10 December 2026 (Colombo time). */
export const DEMO_NOW = new Date("2026-12-10T09:45:00+05:30")

/** `LKR 1,184,500` */
export function formatLKR(n: number): string {
  return "LKR " + Math.round(n).toLocaleString("en-US")
}

/** `LKR 1.18M` / `LKR 277.5K` for tight KPI tiles. */
export function formatLKRCompact(n: number): string {
  if (Math.abs(n) >= 1_000_000) return `LKR ${trimZeros((n / 1_000_000).toFixed(2))}M`
  if (Math.abs(n) >= 1_000) return `LKR ${trimZeros((n / 1_000).toFixed(1))}K`
  return formatLKR(n)
}

function trimZeros(s: string) {
  return s.replace(/\.?0+$/, "")
}

/** "Sanduni Silva" → "SS", "Dilshan Physics Academy" → "DP" */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  const first = parts[0][0] ?? ""
  const second = parts.length > 1 ? parts[1][0] : (parts[0][1] ?? "")
  return (first + second).toUpperCase()
}

const WEEKDAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const WEEKDAYS_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]

function toDate(d: Date | string | number): Date {
  return d instanceof Date ? d : new Date(d)
}

/**
 * en-LK style dates, built by hand so every browser prints the same thing
 * (ICU data for en-LK differs between engines).
 * - "short" (default): "Thu, 10 Dec"
 * - "long": "Thursday, 10 December 2026"
 * - "day": "10 Dec"
 * - "month": "December 2026"
 */
export function formatDate(
  value: Date | string | number,
  style: "short" | "long" | "day" | "month" = "short"
): string {
  const d = toDate(value)
  const day = d.getDate()
  switch (style) {
    case "long":
      return `${WEEKDAYS_LONG[d.getDay()]}, ${day} ${MONTHS_LONG[d.getMonth()]} ${d.getFullYear()}`
    case "day":
      return `${day} ${MONTHS_SHORT[d.getMonth()]}`
    case "month":
      return `${MONTHS_LONG[d.getMonth()]} ${d.getFullYear()}`
    default:
      return `${WEEKDAYS_SHORT[d.getDay()]}, ${day} ${MONTHS_SHORT[d.getMonth()]}`
  }
}

/** "4:00 pm" */
export function formatTime(value: Date | string | number): string {
  const d = toDate(value)
  const h = d.getHours()
  const m = d.getMinutes()
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`
}

/** "just now", "12 min ago", "3 hours ago", "Yesterday", "5 days ago", else a short date. Relative to DEMO_NOW. */
export function relativeTime(value: Date | string | number, now: Date = DEMO_NOW): string {
  const d = toDate(value)
  const diff = Math.round((now.getTime() - d.getTime()) / 1000)
  if (diff < 60) return "just now"
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`
  if (diff < 86_400) {
    const h = Math.floor(diff / 3600)
    return `${h} hour${h === 1 ? "" : "s"} ago`
  }
  const days = Math.floor(diff / 86_400)
  if (days === 1) return "Yesterday"
  if (days < 14) return `${days} days ago`
  return formatDate(d, "day")
}

/** Greeting for the frozen demo clock or a given date. */
export function greeting(d: Date = DEMO_NOW): string {
  const h = d.getHours()
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"
}

/** Fake network latency for "async-feeling" actions (300–800 ms). */
export function fakeDelay(min = 300, max = 800): Promise<void> {
  const ms = min + Math.random() * (max - min)
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/** "1 student" / "3 students" */
export function plural(n: number, word: string, pluralWord = `${word}s`): string {
  return `${n.toLocaleString("en-US")} ${n === 1 ? word : pluralWord}`
}
