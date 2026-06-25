"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Mail,
  ArrowLeft,
  ShieldCheck,
  Lock,
  CheckCircle2,
  ArrowRight,
  Loader2,
  AlertCircle,
} from "lucide-react";

type Step = "EMAIL" | "OTP" | "RESET" | "SUCCESS";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<Step>("EMAIL");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Form States
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  /* --- LOGIC HANDLERS --- */

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!/\S+@\S+\.\S+/.test(email)) {
      setError("Enter a valid email");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/forgot-password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        },
      );

      const data = await res.json();

      if (!res.ok) {
        setError(data.message);
        return;
      }

      setStep("OTP");
    } catch {
      setError("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsLoading(true);
    setError("");

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/verify-otp`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, otp }),
        },
      );

      const data = await res.json();

      if (!res.ok) {
        setError(data.message);
        return;
      }

      setStep("RESET");
    } catch {
      setError("Verification failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/reset-password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, otp, newPassword }),
        },
      );

      const data = await res.json();

      if (!res.ok) {
        setError(data.message);
        return;
      }

      setStep("SUCCESS");
    } catch {
      setError("Reset failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 flex flex-col items-center px-4 py-12">
      {/* STEP INDICATOR */}
      <div className="flex items-center gap-3 mb-8">
        {[1, 2, 3].map((num) => (
          <div
            key={num}
            className={`h-1.5 w-12 rounded-full transition-all duration-500 ${
              (step === "EMAIL" && num === 1) ||
              (step === "OTP" && num === 2) ||
              (step === "RESET" && num === 3) ||
              step === "SUCCESS"
                ? "bg-blue-600"
                : "bg-gray-200"
            }`}
          />
        ))}
      </div>

      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-8 md:p-10 transition-all border border-white/20">
        {error && (
          <div className="mb-6 flex items-center gap-2 bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm border border-red-100 animate-in fade-in zoom-in">
            <AlertCircle size={16} />
            <p>{error}</p>
          </div>
        )}

        {/* --- STEP 1: EMAIL --- */}
        {step === "EMAIL" && (
          <form
            onSubmit={handleSendOTP}
            className="space-y-6 animate-in fade-in slide-in-from-right-4"
          >
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900">
                Forgot Password?
              </h2>
              <p className="text-gray-500 text-sm mt-2">
                No worries! Enter your email to receive an OTP.
              </p>
            </div>
            <div>
              <label className="text-xs font-bold uppercase text-gray-400 tracking-widest">
                Email Address
              </label>
              <div className="flex items-center gap-3 border border-gray-200 rounded-xl px-4 h-14 mt-2 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-50 transition-all">
                <Mail size={20} className="text-gray-400" />
                <input
                  type="email"
                  placeholder="name@company.com"
                  className="flex-1 outline-none text-sm"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>
            <button
              disabled={isLoading}
              className="w-full h-14 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <Loader2 className="animate-spin" />
              ) : (
                <>
                  Get OTP <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
        )}

        {/* --- STEP 2: OTP VERIFICATION --- */}
        {step === "OTP" && (
          <form
            onSubmit={handleVerifyOTP}
            className="space-y-6 animate-in fade-in slide-in-from-right-4"
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-blue-600">
                <ShieldCheck size={32} />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Verify Code</h2>
              <p className="text-gray-500 text-sm mt-2">
                Sent to{" "}
                <span className="font-semibold text-black">{email}</span>
              </p>
            </div>
            <div>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                placeholder="Enter 6-digit code"
                className="w-full h-16 border-2 border-dashed border-gray-200 rounded-xl text-center text-2xl font-black tracking-[1em] focus:border-blue-500 focus:outline-none transition-all placeholder:text-gray-300 placeholder:tracking-normal placeholder:text-sm"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                required
              />
            </div>
            <button
              disabled={isLoading}
              className="w-full h-14 bg-black text-white rounded-xl font-bold hover:bg-gray-800 transition-all flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <Loader2 className="animate-spin" />
              ) : (
                "Verify & Continue"
              )}
            </button>
          </form>
        )}

        {/* --- STEP 3: NEW PASSWORD --- */}
        {step === "RESET" && (
          <form
            onSubmit={handleResetPassword}
            className="space-y-5 animate-in fade-in slide-in-from-right-4"
          >
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900">
                Set New Password
              </h2>
              <p className="text-gray-500 text-sm mt-2">
                Almost there! Choose a strong password.
              </p>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-3 border border-gray-200 rounded-xl px-4 h-14 focus-within:border-blue-500 transition-all">
                <Lock size={20} className="text-gray-400" />
                <input
                  type="password"
                  autoComplete="new-password"
                  placeholder="New Password"
                  className="flex-1 outline-none text-sm"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>
              <div className="flex items-center gap-3 border border-gray-200 rounded-xl px-4 h-14 focus-within:border-blue-500 transition-all">
                <Lock size={20} className="text-gray-400" />
                <input
                  type="password"
                  placeholder="Confirm Password"
                  className="flex-1 outline-none text-sm"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>
            <button
              disabled={isLoading}
              className="w-full h-14 min-h-[56px] bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <Loader2 className="animate-spin" />
              ) : (
                "Update Password"
              )}
            </button>
          </form>
        )}

        {/* --- STEP 4: SUCCESS --- */}
        {step === "SUCCESS" && (
          <div className="text-center space-y-6 animate-in zoom-in duration-500">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600">
              <CheckCircle2 size={48} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Password Updated!
              </h2>
              <p className="text-gray-500 text-sm mt-2">
                Your security is our priority. You can now log in with your new
                password.
              </p>
            </div>
            <Link
              href="/account/login"
              className="block w-full h-14 bg-black text-white rounded-xl font-bold flex items-center justify-center hover:bg-gray-800 transition-all"
            >
              Proceed to Login
            </Link>
          </div>
        )}

        {step !== "SUCCESS" && (
          <div className="mt-8 pt-6 border-t border-gray-100 text-center">
            <Link
              href="/account/login"
              className="inline-flex items-center gap-2 text-sm font-semibold text-gray-400 hover:text-black transition-all"
            >
              <ArrowLeft size={16} /> Back to Sign In
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
