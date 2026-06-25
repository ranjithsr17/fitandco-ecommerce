"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Settings,
  Bell,
  ShieldCheck,
  ChevronRight,
  ArrowLeft,
  Eye,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext"; // Ensure path is correct

export default function SettingsPage() {
  const router = useRouter();
  const { token, logout } = useAuth(); // 🔥 Extract token and logout from context

  // ================= STATE =================
  const [emailNotifications, setEmailNotifications] = useState(false);
  const [marketingSms, setMarketingSms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toggleLoading, setToggleLoading] = useState(false);

  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Base URL from .env
  const API_BASE =
    process.env.NEXT_PUBLIC_API_URL || "${process.env.NEXT_PUBLIC_API_URL}";

  // ================= LOAD USER PREFERENCES =================
  useEffect(() => {
    const fetchPreferences = async () => {
      if (!token) return;

      try {
        const res = await fetch(`${API_BASE}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        let data: any = null;

        if (res.status !== 204) {
          data = await res.json();
        }
        if (!res.ok) return;

        if (data.data) {
          setEmailNotifications(data.data.emailNotifications);
          setMarketingSms(data.data.marketingSms);
        }
      } catch (err) {
        console.error("Fetch Error:", err);
      }
    };

    fetchPreferences();
  }, [token, API_BASE]);

  useEffect(() => {
  if (!token) {
    router.push("/account/login");
  }
}, [token, router]);

  // ================= AUTO HIDE TOAST =================
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // ================= TOGGLE HANDLER =================
  const handleToggle = async (type: "email" | "sms") => {
    if (toggleLoading || loading || !token) return;

    setToggleLoading(true);
    const previousEmail = emailNotifications;
    const previousSms = marketingSms;

    const newEmail =
      type === "email" ? !emailNotifications : emailNotifications;
    const newSms = type === "sms" ? !marketingSms : marketingSms;

    // Optimistic update
    setEmailNotifications(newEmail);
    setMarketingSms(newSms);

    try {
      const res = await fetch(`${API_BASE}/auth/preferences`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          emailNotifications: newEmail,
          marketingSms: newSms,
        }),
      });

      if (!res.ok) throw new Error();

      setToast({ type: "success", message: "Preferences updated" });
    } catch (err) {
      setEmailNotifications(previousEmail);
      setMarketingSms(previousSms);
      setToast({ type: "error", message: "Update failed" });
    } finally {
      setToggleLoading(false);
    }
  };

  // ================= DELETE ACCOUNT =================
  const confirmDeleteAccount = async () => {
    if (!token) return;

    try {
      setLoading(true);

      const res = await fetch(`${API_BASE}/auth/delete`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await res.json();

      if (!res.ok) {
        setToast({
          type: "error",
          message: data.message || "Could not deactivate account",
        });
        setLoading(false);
        setIsDeleteModalOpen(false);
        return;
      }

      // 1. Success feedback
      setToast({ type: "success", message: "Account deactivated" });
      setIsDeleteModalOpen(false);

      // 2. 🔥 TRIGGER LOGOUT (Clears Context and LocalStorage)
      // This will immediately update the Account Icon to show "Sign In"
      logout();

      // 3. Redirect to Home
      setTimeout(() => {
        router.push("/");
      }, 2000);
    } catch (err) {
      setLoading(false);
      setIsDeleteModalOpen(false);
      setToast({ type: "error", message: "Server connection failed" });
    }
  };

  return (
    <div className="max-w-3xl mx-auto pb-24 relative px-4">
      {/* ================= TOAST ================= */}
      {toast && (
        <div className="fixed top-10 left-1/2 -translate-x-1/2 z-[110] bg-black text-white px-6 py-3 rounded-full flex items-center gap-3 shadow-2xl animate-in fade-in slide-in-from-top-4">
          {toast.type === "success" ? (
            <CheckCircle2 size={16} className="text-green-400" />
          ) : (
            <AlertTriangle size={16} className="text-red-400" />
          )}
          <span className="text-[10px] font-black uppercase tracking-widest leading-none">
            {toast.message}
          </span>
        </div>
      )}

      {/* ================= HEADER ================= */}
      <div className="mb-12 mt-8">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-neutral-400 hover:text-black transition-colors"
        >
          <ArrowLeft size={14} /> Back to Dashboard
        </button>
      </div>

      <header className="mb-12">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 bg-black rounded-2xl flex items-center justify-center text-white shadow-lg">
            <Settings size={22} />
          </div>
          <h1 className="text-3xl font-bold tracking-tighter">Preferences</h1>
        </div>
        <p className="text-neutral-400 text-sm">
          Manage your account configurations and privacy.
        </p>
      </header>

      {/* ================= NOTIFICATIONS ================= */}
      <section className="bg-white border border-neutral-100 rounded-[2.5rem] p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-8">
          <Bell size={18} className="text-neutral-400" />
          <h2 className="text-sm font-black uppercase tracking-widest text-neutral-900">
            Notifications
          </h2>
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold">Order Updates</p>
              <p className="text-xs text-neutral-400 mt-1">
                Receive emails about order status.
              </p>
            </div>
            <button
              aria-pressed={emailNotifications}
              onClick={() => handleToggle("email")}
              disabled={toggleLoading}
              className={`w-12 h-6 rounded-full relative transition-all duration-300 ${
                emailNotifications ? "bg-black" : "bg-neutral-200"
              } ${toggleLoading ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              <div
                className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-300 ${
                  emailNotifications ? "left-7" : "left-1"
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between pt-6 border-t border-neutral-50">
            <div>
              <p className="text-sm font-bold">Marketing & Offers</p>
              <p className="text-xs text-neutral-400 mt-1">
                Get notified about new drops via SMS.
              </p>
            </div>
            <button
              onClick={() => handleToggle("sms")}
              disabled={toggleLoading}
              className={`w-12 h-6 rounded-full relative transition-all duration-300 ${
                marketingSms ? "bg-black" : "bg-neutral-200"
              } ${toggleLoading ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              <div
                className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-300 ${
                  marketingSms ? "left-7" : "left-1"
                }`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* ================= SECURITY ================= */}
      <section className="bg-white border border-neutral-100 rounded-[2.5rem] p-8 shadow-sm mt-6">
        <div className="flex items-center gap-3 mb-8">
          <ShieldCheck size={18} className="text-neutral-400" />
          <h2 className="text-sm font-black uppercase tracking-widest text-neutral-900">
            Security
          </h2>
        </div>
        <Link
          href="/account/change-password"
          className="group flex items-center justify-between p-5 bg-neutral-50 rounded-[2rem] hover:bg-black transition-all duration-300"
        >
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-neutral-900 group-hover:bg-neutral-800 group-hover:text-white transition-all shadow-sm">
              <Eye size={16} />
            </div>
            <span className="text-xs font-bold uppercase tracking-widest group-hover:text-white">
              Update Password
            </span>
          </div>
          <ChevronRight
            size={16}
            className="group-hover:text-white group-hover:translate-x-1 transition-all"
          />
        </Link>
      </section>

      {/* ================= DANGER ZONE ================= */}
      <div className="pt-10 text-center">
        <button
          onClick={() => setIsDeleteModalOpen(true)}
          className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-red-400 hover:text-red-600 transition-all mx-auto p-2"
        >
          <Trash2 size={14} />
          Deactivate Account Permanently
        </button>
      </div>

      {/* ================= DELETE CONFIRMATION MODAL ================= */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
          <div
            className="bg-white w-full max-w-md rounded-[3rem] p-10 shadow-2xl border border-neutral-100 animate-in zoom-in-95 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-[2rem] flex items-center justify-center mb-8 mx-auto">
              <AlertTriangle size={40} />
            </div>

            <h2 className="text-2xl font-bold tracking-tighter text-center mb-3 text-neutral-900">
              Are you sure?
            </h2>
            <p className="text-neutral-500 text-sm text-center mb-10 leading-relaxed px-4">
              This will permanently deactivate your account. You will lose
              access to all your orders and history.
            </p>

            <div className="flex flex-col gap-3">
              <button
                onClick={confirmDeleteAccount}
                disabled={loading}
                className="w-full py-5 bg-red-500 hover:bg-red-600 text-white rounded-2xl font-bold uppercase tracking-[0.2em] text-[10px] transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-red-200"
              >
                {loading ? (
                  <Loader2 className="animate-spin" size={16} />
                ) : (
                  "Yes, Deactivate Account"
                )}
              </button>
              <button
                onClick={() => setIsDeleteModalOpen(false)}
                disabled={loading}
                className="w-full py-5 bg-neutral-100 hover:bg-neutral-200 text-neutral-900 rounded-2xl font-bold uppercase tracking-[0.2em] text-[10px] transition-all disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
