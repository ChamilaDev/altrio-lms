import { LucideProvider } from "lucide-react"
import { MotionConfig } from "motion/react"
import { RouterProvider } from "react-router-dom"

import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { router } from "@/routes"

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      {/* lucide icons use stroke 1.8 everywhere (DESIGN.md) */}
      <LucideProvider strokeWidth={1.8}>
        <TooltipProvider delayDuration={300}>
          <RouterProvider router={router} />
        </TooltipProvider>
        <Toaster position="bottom-center" />
      </LucideProvider>
    </MotionConfig>
  )
}
