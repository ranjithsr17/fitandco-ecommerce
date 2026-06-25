"use client";

import Image from "next/image";
import Link from "next/link";
import { Mail, Lock, AlertCircle, Loader2, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    setError("");

    if (!email || !password) {
      setError("Please enter both email and password.");
      return;
    }

    try {
      setLoading(true);

      // Using the base URL from .env (http://localhost:5000/api)
      const API_BASE =
       process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.message === "OTP_REQUIRED") {
          router.push(`/account/register?verify=${email}`);
          return;
        }

        setError(data.message || "Invalid email or password.");
        return;
      }

      // Format: { success: true, data: { token, role, ... } }
      const responseData = data.data || data;
      const token = responseData.token;

      if (!token) {
        setError("Login failed. No token received.");
        return;
      }

      const userData = {
        _id: responseData._id,
        name: responseData.name,
        email: responseData.email,
        phone: responseData.phone,
        role: responseData.role,
      };

      // ✅ Sync with AuthContext
      login(userData, token);

      // ✅ Role-based redirect
      if (userData.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/");
      }
    } catch (err) {
      console.error("LOGIN ERROR:", err);
      setError("Server connection failed. Please check your backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 px-4">
      {/* Login Card */}
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-10">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-800">Welcome Back</h1>

          <p className="text-sm text-gray-500 mt-1">
            Sign in to continue to{" "}
            <span className="font-semibold">Fit & Co</span>
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm mb-4">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleLogin();
          }}
          className="space-y-4"
        >
          {/* Email */}
          <div className="flex items-center gap-3 bg-gray-100 rounded-full px-4 h-12">
            <Mail size={18} className="text-gray-400" />

            <input
  type="email"
  autoComplete="email"
  placeholder="Email address"
              className="flex-1 bg-transparent outline-none text-sm"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value.trim());
                setError("");
              }}
            />
          </div>

          {/* Password */}
          <div className="flex items-center gap-3 bg-gray-100 rounded-full px-4 h-12">
            <Lock size={18} className="text-gray-400" />

            <input
  type={showPassword ? "text" : "password"}
  autoComplete="current-password"
  placeholder="Password"
              className="flex-1 bg-transparent outline-none text-sm"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {/* Forgot */}
          <div className="flex justify-end">
            <Link
              href="/account/forgot-password"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          {/* Button */}
          <button
            disabled={loading}
            className="w-full h-12 min-h-[48px] bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-full font-semibold hover:opacity-90 transition flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Signing In...
              </>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        {/* Footer */}
        <p className="text-center text-sm text-gray-500 mt-6">
          Don’t have an account?{" "}
          <Link
            href="/account/register"
            className="font-semibold text-blue-600 hover:underline"
          >
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
}
