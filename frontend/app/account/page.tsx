"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  Package,
  Heart,
  MapPin,
  ShoppingBag,
  ArrowRight,
  LogOut,
  User,
  Settings,
} from "lucide-react";

export default function AccountHome() {
  const router = useRouter();
  const { user, token, logout, loading: authLoading } = useAuth();

  const [orderCount, setOrderCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [addressCount, setAddressCount] = useState(0);

  /* ---------------- PROTECT PAGE ---------------- */
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/account/login");
    }
  }, [user, authLoading, router]);

  /* ---------------- FETCH DASHBOARD DATA ---------------- */
  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!token) return;

      try {
        const [ordersRes, wishlistRes, addressRes] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders/my-orders`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/wishlist`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/address`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        if (ordersRes.ok) {
          const ordersResponse = await ordersRes.json();
          const orders = ordersResponse.data || [];
          setOrderCount(Array.isArray(orders) ? orders.length : 0);
        }

        if (wishlistRes.ok) {
          const wishlistResponse = await wishlistRes.json();
          const wishlist = wishlistResponse.data || [];
          setWishlistCount(Array.isArray(wishlist) ? wishlist.length : 0);
        }

        if (addressRes.ok) {
          const addressResponse = await addressRes.json();
          const addresses = addressResponse.data || [];
          setAddressCount(Array.isArray(addresses) ? addresses.length : 0);
        }
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      }
    };

    if (!token) return;
    fetchDashboardData();
  }, [token]);

  /* ---------------- LOADING STATE ---------------- */
  if (authLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4">
        <div className="w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
        <p className="text-gray-500 font-medium">Loading account...</p>
      </div>
    );
  }

  if (!user) return null;

  /* ---------------- STATS ---------------- */
  const stats = [
    {
      label: "Active Orders",
      value: orderCount.toString().padStart(2, "0"),
      icon: Package,
      bg: "bg-rose-50",
      text: "text-rose-600",
      href: "/account/orders",
    },
    {
      label: "Wishlist Items",
      value: wishlistCount.toString().padStart(2, "0"),
      icon: Heart,
      bg: "bg-emerald-50",
      text: "text-emerald-600",
      href: "/wishlist",
    },
    {
      label: "Saved Addresses",
      value: addressCount.toString().padStart(2, "0"),
      icon: MapPin,
      bg: "bg-sky-50",
      text: "text-sky-600",
      href: "/account/addresses",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-12">
      <div className="flex justify-between items-center mb-10">
        <h2 className="text-xs font-black uppercase tracking-[0.3em] text-gray-400">
          User Dashboard
        </h2>
        <button
          onClick={() => logout()}
          className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-400 hover:text-red-500 transition-colors"
        >
          <LogOut size={14} />
          Sign Out
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-black rounded-3xl p-8 text-white relative overflow-hidden shadow-2xl shadow-black/20">
            <div className="relative z-10">
              <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mb-6 border border-white/20">
                <User size={32} />
              </div>
              <h1 className="text-3xl font-bold tracking-tight">
                {user?.name || "User"}
              </h1>
              <p className="text-white/50 text-sm mt-1">{user?.email || ""}</p>

              <div className="mt-8 pt-8 border-t border-white/10 flex gap-4">
                <Link
                  href="/account/profile"
                  className="flex-1 bg-white text-black py-3 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-gray-200 transition text-center"
                >
                  Edit Profile
                </Link>
                <Link
                  href="/account/settings"
                  className="p-3 bg-white/10 rounded-xl hover:bg-white/20 transition flex items-center justify-center"
                >
                  <Settings size={18} />
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-10">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {stats.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="bg-white border border-gray-100 p-6 rounded-3xl hover:border-black hover:shadow-xl transition-all group"
              >
                <div
                  className={`${item.bg} ${item.text} w-12 h-12 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
                >
                  <item.icon size={22} />
                </div>
                <p className="text-xs font-black uppercase tracking-widest text-gray-400">
                  {item.label}
                </p>
                <p className="text-3xl font-bold mt-1 text-gray-900">
                  {item.value}
                </p>
              </Link>
            ))}
          </div>

          {orderCount === 0 && (
            <div className="bg-gray-50 rounded-[2.5rem] p-12 text-center border border-gray-100">
              <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto mb-8 border border-gray-100">
                <ShoppingBag size={32} className="text-gray-300" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">
                No active orders
              </h3>
              <p className="text-gray-500 text-sm mt-3 max-w-xs mx-auto leading-relaxed">
                Looks like you haven't placed any orders yet. Discover our
                latest collections.
              </p>
              <Link
                href="/men"
                className="inline-flex items-center gap-3 mt-10 bg-black text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-neutral-800 transition-all shadow-lg active:scale-95"
              >
                Start Shopping <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
