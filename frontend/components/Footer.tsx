"use client";

import Link from "next/link";
import { useState } from "react";
import { Instagram, Twitter, Facebook, Youtube } from "lucide-react";
import { useToast } from "@/context/ToastContext";

const API = process.env.NEXT_PUBLIC_API_URL;

export default function Footer() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();

    if (loading) return;

    if (!email || !email.includes("@")) {
      showToast("Please enter a valid email", "error");
      return;
    }

    if (!API) {
      showToast("Newsletter service unavailable", "error");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(`${API}/newsletter`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      if (!res.ok) {
        throw new Error("Subscription failed");
      }

      showToast("Successfully subscribed!", "success");
      setEmail("");
    } catch (error) {
      console.error("Newsletter error:", error);
      showToast("Something went wrong", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="bg-neutral-950 text-neutral-300">
      {/* TOP */}
      <div className="mx-auto max-w-350 px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
        {/* BRAND */}
        <div className="lg:col-span-2">
          <Link href="/">
            <h2 className="text-2xl font-bold tracking-wide text-white cursor-pointer">
              FIT & CO
            </h2>
          </Link>

          <p className="mt-4 text-sm leading-relaxed text-neutral-400 max-w-sm">
            Premium everyday fashion designed for comfort, style, and
            confidence. Crafted for modern lifestyles.
          </p>

          <div className="flex gap-4 mt-6">
            <a
              aria-label="Instagram"
              className="hover:text-white hover:scale-110 transition-transform"
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Instagram size={18} />
            </a>

            <a
              aria-label="Twitter"
              className="hover:text-white hover:scale-110 transition-transform"
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Twitter size={18} />
            </a>

            <a
              aria-label="Facebook"
              className="hover:text-white hover:scale-110 transition-transform"
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Facebook size={18} />
            </a>

            <a
              aria-label="YouTube"
              className="hover:text-white hover:scale-110 transition-transform"
              href="https://youtube.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Youtube size={18} />
            </a>
          </div>
        </div>

        {/* SHOP */}
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Shop
          </h3>

          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <Link
                href="/search?gender=men"
                className="hover:text-white transition"
              >
                Men
              </Link>
            </li>

            <li>
              <Link
                href="/search?gender=women"
                className="hover:text-white transition"
              >
                Women
              </Link>
            </li>

            <li>
              <Link
                href="/search?sort=newest"
                className="hover:text-white transition"
              >
                New Arrivals
              </Link>
            </li>
          </ul>
        </div>

        {/* HELP */}
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Help
          </h3>

          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <Link href="/help" className="hover:text-white transition">
                FAQs
              </Link>
            </li>

            <li>
              <Link href="/help" className="hover:text-white transition">
                Shipping
              </Link>
            </li>

            <li>
              <Link href="/help" className="hover:text-white transition">
                Returns
              </Link>
            </li>

            <li>
              <Link
                href="/track-order"
                className="hover:text-white transition"
              >
                Order Tracking
              </Link>
            </li>
          </ul>
        </div>

        {/* NEWSLETTER */}
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Newsletter
          </h3>

          <p className="mt-4 text-sm text-neutral-400">
            Get updates on new drops & exclusive offers.
          </p>

          <form
            onSubmit={handleNewsletter}
            className="mt-4 flex flex-col sm:flex-row gap-3"
          >
            <input
              type="email"
              required
              disabled={loading}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full rounded-l-md bg-neutral-900 px-4 py-2 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-700"
            />

            <button
              type="submit"
              disabled={loading}
              className="rounded-r-md bg-white px-4 text-sm font-semibold text-black hover:bg-neutral-200 transition disabled:opacity-50"
            >
              {loading ? "..." : "Join"}
            </button>
          </form>
        </div>
      </div>

      {/* BOTTOM */}
      <div className="border-t border-neutral-800">
        <div className="mx-auto max-w-350 px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between text-xs text-neutral-500">
          <p>© {new Date().getFullYear()} FIT & CO. All rights reserved.</p>

          <div className="flex gap-6 mt-4 md:mt-0">
            <Link href="/help" className="hover:text-white transition">
              Privacy Policy
            </Link>

            <Link href="/help" className="hover:text-white transition">
              Terms
            </Link>

            <Link href="/help" className="hover:text-white transition">
              Cookies
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}