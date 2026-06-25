"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  User,
  Mail,
  Phone,
  ShieldCheck,
  Camera,
  ChevronRight,
  CheckCircle,
  AlertCircle,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function ProfilePage() {
  const { user, token, updateUser } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [loading, setLoading] = useState(false);

  // 🔔 Toast state
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  /* ===========================
     LOAD USER DATA
  =========================== */
  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
      });
    }
  }, [user]);

  /* ===========================
     AUTO HIDE TOAST
  =========================== */
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [toast]);

  /* ===========================
     HANDLE INPUT CHANGE
  =========================== */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value.trimStart() });
  };

  /* ===========================
     SAVE PROFILE
  =========================== */

 const handleSave = async () => {
  if (!form.name.trim()) {
    setToast({
      type: "error",
      message: "Name cannot be empty.",
    });
    return;
  }

  setLoading(true);

  try {
    if (!token) {
      setToast({
        type: "error",
        message: "You are not authorized.",
      });
      return;
    }

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/auth/update-profile`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
        }),
      }
    );

    const data = await res.json();

    if (!res.ok) {
      setToast({
        type: "error",
        message: data?.message || "Update failed",
      });
      return;
    }

    updateUser(data.data);

    setToast({
      type: "success",
      message: "Profile updated successfully!",
    });

  } catch (error) {
    console.error(error);
    setToast({
      type: "error",
      message: "Something went wrong",
    });
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="max-w-4xl mx-auto pb-20 px-4 relative">
      {/* ================= TOAST ================= */}
      {toast && (
        <div
          className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-2xl shadow-2xl border transition-all animate-slideIn
          ${
            toast.type === "success"
              ? "bg-green-50 border-green-200 text-green-700"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle size={18} />
          ) : (
            <AlertCircle size={18} />
          )}

          <span className="text-sm font-semibold">{toast.message}</span>

          <button onClick={() => setToast(null)}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* HEADER CARD */}
      <div className="relative overflow-hidden bg-neutral-900 rounded-[2.5rem] p-8 md:p-12 text-white mb-12 shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
          <div className="relative group">
            <div className="w-28 h-28 rounded-3xl bg-gradient-to-tr from-neutral-700 to-neutral-500 flex items-center justify-center text-4xl font-light tracking-tighter shadow-inner border border-white/10">
              {form.name?.charAt(0)}
            </div>
            <button className="absolute -bottom-2 -right-2 bg-white text-black p-2.5 rounded-xl shadow-xl hover:scale-110 transition-transform">
              <Camera size={18} />
            </button>
          </div>

          <div className="text-center md:text-left flex-1">
            <h1 className="text-3xl font-bold tracking-tight mb-1">
              {form.name}
            </h1>
            <p className="text-white/50 font-medium tracking-wide">
              {form.email}
            </p>

            <div className="flex justify-center md:justify-start mt-4">
              <span className="px-4 py-1.5 bg-white/10 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/10">
                {user?.role === "admin" ? "Admin Account" : "Personal Account"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* FORM */}
      <section className="bg-white border border-neutral-100 rounded-[2rem] p-8 md:p-10 shadow-sm">
        <h2 className="text-xl font-bold text-neutral-900 mb-8 tracking-tight">
          Personal Details
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400 ml-1">
              Full Name
            </label>
            <div className="relative">
              <User
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-300"
              />
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                className="w-full bg-neutral-50 rounded-xl pl-12 pr-4 py-4 text-sm font-bold focus:ring-2 focus:ring-black outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400 ml-1">
              Email Address
            </label>
            <div className="relative">
              <Mail
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-300"
              />
              <input
                value={form.email}
                disabled
                className="w-full bg-neutral-100 rounded-xl pl-12 pr-4 py-4 text-sm font-bold"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400 ml-1">
              Phone Number
            </label>
            <div className="relative">
              <Phone
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-300"
              />
              <input
                name="phone"
                inputMode="numeric"
                value={form.phone}
                onChange={(e) =>
                  setForm({
                    ...form,
                    phone: e.target.value.replace(/\D/g, ""),
                  })
                }
                className="w-full bg-neutral-50 rounded-xl pl-12 pr-4 py-4 text-sm font-bold focus:ring-2 focus:ring-black outline-none"
              />
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-neutral-50">
          <button
            onClick={handleSave}
            disabled={loading}
            className="w-full md:w-auto bg-black text-white px-10 py-4 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] shadow-xl hover:bg-neutral-800 transition-all disabled:opacity-50"
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </section>
    </div>
  );
}
