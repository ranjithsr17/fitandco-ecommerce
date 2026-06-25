"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { Package, ShoppingCart, Users, IndianRupee, Tag } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

interface Stats {
  products: number;
  orders: number;
  users: number;
  revenue: number;
  categories: number;
  monthlyRevenue: { month: string; revenue: number }[];
}

export default function AdminDashboard() {
  const router = useRouter();

  const [stats, setStats] = useState<Stats>({
    products: 0,
    orders: 0,
    users: 0,
    revenue: 0,
    categories: 0,
    monthlyRevenue: [],
  });

 const [dark, setDark] = useState(() => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("adminDarkMode") === "true";
  }
  return false;
});
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();

  /* =========================
     FETCH DASHBOARD DATA
  ========================= */

  useEffect(() => {
  localStorage.setItem("adminDarkMode", String(dark));
}, [dark]);


  useEffect(() => {
    const fetchStats = async () => {
      try {
        const stored = localStorage.getItem("userInfo");
        if (!stored) {
          router.push("/admin/login");
          return;
        }

        const parsed = JSON.parse(stored);

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || "${process.env.NEXT_PUBLIC_API_URL}"}/admin/dashboard`,
          {
            headers: {
              Authorization: `Bearer ${parsed.token}`,
            },
          },
        );

        if (!res.ok) throw new Error("Failed to fetch dashboard data");

        const response = await res.json();
        const data = response.data || response;

        setStats({
          products: data.totalProducts || 0,
          orders: data.totalOrders || 0,
          users: data.totalUsers || 0,
          revenue: data.totalRevenue || 0,
          categories: data.totalCategories || 0,
          monthlyRevenue: data.monthlyRevenue || [],
        });
      } catch (error) {
        console.log("Dashboard fetch error", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center gap-3">
        <div className="w-6 h-6 border-2 border-gray-300 border-t-indigo-600 rounded-full animate-spin" />
        <p className="text-gray-500 font-medium">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div
      className={`p-6 md:p-8 transition-all duration-500 ${
        dark
          ? "bg-gray-900 text-white"
          : "bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50"
      }`}
    >
      {/* HEADER */}
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold">Business Overview</h1>
          <p className="opacity-70 mt-1 text-sm">
            Track your store performance in real time
          </p>
        </div>

        <button
          onClick={() => setDark(!dark)}
          className="px-5 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition"
        >
          {dark ? "Light Mode ☀️" : "Dark Mode 🌙"}
        </button>
      </div>

      {/* STAT CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-12">
        <StatCard
          title="Products"
          value={stats.products}
          icon={<Package size={22} />}
          color="bg-indigo-500"
          dark={dark}
          link="/admin/products"
        />

        <StatCard
          title="Categories"
          value={stats.categories}
          icon={<Tag size={22} />}
          color="bg-yellow-500"
          dark={dark}
          link="/admin/categories"
        />

        <StatCard
          title="Orders"
          value={stats.orders}
          icon={<ShoppingCart size={22} />}
          color="bg-pink-500"
          dark={dark}
          link="/admin/orders"
        />

        <StatCard
          title="Users"
          value={stats.users}
          icon={<Users size={22} />}
          color="bg-purple-500"
          dark={dark}
          link="/admin/users"
        />

        <StatCard
          title="Revenue"
          value={`₹${stats.revenue.toLocaleString()}`}
          icon={<IndianRupee size={22} />}
          color="bg-green-500"
          dark={dark}
          link="/admin/orders"
        />
      </div>

      {/* REVENUE CHART */}
      <div
        className={`rounded-2xl shadow-xl p-6 md:p-8 ${
          dark ? "bg-gray-800" : "bg-white"
        }`}
      >
        <h2 className="text-xl font-bold mb-6">Monthly Revenue</h2>

        <ResponsiveContainer width="100%" height={300}>
          {stats.monthlyRevenue.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-400">
              No revenue data available
            </div>
          ) : (
            <LineChart data={stats.monthlyRevenue}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#6366f1"
                strokeWidth={3}
                dot={{ r: 4 }}
              />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/* =========================
   STAT CARD COMPONENT
========================= */

function StatCard({ title, value, icon, color, dark, link }: any) {
  const router = useRouter();

  return (
    <div
      onClick={() => router.push(link)}
      className={`rounded-2xl shadow-md hover:shadow-xl p-6 transition-all duration-300 cursor-pointer relative overflow-hidden group ${
        dark ? "bg-gray-800 text-white" : "bg-white"
      }`}
    >
      <div className={`absolute top-0 left-0 w-full h-1 ${color}`} />

      <div className="flex items-center justify-between mt-4">
        <div>
          <p className="opacity-60 text-sm">{title}</p>
          <h2 className="text-2xl md:text-3xl font-bold mt-2">{value}</h2>
        </div>

        <div
          aria-label={title}
          className={`p-3 rounded-full transition ${
            dark ? "bg-gray-700" : "bg-gray-100"
          } group-hover:scale-110`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
