"use client";

// Registration page for buyers and farmer operators, styled with KrishiHaat's harvest palette.
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  LoaderCircle,
} from "lucide-react";
import RegisterHero from "./register-hero";
import useRegister, { districts } from "@/components/auth/register/use-register";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function RegisterForm() {
  // Read signup state and callbacks from the registration functionality hook.
  const {
    accountType,
    setAccountType,
    district,
    setDistrict,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword,
    passwordTouched,
    setPasswordTouched,
    confirmPasswordTouched,
    setConfirmPasswordTouched,
    isSubmitting,
    passwordErrors,
    confirmPasswordError,
    handleSubmit,
  } = useRegister();

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#F8F7F1]">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="grid overflow-hidden rounded-[2rem] border border-[#E2E8DF] bg-white shadow-[0_24px_70px_rgba(36,91,58,0.09)] lg:min-h-[720px] lg:grid-cols-[0.9fr_1.1fr]"
        >
          {/* Keep the farm story separate from the interactive registration form. */}
          <RegisterHero />

          {/* The form column remains comfortable at desktop width and full-width on small screens. */}
          <section className="flex items-center justify-center px-5 py-8 sm:px-9 sm:py-10 lg:px-12 lg:py-12">
            <div className="w-full max-w-xl">
              <div className="mb-7">
                <p className="mb-2 text-xs font-bold tracking-[0.18em] text-[#4D8B57]">
                  YOUR HARVEST JOURNEY STARTS HERE
                </p>
                <h2 className="text-3xl font-semibold tracking-[-0.05em] text-[#26332B] sm:text-4xl">
                  Create your account
                </h2>
                <p className="mt-2 text-sm leading-6 text-[#68736A]">
                  Join as a buyer or a farmer group and grow with KrishiHaat.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Let buyers and farmer groups choose their account type. */}
                <div className="space-y-2">
                  <Label htmlFor="account-type" className="text-[#354239]">
                    I want to join as
                  </Label>
                  <Select
                    value={accountType}
                    onValueChange={setAccountType}
                    name="role"
                    required
                  >
                    <SelectTrigger
                      id="account-type"
                      className="h-12 w-full rounded-xl border-[#DCE4D8] bg-[#FCFCFA] px-4 text-sm text-[#26332B] focus-visible:border-[#4D8B57] focus-visible:ring-[#4D8B57]/20"
                    >
                      <SelectValue placeholder="Choose an account type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="user">Buyer - I want fresh harvests</SelectItem>
                      <SelectItem value="operator">Farmer group - I want to sell</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField
                    id="full-name"
                    name="name"
                    label="Full name"
                    placeholder="Your name"
                    autoComplete="name"
                  />
                  <FormField
                    id="email"
                    label="Email address"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                </div>

                {/* Require and show a farm name only for operator accounts. */}
                <div
                  aria-hidden={accountType !== "operator"}
                  className={`transition-opacity duration-200 ${
                    accountType === "operator"
                      ? "opacity-100"
                      : "invisible pointer-events-none opacity-0"
                  }`}
                >
                  <FormField
                    id="farm-name"
                    name="farmName"
                    label="Farm or group name"
                    placeholder="e.g. Barind Mango Growers"
                    autoComplete="organization"
                    disabled={accountType !== "operator"}
                    required={accountType === "operator"}
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField
                    id="phone"
                    label="Phone number"
                    type="tel"
                    placeholder="01XXXXXXXXX"
                    autoComplete="tel"
                  />
                  <div className="min-w-0 space-y-2">
                    <Label htmlFor="district" className="text-[#354239]">
                      District
                    </Label>
                    <Select
                      value={district}
                      onValueChange={setDistrict}
                      name="district"
                      required
                    >
                      <SelectTrigger
                        id="district"
                        className="h-12 w-full rounded-xl border-[#DCE4D8] bg-[#FCFCFA] px-4 text-sm text-[#26332B] focus-visible:border-[#4D8B57] focus-visible:ring-[#4D8B57]/20"
                      >
                        <SelectValue placeholder="Choose your district" />
                      </SelectTrigger>
                      <SelectContent className="max-h-72">
                        {districts.map((name) => (
                          <SelectItem key={name} value={name}>
                            {name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <PasswordField
                    id="password"
                    label="Password"
                    visible={showPassword}
                    onToggle={() => setShowPassword((visible) => !visible)}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    onBlur={() => setPasswordTouched(true)}
                    errors={passwordTouched ? passwordErrors : []}
                  />
                  <PasswordField
                    id="confirm-password"
                    label="Confirm password"
                    visible={showConfirmPassword}
                    onToggle={() =>
                      setShowConfirmPassword((visible) => !visible)
                    }
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    onBlur={() => setConfirmPasswordTouched(true)}
                    errors={confirmPasswordError ? [confirmPasswordError] : []}
                  />
                </div>

                <div className="flex items-start gap-3 pt-1">
                  <Checkbox
                    id="terms"
                    required
                    className="mt-0.5 data-checked:border-[#245B3A] data-checked:bg-[#245B3A]"
                  />
                  <Label
                    htmlFor="terms"
                    className="cursor-pointer text-xs font-normal leading-5 text-[#68736A] sm:text-sm"
                  >
                    I agree to the{" "}
                    <Link
                      href="/terms"
                      className="font-semibold text-[#245B3A] underline-offset-4 hover:underline"
                    >
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link
                      href="/privacy"
                      className="font-semibold text-[#245B3A] underline-offset-4 hover:underline"
                    >
                      Privacy Policy
                    </Link>
                    .
                  </Label>
                </div>

                {/* Prevent duplicate requests while Better Auth is creating the account. */}
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-12 w-full rounded-full bg-[#245B3A] text-sm font-semibold text-white shadow-[0_10px_24px_rgba(36,91,58,0.18)] transition hover:bg-[#19482d]"
                >
                  {isSubmitting ? "Creating account..." : "Create account"}
                  {isSubmitting ? (
                    <LoaderCircle size={17} className="animate-spin" />
                  ) : (
                    <ArrowRight size={17} />
                  )}
                </Button>
              </form>

              <p className="mt-6 text-center text-sm text-[#68736A]">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-[#245B3A] underline-offset-4 hover:underline"
                >
                  Log in
                </Link>
              </p>

              <div className="mt-7 flex items-center justify-center gap-2 border-t border-[#E2E8DF] pt-5 text-xs text-[#68736A]">
                <Check size={14} className="text-[#4D8B57]" /> Your information
                is kept safe and secure
              </div>
            </div>
          </section>
        </motion.div>
      </div>
    </main>
  );
}

// Keep labels and inputs consistent across the registration fields.
function FormField({
  id,
  name = id,
  label,
  type = "text",
  placeholder,
  autoComplete,
  disabled = false,
  required = true,
}) {
  return (
    <div className="min-w-0 space-y-2">
      <Label htmlFor={id} className="text-[#354239]">
        {label}
      </Label>
      <Input
        id={id}
        name={name}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        disabled={disabled}
        required={required}
        className="h-12 rounded-xl border-[#DCE4D8] bg-[#FCFCFA] px-4 text-sm text-[#26332B] shadow-none placeholder:text-[#9AA49B] focus-visible:border-[#4D8B57] focus-visible:ring-[#4D8B57]/20"
      />
    </div>
  );
}

// Let users check either password field while keeping both inputs readable on mobile.
function PasswordField({
  id,
  label,
  visible,
  onToggle,
  value,
  onChange,
  onBlur,
  errors = [],
}) {
  return (
    <div className="min-w-0 space-y-2">
      <Label htmlFor={id} className="text-[#354239]">
        {label}
      </Label>
      <div className="relative">
        <Input
          id={id}
          name={id}
          type={visible ? "text" : "password"}
          placeholder="At least 6 characters"
          autoComplete="new-password"
          minLength={6}
          required
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          aria-invalid={errors.length > 0}
          className="h-12 rounded-xl border-[#DCE4D8] bg-[#FCFCFA] px-4 pr-12 text-sm text-[#26332B] shadow-none placeholder:text-[#9AA49B] focus-visible:border-[#4D8B57] focus-visible:ring-[#4D8B57]/20"
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={
            visible
              ? `Hide ${label.toLowerCase()}`
              : `Show ${label.toLowerCase()}`
          }
          onClick={onToggle}
          className="absolute right-1.5 top-1/2 size-9 -translate-y-1/2 rounded-full text-[#68736A] hover:bg-[#edf3e8] hover:text-[#245B3A]"
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </Button>
      </div>
      {/* Keep validation feedback directly below the field that needs attention. */}
      {errors.length > 0 && (
        <ul
          className="space-y-1 text-xs leading-5 text-[#B84036]"
          aria-live="polite"
        >
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
