"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Tag,
  Image as ImageIcon,
  Percent,
  MessageSquare,
} from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && (!user || user.role !== "admin")) {
      router.replace("/account/login");
    }
  }, [user, loading, router]);

  if (loading || !user || user.role !== "admin") return null;

  const menu = [
    {
      name: "Dashboard",
      href: "/admin",
      icon: LayoutDashboard,
    },
    {
      name: "Products",
      href: "/admin/products",
      icon: Package,
    },
    {
      name: "Categories",
      href: "/admin/categories",
      icon: Tag,
    },
    {
      name: "Posters",
      href: "/admin/posters",
      icon: ImageIcon,
    },
    {
      name: "Coupons",
      href: "/admin/coupons",
      icon: Percent,
    },
    {
      name: "Orders",
      href: "/admin/orders",
      icon: ShoppingCart,
    },
    {
      name: "Users",
      href: "/admin/users",
      icon: Users,
    },
    {
      name: "Help & Support",
      href: "/admin/help",
      icon: MessageSquare,
    },
  ];

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-slate-100 to-indigo-100">
      {/* SIDEBAR */}
      <aside className="w-64 bg-white shadow-xl p-6 hidden md:flex md:flex-col sticky top-0 h-screen overflow-y-auto">
        <div className="mb-10">
          <h2 className="text-2xl font-bold text-indigo-600">Fit & Co</h2>
          <p className="text-xs text-gray-400 uppercase tracking-widest">
            Admin Panel
          </p>
        </div>

        <nav className="space-y-3">
          {menu.map((item) => {
            const Icon = item.icon;

            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-md"
                    : "text-gray-600 hover:bg-indigo-100 hover:text-indigo-600"
                }`}
              >
                <Icon size={20} />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}