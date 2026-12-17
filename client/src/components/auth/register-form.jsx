"use client";

// Registration page for buyers and farmer operators, styled with KrishiHaat's harvest palette.
import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Leaf,
  MapPin,
  ShieldCheck,
  Sprout,
  Truck,
} from "lucide-react";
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

const benefits = [
  { icon: Sprout, title: "Know who grew it", detail: "Meet verified local farmer groups." },
  { icon: Truck, title: "Harvested for you", detail: "Reserve produce before harvest day." },
  { icon: ShieldCheck, title: "A fairer food chain", detail: "Your order supports better farm prices." },
];

// Use the official district names as choices instead of free-text district entry.
const districts = [
  "Bagerhat", "Bandarban", "Barguna", "Barishal", "Bhola", "Bogura", "Brahmanbaria", "Chandpur",
  "Chapainawabganj", "Chattogram", "Chuadanga", "Cox's Bazar", "Cumilla", "Dhaka", "Dinajpur", "Faridpur",
  "Feni", "Gaibandha", "Gazipur", "Gopalganj", "Habiganj", "Jamalpur", "Jashore", "Jhalokati",
  "Jhenaidah", "Joypurhat", "Khagrachhari", "Khulna", "Kishoreganj", "Kurigram", "Kushtia", "Lakshmipur",
  "Lalmonirhat", "Madaripur", "Magura", "Manikganj", "Meherpur", "Moulvibazar", "Munshiganj", "Mymensingh",
  "Naogaon", "Narail", "Narayanganj", "Narsingdi", "Natore", "Netrokona", "Nilphamari", "Noakhali",
  "Pabna", "Panchagarh", "Patuakhali", "Pirojpur", "Rajbari", "Rajshahi", "Rangamati", "Rangpur",
  "Satkhira", "Shariatpur", "Sherpur", "Sirajganj", "Sunamganj", "Sylhet", "Tangail", "Thakurgaon",
];

export default function RegisterForm() {
  // These states support the role selector and password visibility in the form.
  const [accountType, setAccountType] = useState("user");
  const [district, setDistrict] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [confirmPasswordTouched, setConfirmPasswordTouched] = useState(false);

  // Keep password requirements aligned with the registration rules.
  const passwordErrors = [
    password.length < 6 ? "Use at least 6 characters." : null,
    !/[A-Z]/.test(password) ? "Add at least one uppercase letter." : null,
    !/[a-z]/.test(password) ? "Add at least one lowercase letter." : null,
  ].filter(Boolean);
  const confirmPasswordError =
    confirmPasswordTouched && confirmPassword && password !== confirmPassword
      ? "Passwords do not match."
      : null;

  // Validate the client-side rules; the server endpoint will handle account creation.
  function handleSubmit(event) {
    event.preventDefault();
    setPasswordTouched(true);
    setConfirmPasswordTouched(true);
  }

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#F8F7F1]">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
        <div className="grid overflow-hidden rounded-[2rem] border border-[#E2E8DF] bg-white shadow-[0_24px_70px_rgba(36,91,58,0.09)] lg:min-h-[720px] lg:grid-cols-[0.9fr_1.1fr]">
          {/* The image panel tells the farm-to-home story and stacks above the form on mobile. */}
          <section
            aria-label="About KrishiHaat"
            className="relative flex min-h-[270px] flex-col justify-between overflow-hidden bg-[#245B3A] bg-cover bg-center p-6 text-white sm:min-h-[330px] sm:p-9 lg:min-h-full lg:p-12"
            style={{
              backgroundImage:
                "linear-gradient(180deg, rgba(20,51,32,0.18) 0%, rgba(20,51,32,0.88) 100%), url('https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?auto=format&fit=crop&w=1400&q=90')",
            }}
          >
            <div className="absolute -right-20 -top-24 size-64 rounded-full border border-white/20 sm:size-80" />
            <div className="absolute -right-8 -top-12 size-44 rounded-full border border-white/15 sm:size-60" />

            <div className="relative z-10 flex items-center gap-2 text-sm font-semibold tracking-wide text-white/95">
              <span className="grid size-9 place-items-center rounded-xl bg-white/15 backdrop-blur-sm">
                <Leaf size={19} />
              </span>
              GROWN WITH CARE IN BANGLADESH
            </div>

            <div className="relative z-10 mt-10 max-w-lg lg:mt-auto lg:pb-9">
              <p className="mb-3 text-xs font-bold tracking-[0.2em] text-[#E8C778]">
                CLOSER TO THE SOURCE
              </p>
              <h1 className="max-w-md text-3xl font-semibold leading-tight tracking-[-0.045em] sm:text-4xl lg:text-5xl">
                Good food begins with a good connection.
              </h1>
              <p className="mt-4 max-w-md text-sm leading-6 text-white/80 sm:text-base sm:leading-7">
                Join a more thoughtful way to bring seasonal harvests from local farms to your home.
              </p>

              {/* Highlight the platform's main promises without crowding the mobile layout. */}
              <div className="mt-7 hidden space-y-4 sm:block">
                {benefits.map(({ icon: Icon, title, detail }) => (
                  <div key={title} className="flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/15 text-[#F1D68E]">
                      <Icon size={17} />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">{title}</p>
                      <p className="mt-0.5 text-xs text-white/70">{detail}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/10 px-3.5 py-2 text-xs font-medium text-white/90 backdrop-blur-sm">
                <MapPin size={14} className="text-[#F1D68E]" /> From Bangladesh&apos;s farms to your table
              </div>
            </div>
          </section>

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
                {/* Choose the account role first so operator-only details appear when needed. */}
                <div className="space-y-2">
                  <Label htmlFor="account-type" className="text-[#354239]">I want to join as</Label>
                  <Select value={accountType} onValueChange={setAccountType} name="role" required>
                    <SelectTrigger id="account-type" className="h-12 w-full rounded-xl border-[#DCE4D8] bg-[#FCFCFA] px-4 text-sm text-[#26332B] focus-visible:border-[#4D8B57] focus-visible:ring-[#4D8B57]/20">
                      <SelectValue placeholder="Choose an account type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="user">Buyer — I want fresh harvests</SelectItem>
                      <SelectItem value="operator">Farmer group — I want to sell</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField id="full-name" name="name" label="Full name" placeholder="Your name" autoComplete="name" />
                  <FormField id="email" label="Email address" type="email" placeholder="you@example.com" autoComplete="email" />
                </div>

                {/* Reserve the field's space for buyers so role changes don't shift the form. */}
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
                  <FormField id="phone" label="Phone number" type="tel" placeholder="01XXXXXXXXX" autoComplete="tel" />
                  <div className="min-w-0 space-y-2">
                    <Label htmlFor="district" className="text-[#354239]">District</Label>
                    <Select value={district} onValueChange={setDistrict} name="district" required>
                      <SelectTrigger id="district" className="h-12 w-full rounded-xl border-[#DCE4D8] bg-[#FCFCFA] px-4 text-sm text-[#26332B] focus-visible:border-[#4D8B57] focus-visible:ring-[#4D8B57]/20">
                        <SelectValue placeholder="Choose your district" />
                      </SelectTrigger>
                      <SelectContent className="max-h-72">
                        {districts.map((name) => (
                          <SelectItem key={name} value={name}>{name}</SelectItem>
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
                    onToggle={() => setShowConfirmPassword((visible) => !visible)}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    onBlur={() => setConfirmPasswordTouched(true)}
                    errors={confirmPasswordError ? [confirmPasswordError] : []}
                  />
                </div>

                <div className="flex items-start gap-3 pt-1">
                  <Checkbox id="terms" required className="mt-0.5 data-checked:border-[#245B3A] data-checked:bg-[#245B3A]" />
                  <Label htmlFor="terms" className="cursor-pointer text-xs font-normal leading-5 text-[#68736A] sm:text-sm">
                    I agree to the <Link href="/terms" className="font-semibold text-[#245B3A] underline-offset-4 hover:underline">Terms of Service</Link> and <Link href="/privacy" className="font-semibold text-[#245B3A] underline-offset-4 hover:underline">Privacy Policy</Link>.
                  </Label>
                </div>

                <Button type="submit" className="h-12 w-full rounded-full bg-[#245B3A] text-sm font-semibold text-white shadow-[0_10px_24px_rgba(36,91,58,0.18)] transition hover:bg-[#19482d]">
                  Create account <ArrowRight size={17} />
                </Button>
              </form>

              <p className="mt-6 text-center text-sm text-[#68736A]">
                Already have an account?{" "}
                <Link href="/login" className="font-semibold text-[#245B3A] underline-offset-4 hover:underline">
                  Log in
                </Link>
              </p>

              <div className="mt-7 flex items-center justify-center gap-2 border-t border-[#E2E8DF] pt-5 text-xs text-[#68736A]">
                <Check size={14} className="text-[#4D8B57]" /> Your information is kept safe and secure
              </div>
            </div>
          </section>
        </div>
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
      <Label htmlFor={id} className="text-[#354239]">{label}</Label>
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
function PasswordField({ id, label, visible, onToggle, value, onChange, onBlur, errors = [] }) {
  return (
    <div className="min-w-0 space-y-2">
      <Label htmlFor={id} className="text-[#354239]">{label}</Label>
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
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          onClick={onToggle}
          className="absolute right-1.5 top-1/2 size-9 -translate-y-1/2 rounded-full text-[#68736A] hover:bg-[#edf3e8] hover:text-[#245B3A]"
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </Button>
      </div>
      {/* Keep validation feedback directly below the field that needs attention. */}
      {errors.length > 0 && (
        <ul className="space-y-1 text-xs leading-5 text-[#B84036]" aria-live="polite">
          {errors.map((error) => <li key={error}>{error}</li>)}
        </ul>
      )}
    </div>
  );
}
