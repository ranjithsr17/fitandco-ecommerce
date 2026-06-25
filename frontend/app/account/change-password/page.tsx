"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowLeft,
  ChevronRight,
  CheckCircle2,
} from "lucide-react";
import { useRouter } from "next/navigation";

export default function ChangePasswordPage() {
  const router = useRouter();
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(""); // Clear error when user types
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (form.newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("user_token");

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/change-password`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            currentPassword: form.currentPassword,
            newPassword: form.newPassword,
          }),
        },
      );

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Password update failed");
        return;
      }

      setIsSuccess(true);

      setTimeout(() => {
        router.push("/account/profile");
      }, 2000);
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="max-w-2xl mx-auto flex flex-col items-center justify-center min-h-[60vh] text-center animate-in fade-in zoom-in duration-500">
        <div className="w-20 h-20 bg-black rounded-[2rem] flex items-center justify-center text-white mb-6 shadow-2xl shadow-black/20">
          <CheckCircle2 size={40} />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">Security Updated</h1>
        <p className="text-neutral-400 mt-2 text-sm">
          Your credentials have been successfully changed.
        </p>
        <p className="text-neutral-400 text-[10px] uppercase font-black tracking-widest mt-8 animate-pulse">
          Redirecting to profile...
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto pb-20 px-4">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-neutral-400 hover:text-black transition-colors mb-10"
      >
        <ArrowLeft size={14} /> Back to Profile
      </button>

      <div className="bg-white border border-neutral-100 rounded-[2.5rem] p-8 md:p-12 shadow-sm">
        <div className="flex items-center gap-4 mb-10">
          <div className="w-12 h-12 bg-black rounded-2xl flex items-center justify-center text-white shadow-lg shadow-black/20">
            <Lock size={20} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
              Security Update
            </h1>
            <p className="text-xs font-medium text-neutral-400 mt-1">
              Update your credentials to stay protected.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* ERROR MESSAGE */}
          {error && (
            <div className="p-4 bg-red-50 text-red-600 rounded-xl text-[11px] font-bold uppercase tracking-wider animate-shake">
              ⚠️ {error}
            </div>
          )}

          <div className="space-y-2">
            <div className="flex justify-between items-center ml-1">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">
                Current Password
              </label>
              <Link
                href="/account/forgot-password"
                className="text-[10px] font-bold text-blue-600 hover:underline tracking-tight"
              >
                Forgot Password?
              </Link>
            </div>
            <div className="relative group">
              <input
                type={showPass ? "text" : "password"}
                name="currentPassword"
                autoComplete="current-password"
                value={form.currentPassword}
                onChange={handleChange}
                className="w-full bg-neutral-50 border-none rounded-xl px-5 py-4 text-sm font-bold text-neutral-900 focus:ring-2 focus:ring-black transition-all outline-none"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <div className="h-px bg-neutral-100 w-full" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400 ml-1">
                New Password
              </label>
              <input
                type={showPass ? "text" : "password"}
                name="newPassword"
                autoComplete="new-password"
                value={form.newPassword}
                onChange={handleChange}
                className="w-full bg-neutral-50 border-none rounded-xl px-5 py-4 text-sm font-bold text-neutral-900 focus:ring-2 focus:ring-black transition-all outline-none"
                placeholder="Min. 8 characters"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400 ml-1">
                Re-enter New Password
              </label>
              <input
                type={showPass ? "text" : "password"}
                name="confirmPassword"
                autoComplete="new-password"
                value={form.confirmPassword}
                onChange={handleChange}
                className="w-full bg-neutral-50 border-none rounded-xl px-5 py-4 text-sm font-bold text-neutral-900 focus:ring-2 focus:ring-black transition-all outline-none"
                placeholder="Confirm password"
                required
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowPass(!showPass)}
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-neutral-400 hover:text-black transition-colors"
          >
            {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
            {showPass ? "Hide Passwords" : "Show Passwords"}
          </button>

          <div className="pt-4">
            <button
              type="submit"
              disabled={loading}
              className={`w-full bg-black text-white py-5 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] shadow-xl shadow-black/10 transition-all active:scale-[0.98] flex items-center justify-center gap-2 min-h-[56px]
    ${loading ? "opacity-70 cursor-not-allowed" : "hover:bg-neutral-800"}`}
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Update Credentials <ChevronRight size={14} />
                </>
              )}
            </button>
          </div>
        </form>

        <div className="mt-10 p-6 bg-neutral-50 rounded-2xl border border-neutral-100 flex items-start gap-4">
          <ShieldCheck className="text-neutral-300 mt-1" size={20} />
          <p className="text-[11px] text-neutral-500 leading-relaxed font-medium">
            After changing your password, you may be asked to log back in on all
            active devices to ensure your account's integrity.
          </p>
        </div>
      </div>
    </div>
  );
}
