"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import AccountSidebar from "@/components/account/AccountSidebar";

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth(); // ✅ include loading
  const router = useRouter();
  const pathname = usePathname();

  const publicRoutes = [
    "/account/login",
    "/account/register",
    "/account/forgot-password",
  ];

  const isPublicRoute = publicRoutes.some((route) =>
  pathname.startsWith(route)
);

  useEffect(() => {
    // ✅ wait until loading is finished
    if (!loading && !user && !isPublicRoute) {
      router.push("/account/login");
    }
  }, [user, loading, router, isPublicRoute]);

  // ✅ while checking auth, show nothing (or loader)
  if (loading) {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-6 h-6 border-2 border-gray-200 border-t-black rounded-full animate-spin" />
    </div>
  );
}

  if (!user && !isPublicRoute) return null;

  // Public pages render normally
  if (isPublicRoute) {
    return <>{children}</>;
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-100">
      <AccountSidebar />
      <main className="flex-1 p-4 md:p-6">{children}</main>
    </div>
  );
}
