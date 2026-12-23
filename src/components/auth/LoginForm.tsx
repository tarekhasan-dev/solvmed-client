"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getDashboardPath, loginUser } from "@/lib/auth";
import AuthTabs from "./AuthTabs";
import GoogleButton from "./GoogleButton";
const labelClass =
  "mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-600";
const inputClass =
  "h-[46px] w-full rounded-full border border-[#D6E4FA] bg-[#EAF1FE] px-5 text-sm text-[#0F2A4A] outline-none transition placeholder:text-slate-400 focus:border-[#0B84C6] focus:ring-2 focus:ring-[#0B84C6]/15";
export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim() || !password) {
      toast.error("Please enter your email and password.");
      return;
    }
    try {
      setLoading(true);
      const result = await loginUser({
        email: email.trim(),
        password,
      });
      if (!result.user) {
        throw new Error("Unable to retrieve user information.");
      }
      toast.success(result.message || "Login successful.");
      router.replace(getDashboardPath(result.user.role));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Login failed.");
    } finally {
      setLoading(false);
    }
  }
  return (
    <div>
      <AuthTabs />
      <h1 className="font-display text-[44px] uppercase leading-none text-[#0F2A4A]">
        Welcome Back
      </h1>
      <p className="mt-2 text-[14px] text-slate-500">
        Sign in to continue your health journey.
      </p>
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label htmlFor="email" className={labelClass}>
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="password" className={labelClass}>
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
              className={`${inputClass} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-[#0B84C6]"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>
        <div className="flex items-center justify-between gap-3">
          <label className="flex cursor-pointer items-center gap-2 text-[13px] text-slate-600">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-[#0B84C6]"
            />
            Remember me
          </label>
          <a
            href="#"
            className="text-[13px] font-semibold text-[#0F2A4A] underline underline-offset-2"
          >
            Forgot password?
          </a>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="flex h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#0A84C8] font-display text-[16px] uppercase tracking-wide text-white transition hover:bg-[#0873AE] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Signing in...
            </>
          ) : (
            "Sign In"
          )}
        </button>
      </form>
      <div className="my-4 flex items-center gap-3 text-[11px] font-medium text-slate-500">
        <span className="h-px flex-1 border-t border-dashed border-slate-200" />
        OR
        <span className="h-px flex-1 border-t border-dashed border-slate-200" />
      </div>
      <GoogleButton />
      <p className="mt-4 text-center text-[13px] text-slate-500">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="font-semibold text-[#0F2A4A] underline underline-offset-2"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}