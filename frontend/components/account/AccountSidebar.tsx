"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  LayoutDashboard,
  Package,
  Heart,
  MapPin,
  User,
  LogOut,
  ChevronRight,
  MessageCircle,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const menu = [
  { label: "Dashboard", href: "/account", icon: LayoutDashboard },
  { label: "Orders", href: "/account/orders", icon: Package },
  { label: "Wishlist", href: "/account/wishlist", icon: Heart },
  { label: "Addresses", href: "/account/addresses", icon: MapPin },
  { label: "My Queries", href: "/account/help", icon: MessageCircle },
  { label: "Profile", href: "/account/profile", icon: User },
];

export default function AccountSidebar() {
  const { user, logout, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/account/login");
    }
  }, [user, loading, router]);

  if (loading || !user) return null;

  return (
    <aside className="hidden md:flex md:w-72 min-h-screen bg-[#111827] text-white flex-col">
      {/* USER PREVIEW SECTION */}
      <div className="p-8 border-b border-white/5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-600/20">
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-bold text-white truncate">
              {user?.name}
            </p>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              Verified Account
            </p>
          </div>
        </div>
      </div>

      {/* MENU ITEMS */}
      <nav className="flex-1 px-4 py-8 space-y-1.5">
        {menu.map(({ label, href, icon: Icon }) => {
          // ✅ FIX: Precise matching to prevent Dashboard from staying active
          const isDashboard = href === "/account";
          const active = isDashboard
            ? pathname === "/account"
            : pathname === href || pathname.startsWith(href + "/");

          return (
            <Link
              key={label}
              href={href}
              className={`flex items-center justify-between group px-4 py-4 rounded-2xl transition-all duration-300 ${
                active
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <div className="flex items-center gap-4">
                <Icon
                  size={20}
                  className={`${active ? "text-white" : "text-slate-500 group-hover:text-blue-400"} transition-colors`}
                />
                <span className="text-sm font-semibold tracking-tight">
                  {label}
                </span>
              </div>

              {active && (
                <ChevronRight
                  size={14}
                  className="text-white/50 animate-pulse"
                />
              )}
            </Link>
          );
        })}
      </nav>

      {/* FOOTER / LOGOUT */}
      {user && (
        <div className="p-6 border-t border-white/5">
          <button
            type="button"
            onClick={() => {
              logout();
              router.push("/account/login");
            }}
            className="w-full flex items-center gap-4 px-4 py-4 rounded-2xl text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all group"
          >
            <LogOut
              size={20}
              className="group-hover:-translate-x-1 transition-transform"
            />
            <span className="text-sm font-bold tracking-tight">Sign Out</span>
          </button>
        </div>
      )}
    </aside>
  );
}
