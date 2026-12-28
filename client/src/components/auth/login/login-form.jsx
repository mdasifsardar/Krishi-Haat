"use client";

// Present the KrishiHaat sign-in form using the same responsive harvest layout.
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check, Eye, EyeOff, Leaf, LoaderCircle, ShieldCheck } from "lucide-react";
import RegisterHero from "../register/register-hero";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import useLogin from "./use-login";

export default function LoginPage() {
  // Read submit and input control behavior from the login hook.
  const {
    showPassword,
    setShowPassword,
    rememberMe,
    setRememberMe,
    isSubmitting,
    handleSubmit,
  } = useLogin();

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#F8F7F1]">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="grid overflow-hidden rounded-[2rem] border border-[#E2E8DF] bg-white shadow-[0_24px_70px_rgba(36,91,58,0.09)] lg:min-h-[680px] lg:grid-cols-[0.9fr_1.1fr]"
        >
          {/* Reuse the registration page's farm story to keep auth pages visually consistent. */}
          <RegisterHero />

          {/* Keep the sign-in form centered and comfortably sized across breakpoints. */}
          <section className="flex items-center justify-center px-5 py-10 sm:px-9 sm:py-12 lg:px-12 lg:py-16">
            <div className="w-full max-w-md">
              <div className="mb-8">
                <div className="mb-5 grid size-12 place-items-center rounded-2xl bg-[#EDF3E8] text-[#245B3A]">
                  <Leaf size={23} />
                </div>
                <p className="mb-2 text-xs font-bold tracking-[0.18em] text-[#4D8B57]">
                  WELCOME BACK TO KRISHIHAAT
                </p>
                <h1 className="text-3xl font-semibold tracking-[-0.05em] text-[#26332B] sm:text-4xl">
                  Sign in to your account
                </h1>
                <p className="mt-3 text-sm leading-6 text-[#68736A]">
                  Continue discovering fresh harvests and connecting with local
                  farmer groups.
                </p>
              </div>

              {/* Submit credentials through Better Auth and show request feedback. */}
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-[#354239]">
                    Email address
                  </Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    className="h-12 rounded-xl border-[#DCE4D8] bg-[#FCFCFA] px-4 text-sm text-[#26332B] shadow-none placeholder:text-[#9AA49B] focus-visible:border-[#4D8B57] focus-visible:ring-[#4D8B57]/20"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <Label htmlFor="password" className="text-[#354239]">
                      Password
                    </Label>
                    <Link
                      href="/forgot-password"
                      className="text-xs font-semibold text-[#245B3A] underline-offset-4 hover:underline sm:text-sm"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      required
                      className="h-12 rounded-xl border-[#DCE4D8] bg-[#FCFCFA] px-4 pr-12 text-sm text-[#26332B] shadow-none placeholder:text-[#9AA49B] focus-visible:border-[#4D8B57] focus-visible:ring-[#4D8B57]/20"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      onClick={() => setShowPassword((visible) => !visible)}
                      className="absolute right-1.5 top-1/2 size-9 -translate-y-1/2 rounded-full text-[#68736A] hover:bg-[#edf3e8] hover:text-[#245B3A]"
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </Button>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <Checkbox
                    id="remember-me"
                    checked={rememberMe}
                    onCheckedChange={(checked) => setRememberMe(checked === true)}
                    className="data-checked:border-[#245B3A] data-checked:bg-[#245B3A]"
                  />
                  <Label
                    htmlFor="remember-me"
                    className="cursor-pointer text-sm font-normal text-[#68736A]"
                  >
                    Remember me
                  </Label>
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-12 w-full rounded-full bg-[#245B3A] text-sm font-semibold text-white shadow-[0_10px_24px_rgba(36,91,58,0.18)] transition hover:bg-[#19482d]"
                >
                  {isSubmitting ? "Signing in..." : "Sign in"}
                  {isSubmitting ? (
                    <LoaderCircle size={17} className="animate-spin" />
                  ) : (
                    <ArrowRight size={17} />
                  )}
                </Button>
              </form>

              <p className="mt-7 text-center text-sm text-[#68736A]">
                New to KrishiHaat?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-[#245B3A] underline-offset-4 hover:underline"
                >
                  Create an account
                </Link>
              </p>

              <div className="mt-8 flex items-center justify-center gap-2 border-t border-[#E2E8DF] pt-5 text-xs text-[#68736A]">
                <ShieldCheck size={15} className="text-[#4D8B57]" />
                <span>Secure access to your harvest community</span>
                <Check size={14} className="text-[#4D8B57]" />
              </div>
            </div>
          </section>
        </motion.div>
      </div>
    </main>
  );
}
