import { zodResolver } from "@hookform/resolvers/zod"
import { CircleAlert, Eye, EyeOff, Loader2 } from "lucide-react"
import { motion } from "motion/react"
import { useState } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { useNavigate, useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import { z } from "zod"

import googleLogo from "@/assets/google.svg"
import { DemoAccountCard } from "@/components/auth/DemoAccountCard"
import { SignInPanel } from "@/components/auth/SignInPanel"
import { Logo } from "@/components/layout/SidebarParts"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { DEMO_ACCOUNTS } from "@/data/lms"
import { rise, stagger } from "@/lib/motion"
import { fakeDelay } from "@/lib/utils"
import { HOME, safeNext, useSession, type DemoAccount } from "@/store/session"

const PHONE = /^(?:\+94|0)7\d{8}$/ // Sri Lankan mobile: 07X XXX XXXX or +947X…

const schema = z.object({
  identifier: z
    .string()
    .trim()
    .min(1, "Enter your email or phone number")
    .refine((v) => (v.includes("@") ? z.email().safeParse(v).success : PHONE.test(v.replace(/[\s-]/g, ""))), {
      message: "Enter a valid email or a phone number like 077 123 4567",
    }),
  password: z.string().min(1, "Enter your password"),
  remember: z.boolean(),
})
type FormValues = z.infer<typeof schema>

const firstName = (a: DemoAccount) => a.name.split(" ")[0]

export default function SignIn() {
  const signIn = useSession((s) => s.signIn)
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { identifier: "", password: "", remember: true },
  })

  // The selected demo card follows the email field: edit it away and the card deselects.
  const identifier = useWatch({ control, name: "identifier" })
  const selected = DEMO_ACCOUNTS.find((a) => a.email === identifier.trim().toLowerCase())

  function pick(account: DemoAccount) {
    setValue("identifier", account.email, { shouldValidate: true })
    setValue("password", account.password, { shouldValidate: true })
    clearErrors("root")
  }

  async function onSubmit(values: FormValues) {
    await fakeDelay(450, 750)
    const user = signIn(values.identifier, values.password, values.remember)
    if (!user) {
      setError("root.credentials", {
        message: "That email and password don't match an account. Check them, or pick a demo account below.",
      })
      return
    }
    toast.success(`Welcome back, ${firstName(user)}`)
    navigate(safeNext(params.get("next"), user.role) ?? HOME[user.role], { replace: true })
  }

  const credentialsError = errors.root?.credentials?.message
  const cta = selected ? `Sign in as ${firstName(selected)}` : "Sign in"
  const fieldError = (id: string, msg?: string) =>
    msg ? (
      <p id={id} className="text-[12.5px] font-medium text-red">
        {msg}
      </p>
    ) : null

  return (
    <div className="grid min-h-dvh bg-bg lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <main className="flex flex-col px-5 py-7 sm:px-10 lg:px-14 lg:py-9">
        <Logo />

        <motion.div
          variants={stagger(0.06)}
          initial="hidden"
          animate="show"
          className="mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center gap-[22px] py-8"
        >
          <motion.div variants={rise} className="flex flex-col gap-1.5">
            <h1 className="text-h1">Welcome back</h1>
            <p className="text-ink-2">Sign in to your classes. Teachers, staff and students all use this page.</p>
          </motion.div>

          <motion.form variants={rise} noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3.5">
            {credentialsError && (
              <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-red/20 bg-red-bg px-3.5 py-3 text-[13px] text-red">
                <CircleAlert className="mt-px size-4 shrink-0" aria-hidden />
                <span>{credentialsError}</span>
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="identifier">Email or phone</Label>
              <Input
                id="identifier"
                type="text"
                inputMode="email"
                autoComplete="username"
                placeholder="you@example.com"
                aria-invalid={!!errors.identifier || !!credentialsError}
                aria-describedby={errors.identifier ? "identifier-error" : undefined}
                className="h-[42px]"
                {...register("identifier", { onChange: () => clearErrors("root") })}
              />
              {fieldError("identifier-error", errors.identifier?.message)}
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <button
                  type="button"
                  onClick={() => toast("Demo only: use demo1234 with a demo account")}
                  className="rounded-sm text-[13px] font-semibold text-brand hover:underline"
                >
                  Forgot?
                </button>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  aria-invalid={!!errors.password || !!credentialsError}
                  aria-describedby={errors.password ? "password-error" : undefined}
                  className="h-[42px] pr-11"
                  {...register("password", { onChange: () => clearErrors("root") })}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  aria-controls="password"
                  className="absolute top-1/2 right-1.5 -translate-y-1/2 text-ink-3"
                >
                  {showPassword ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
                </Button>
              </div>
              {fieldError("password-error", errors.password?.message)}
            </div>

            <Controller
              control={control}
              name="remember"
              render={({ field }) => (
                <div className="flex items-center gap-2.5">
                  <Checkbox
                    id="remember"
                    checked={field.value}
                    onCheckedChange={(v) => field.onChange(v === true)}
                    onBlur={field.onBlur}
                  />
                  <Label htmlFor="remember" className="font-medium text-ink-2">
                    Remember me on this device
                  </Label>
                </div>
              )}
            />

            <Button type="submit" size="lg" className="mt-1 w-full" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="animate-spin" aria-hidden />}
              {isSubmitting ? "Signing in…" : cta}
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="lg"
              className="w-full"
              onClick={() => toast("Demo only")}
            >
              <img src={googleLogo} alt="" width={18} height={18} />
              Continue with Google
            </Button>
          </motion.form>

          <motion.div variants={rise} className="flex items-center gap-2.5 text-[12px] text-ink-3">
            <span className="h-px flex-1 bg-line" />
            Or try a demo account
            <span className="h-px flex-1 bg-line" />
          </motion.div>

          <motion.div variants={stagger(0.06)} className="grid gap-3 sm:grid-cols-2">
            {DEMO_ACCOUNTS.map((a) => (
              <DemoAccountCard key={a.email} account={a} selected={selected?.email === a.email} onPick={() => pick(a)} />
            ))}
          </motion.div>

          <motion.p variants={rise} className="text-center text-[12px] text-ink-3">
            New teacher?{" "}
            <button
              type="button"
              onClick={() => toast("Demo only: workspace sign-up is coming soon")}
              className="rounded-sm font-bold text-brand hover:underline"
            >
              Create a free workspace
            </button>{" "}
            · Student? Ask your teacher for a class code.
          </motion.p>
        </motion.div>
      </main>

      <SignInPanel />
    </div>
  )
}
