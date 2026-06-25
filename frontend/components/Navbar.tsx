"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";
import {
  Search,
  Heart,
  ShoppingCart,
  User,
  Menu,
  X,
  MapPin,
  HelpCircle,
  ShoppingBag,
} from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const { wishlist } = useWishlist();

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [isHovered, setIsHovered] = useState<null | "men" | "women">(null);

  const [menuData, setMenuData] = useState<{
    men: { name: string; slug: string }[];
    women: { name: string; slug: string }[];
  }>({
    men: [],
    women: [],
  });

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = wishlist.length;

  const handleSearch = () => {
    if (!search.trim()) return;
    router.push(`/search?q=${encodeURIComponent(search.trim())}`);
    setOpen(false);
  };

  /* FETCH CATEGORIES */
  useEffect(() => {
    let mounted = true;

    const fetchCategories = async () => {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL;

      try {
        const [menRes, womenRes] = await Promise.all([
          fetch(`${apiUrl}/categories?gender=men`),
          fetch(`${apiUrl}/categories?gender=women`),
        ]);

        if (!menRes.ok || !womenRes.ok) return;

        const menData = await menRes.json();
        const womenData = await womenRes.json();

        const menCategories = menData.data || [];
        const womenCategories = womenData.data || [];

        if (!mounted) return;

        // Keep original order, but always push "All" to the end
        const sortAllLast = (items: any[]) =>
          [...items].sort((a, b) => {
            const aIsAll = a.name?.trim().toLowerCase() === "all";
            const bIsAll = b.name?.trim().toLowerCase() === "all";
            if (aIsAll && !bIsAll) return 1;
            if (!aIsAll && bIsAll) return -1;
            return 0;
          });

        setMenuData({
          men: sortAllLast(menCategories).map((item: any) => ({
            name: item.name,
            slug: item.slug,
          })),
          women: sortAllLast(womenCategories).map((item: any) => ({
            name: item.name,
            slug: item.slug,
          })),
        });
      } catch (error) {
        console.error("Category fetch error:", error);
      }
    };

    fetchCategories();

    return () => {
      mounted = false;
    };
  }, []);

  /* LOCK SCROLL WHEN DRAWER OPEN */
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "auto";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [open]);

  const linkClass = (path: string) =>
    `relative py-5 transition-colors hover:text-red-500 font-bold text-[13px] uppercase tracking-widest ${
      pathname === path || pathname?.startsWith(`${path}/`)
        ? "text-red-500 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:bg-red-500"
        : "text-black"
    }`;

  return (
    <>
      <nav className="w-full bg-white/95 backdrop-blur-md border-b border-neutral-100 sticky top-0 z-50 transition-all duration-300">
        <div className="h-18 flex items-center px-4 sm:px-6 md:px-8 max-w-360 mx-auto">
          {/* LEFT */}
          <div className="flex items-center gap-4 sm:gap-6">
            <Menu
              onClick={() => setOpen(true)}
              className="w-6 h-6 cursor-pointer text-black/70 hover:text-black transition-transform active:scale-90"
            />

            <ul className="hidden md:flex items-center gap-8">
              {/* MEN */}
              <li
                className="relative"
                onMouseEnter={() => setIsHovered("men")}
                onMouseLeave={() => setIsHovered(null)}
              >
                <Link href="/men" className={linkClass("/men")}>
                  Men
                </Link>

                {isHovered === "men" && menuData.men.length > 0 && (
                  <div className="absolute top-full left-0 w-48 bg-white border border-gray-200 shadow-xl py-3 flex flex-col animate-fade-in-down rounded-lg overflow-hidden z-50">
                    {menuData.men.map((cat) => (
                      <Link
                        key={cat.slug}
                        href={`/men/${cat.slug}`}
                        className="px-6 py-2.5 hover:bg-gray-50 text-[11px] font-bold uppercase tracking-tight text-gray-600 hover:text-red-500 transition-all duration-200"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                )}
              </li>

              {/* WOMEN */}
              <li
                className="relative"
                onMouseEnter={() => setIsHovered("women")}
                onMouseLeave={() => setIsHovered(null)}
              >
                <Link href="/women" className={linkClass("/women")}>
                  Women
                </Link>

                {isHovered === "women" && menuData.women.length > 0 && (
                  <div className="absolute top-full left-0 w-48 bg-white border border-gray-200 shadow-xl py-3 flex flex-col animate-fade-in-down rounded-lg overflow-hidden z-50">
                    {menuData.women.map((cat) => (
                      <Link
                        key={cat.slug}
                        href={`/women/${cat.slug}`}
                        className="px-6 py-2.5 hover:bg-gray-50 text-[11px] font-bold uppercase tracking-tight text-gray-600 hover:text-red-500 transition-all duration-200"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                )}
              </li>

              {/* NEW ARRIVALS */}
              <li>
                <Link href="/new-arrivals" className={linkClass("/new-arrivals")}>
                  New Arrivals
                </Link>
              </li>
            </ul>
          </div>

          {/* LOGO */}
          <Link
            href="/"
            className="text-xl font-black uppercase tracking-tighter mx-auto md:absolute md:left-1/2 md:-translate-x-1/2"
          >
            Fit & Co
          </Link>

          {/* RIGHT */}
          <div className="ml-auto flex items-center gap-3 sm:gap-4">
            {/* SEARCH */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSearch();
              }}
              className="hidden md:flex items-center w-full max-w-100"
              role="search"
            >
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="w-full border border-gray-300 rounded-l-full px-4 py-2.5 text-sm focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-200 transition-all duration-300 bg-white"
              />

              <button
                type="submit"
                className="bg-red-500 hover:bg-red-600 text-white px-5 py-2.5 rounded-r-full flex items-center transition-all duration-300 active:scale-95 font-medium"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            {/* MOBILE SEARCH SHORTCUT */}
            <Link href="/search" className="md:hidden">
              <Search className="w-5 h-5 cursor-pointer hover:text-red-500 transition-colors" />
            </Link>

            <Link href="/wishlist" className="relative group">
              <Heart className="w-5 h-5 cursor-pointer group-hover:text-red-500 transition-colors" />

              {wishlistCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link href="/cart" className="relative group">
              <ShoppingCart className="w-5 h-5 cursor-pointer group-hover:text-red-500 transition-colors" />

              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-black text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <div
                onClick={() => router.push("/account")}
                className="w-8 h-8 rounded-full bg-linear-to-br from-black to-gray-700 text-white flex items-center justify-center text-xs font-bold cursor-pointer hover:scale-105 transition"
              >
                {user.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
            ) : (
              <User
                onClick={() => router.push("/account/login")}
                className="w-8 h-8 p-1.5 rounded-full border border-neutral-300 cursor-pointer hover:text-red-500 hover:border-red-500 transition-colors"
              />
            )}
          </div>
        </div>
      </nav>

      {/* CATEGORY DROPDOWN BACKDROP */}
      {isHovered && (
        <div
          className="fixed inset-0 top-18 bg-black/10 z-40 transition-opacity duration-300"
          aria-hidden="true"
        />
      )}

      {/* MOBILE OVERLAY */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 bg-black/40 z-60"
        />
      )}

      {/* MOBILE DRAWER */}
      <aside
        className={`fixed top-0 left-0 h-full w-[85vw] max-w-md bg-white z-70 shadow-2xl transition-transform duration-500 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-4 sm:px-6 h-16 border-b">
          <span className="text-lg font-black uppercase tracking-tighter">
            Fit & Co
          </span>

          <X
            onClick={() => setOpen(false)}
            className="w-6 h-6 cursor-pointer"
          />
        </div>

        <div className="overflow-y-auto h-[calc(100%-64px)]">
          {/* SEARCH (MOBILE) */}
          <div className="px-6 pt-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSearch();
              }}
              className="flex items-center w-full"
              role="search"
            >
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="w-full border border-gray-300 rounded-l-full px-4 py-2.5 text-sm focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-200 transition-all duration-300 bg-white"
              />

              <button
                type="submit"
                className="bg-red-500 hover:bg-red-600 text-white px-5 py-2.5 rounded-r-full flex items-center transition-all duration-300 active:scale-95 font-medium"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* ACCOUNT */}
          <div className="px-6 py-6 mt-4 bg-gray-50 border-b">
            <p className="text-[10px] font-bold text-gray-400 uppercase mb-3">
              My Account
            </p>

            {user ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center font-bold text-sm">
                    {user.name?.charAt(0) || "U"}
                  </div>

                  <div>
                    <p className="text-sm font-bold truncate max-w-45">
                      {user.name}
                    </p>

                    <button
                      onClick={() => {
                        logout();
                        setOpen(false);
                      }}
                      className="text-[11px] font-bold text-red-500 uppercase"
                    >
                      Logout
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {user.role === "admin" && (
                    <Link
                      href="/admin"
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2 text-[11px] font-bold p-2 bg-black text-white border rounded-lg col-span-2"
                    >
                      ADMIN DASHBOARD
                    </Link>
                  )}

                  <Link
                    href="/account/orders"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2 text-[11px] font-bold p-2 bg-white border rounded-lg"
                  >
                    <ShoppingBag size={14} /> ORDERS
                  </Link>

                  <Link
                    href="/account/profile"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2 text-[11px] font-bold p-2 bg-white border rounded-lg"
                  >
                    <User size={14} /> PROFILE
                  </Link>
                </div>
              </div>
            ) : (
              <Link
                href="/account/login"
                onClick={() => setOpen(false)}
                className="flex items-center justify-center w-full py-3 bg-black text-white rounded-xl font-bold text-xs"
              >
                SIGN IN / REGISTER
              </Link>
            )}
          </div>

          {/* NAV */}
          <ul className="px-6 pt-4 space-y-1">
            <li>
              <Link
                href="/men"
                onClick={() => setOpen(false)}
                className="block py-4 font-bold text-[12px] uppercase border-b text-black hover:text-red-500"
              >
                Men
              </Link>
            </li>

            <li>
              <Link
                href="/women"
                onClick={() => setOpen(false)}
                className="block py-4 font-bold text-[12px] uppercase border-b text-black hover:text-red-500"
              >
                Women
              </Link>
            </li>

            <li>
              <Link
                href="/new-arrivals"
                onClick={() => setOpen(false)}
                className="block py-4 font-bold text-[12px] uppercase border-b text-red-500"
              >
                New Arrivals
              </Link>
            </li>

            <li>
              <Link
                href="/wishlist"
                onClick={() => setOpen(false)}
                className="flex items-center justify-between py-4 font-bold text-[12px] uppercase border-b text-black hover:text-red-500"
              >
                Wishlist
                {wishlistCount > 0 && (
                  <span className="bg-black text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </Link>
            </li>

            <div className="pt-8 pb-10 space-y-5">
              <Link
                href="/track-order"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 text-xs font-bold uppercase text-gray-400"
              >
                <MapPin size={18} /> Track Order
              </Link>

              <Link
                href="/help"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 text-xs font-bold uppercase text-gray-400"
              >
                <HelpCircle size={18} /> Help & Support
              </Link>
            </div>
          </ul>
        </div>
      </aside>
    </>
  );
}