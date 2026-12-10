import { PageHeader } from "@/components/shared/PageHeader"
import { ResetDemoButton } from "@/components/shared/ResetDemoButton"

export default function SSettings() {
  return (
    <>
      <PageHeader title="Settings" description="Profile and notification settings." />
      <section className="rounded-xl border border-line bg-surface shadow-xs" aria-labelledby="demo-title">
        <div className="border-b border-line px-5 py-4">
          <h3 id="demo-title" className="text-h3">
            Demo controls
          </h3>
          <p className="text-[13px] text-ink-3">Put progress, notes, quiz attempts and enrolments back to the start.</p>
        </div>
        <div className="px-5 py-5">
          <ResetDemoButton />
        </div>
      </section>
    </>
  )
}
