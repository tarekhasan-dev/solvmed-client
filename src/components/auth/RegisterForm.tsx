"use client";
import PasswordRules from "./PasswordRules";
import { FcGoogle } from "react-icons/fc";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import RoleSelector from "./RoleSelector";
import AuthTabs from "./AuthTabs";
import { getDashboardPath, registerUser } from "@/lib/auth";
const labelClass =
  "mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-600";
const inputClass =
  "h-[42px] w-full rounded-full border border-slate-200 bg-white px-4 text-[13px] text-[#0F2A4A] outline-none transition placeholder:text-slate-400 focus:border-[#0B84C6] focus:ring-2 focus:ring-[#0B84C6]/15";
const strengthColors = [
  "",
  "bg-red-400",
  "bg-amber-400",
  "bg-sky-500",
  "bg-emerald-500",
];
export default function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<"patient" | "doctor">("patient");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const strength = password
    ? [
        password.length >= 6,
        /[a-z]/.test(password),
        /[A-Z]/.test(password),
        /\d|[^A-Za-z0-9]/.test(password),
      ].filter(Boolean).length
    : 0;
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }
    if (
      password.length < 6 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password)
    ) {
      toast.error(
        "Password must contain at least 6 characters, including uppercase and lowercase letters."
      );
      return;
    }
    if (!acceptedTerms) {
      toast.error("Please accept the Terms and Conditions.");
      return;
    }
    try {
      setLoading(true);
      const result = await registerUser({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      });
      if (!result.user) {
        throw new Error("Unable to retrieve account information.");
      }
      toast.success(result.message || "Account created successfully.");
      if (/doctor|clinic|operator|admin/i.test(String(result.user.role))) { router.replace(getDashboardPath(result.user.role)); } else { sessionStorage.setItem("pippa-show", "1"); router.replace("/"); }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Registration failed."
      );
    } finally {
      setLoading(false);
    }
  }
  return (
    <div>
      <AuthTabs />
      <h1 className="font-display text-[40px] uppercase leading-none text-[#0F2A4A]">
        Create Account
      </h1>
      <p className="mt-2 text-[13px] text-slate-500">
        Join in a minute to manage your appointments.
      </p>
      <form data-auth="" onSubmit={handleSubmit} className="mt-4 space-y-3">
        <div className="auth-tabs"><Link href="/login" className="">Sign In</Link><Link href="/register" className="on">Sign Up</Link></div>
        <div>
          <span className={labelClass}>I want to</span>
          <RoleSelector value={role} onChange={setRole} />
        </div>
        <div>
          <label htmlFor="name" className={labelClass}>
            Full Name
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Your name"
            autoComplete="name"
            required
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="register-email" className={labelClass}>
            Email
          </label>
          <input
            id="register-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
            className={inputClass}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="register-password" className={labelClass}>
              Password
            </label>
            <div className="relative">
              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Min 6 characters"
                autoComplete="new-password"
                required
                className={`${inputClass} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#0B84C6]"
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>
          <div>
            <label htmlFor="confirm-password" className={labelClass}>
              Confirm Password
            </label>
            <div className="relative">
              <input
                id="confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Repeat password"
                autoComplete="new-password"
                required
                className={`${inputClass} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label={
                  showConfirmPassword ? "Hide password" : "Show password"
                }
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#0B84C6]"
              >
                {showConfirmPassword ? (
                  <EyeOff size={15} />
                ) : (
                  <Eye size={15} />
                )}
              </button>
            </div>
          </div>
        </div>
        <div>
          <div className="grid grid-cols-4 gap-2">
            {[1, 2, 3, 4].map((step) => (
              <span
                key={step}
                className={`h-[3px] rounded-full transition-colors ${
                  step <= strength ? strengthColors[strength] : "bg-slate-200"
                }`}
              />
            ))}
          </div>
          <PasswordRules />
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-[12px] text-slate-600">
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(event) => setAcceptedTerms(event.target.checked)}
            className="h-4 w-4 shrink-0 rounded border-slate-300 accent-[#0B84C6]"
          />
          <span>
            I agree to the{" "}
            <span className="font-semibold text-[#0F2A4A] underline underline-offset-2">
              Terms
            </span>{" "}
            and{" "}
            <span className="font-semibold text-[#0F2A4A] underline underline-offset-2">
              Privacy Policy
            </span>
            .
          </span>
        </label>
        <button
          type="submit"
          disabled={loading}
          className="flex h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#0A84C8] font-display text-[16px] uppercase tracking-wide text-white transition hover:bg-[#0873AE] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Creating account...
            </>
          ) : (
            "Create Account"
          )}
        </button>        <div className="auth-social">
          <p className="auth-or">OR</p>
          <button type="button" disabled title="Coming soon"><FcGoogle size={20} /> Continue with Google</button>
          <p className="auth-new">Already have an account? <Link href="/login">Sign in</Link></p>
        </div></form>
      <p className="mt-3 text-center text-[13px] text-slate-500">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#0F2A4A] underline underline-offset-2"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}