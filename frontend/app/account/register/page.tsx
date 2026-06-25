"use client";

import Image from "next/image";
import Link from "next/link";
import {
  User,
  Lock,
  AlertCircle,
  Phone,
  Mail,
  Eye,
  EyeOff,
} from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";

export default function RegisterPage() {
  const { login } = useAuth();
  const router = useRouter();

  const [step, setStep] = useState<"form" | "otp">("form");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const searchParams = useSearchParams();

  useEffect(() => {
    const verifyEmail = searchParams.get("verify");

    if (verifyEmail) {
      setEmail(verifyEmail);
      setStep("otp");
    }
  }, [searchParams]);

  /* ---------------- SEND OTP ---------------- */
  const handleSendOTP = async () => {
    setError("");

    if (!name || !email || !phone || !password || !confirmPassword) {
      return setError("All fields are required.");
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      return setError("Enter a valid email.");
    }

    if (password.length < 6) {
      return setError("Password must be at least 6 characters.");
    }

    if (password !== confirmPassword) {
      return setError("Passwords do not match.");
    }

    setLoading(true);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/register`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, phone, password }),
        },
      );

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Failed to send OTP");
        setLoading(false);
        return;
      }

      setStep("otp");
      setLoading(false);
    } catch (err) {
      setError("Something went wrong.");
      setLoading(false);
    }
  };

  /* ---------------- VERIFY OTP ---------------- */
  const handleVerifyOTP = async () => {
    if (!otp) return setError("Enter OTP");

    setLoading(true);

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
        setError(data.message || "Invalid OTP");
        setLoading(false);
        return;
      }

      const responseData = data.data || data;

      login(
        {
          _id: responseData._id,
          name: responseData.name,
          email: responseData.email,
          role: responseData.role,
        },
        responseData.token,
      );

      router.push("/");
    } catch (err) {
      setError("Something went wrong.");
      setLoading(false);
    }
  };

  const inputStyle = "flex-1 outline-none bg-transparent text-sm";

  const wrapperStyle =
    "flex items-center gap-2 border rounded-lg px-3 h-12 focus-within:ring-2 focus-within:ring-red-400 transition";

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-500 px-4">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-10">
        {/* HEADER */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-800">
            {step === "form" ? "Create Account" : "Verify OTP"}
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            {step === "form"
              ? "Sign up to access Fit & Co"
              : `Enter OTP sent to ${email}`}
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm mb-4">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        {step === "form" ? (
          <div className="space-y-4">
            {/* NAME */}
            <div className="flex items-center gap-3 bg-gray-100 rounded-full px-4 h-12">
              <User size={18} className="text-gray-400" />
              <input
                className="flex-1 bg-transparent outline-none text-sm"
                placeholder="Full name"
                value={name}
                onChange={(e) => setName(e.target.value.trimStart())}
              />
            </div>

            {/* EMAIL */}
            <div className="flex items-center gap-3 bg-gray-100 rounded-full px-4 h-12">
              <Mail size={18} className="text-gray-400" />
              <input
                type="email"
                className="flex-1 bg-transparent outline-none text-sm"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {/* PHONE */}
            <div className="flex items-center gap-3 bg-gray-100 rounded-full px-4 h-12">
              <Phone size={18} className="text-gray-400" />
              <input
                type="tel"
                inputMode="numeric"
                className="flex-1 bg-transparent outline-none text-sm"
                placeholder="Phone number"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
              />
            </div>

            {/* PASSWORD */}
            <div className="flex items-center gap-3 bg-gray-100 rounded-full px-4 h-12">
              <Lock size={18} className="text-gray-400" />

              <input
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-gray-400 hover:text-gray-700 transition"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {/* CONFIRM */}
            <div className="flex items-center gap-3 bg-gray-100 rounded-full px-4 h-12">
              <Lock size={18} className="text-gray-400" />

              <input
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                className="flex-1 bg-transparent outline-none text-sm"
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />

              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="text-gray-400 hover:text-gray-700 transition"
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {/* BUTTON */}
            <button
              onClick={handleSendOTP}
              disabled={loading}
              className="w-full h-12 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-full font-semibold hover:opacity-90 transition"
            >
              {loading ? "Sending OTP..." : "Create Account"}
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleVerifyOTP();
            }}
            className="space-y-4"
          >
            {/* OTP */}
            <div className="bg-gray-100 rounded-full px-4 h-12 flex items-center">
              <input
                inputMode="numeric"
                className="flex-1 bg-transparent outline-none text-center tracking-widest text-lg"
                placeholder="Enter OTP"
                value={otp}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "");
                  if (value.length <= 6) setOtp(value);
                }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-full font-semibold hover:opacity-90 transition"
            >
              {loading ? "Verifying..." : "Verify OTP"}
            </button>
          </form>
        )}

        {/* LOGIN LINK */}
        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account?{" "}
          <Link
            href="/account/login"
            className="font-semibold text-blue-600 hover:underline"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
