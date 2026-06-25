"use client";

import Link from "next/link";
import { Minus, Plus, Trash2, ShoppingBag, ShieldCheck } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useRouter } from "next/navigation";

export default function CartPage() {
  const { cart, increaseQty, decreaseQty, removeFromCart, subtotal } =
    useCart();

  const router = useRouter();

  // Calculation Logic
  const deliveryCharge = subtotal >= 999 ? 0 : 49;
  const total = subtotal + deliveryCharge;

  // Helper for currency formatting
  const formatCurrency = (num: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(num);

  // Prevent Next.js Image crash
  const getImageSrc = (src: string) =>
    src && src.trim() !== "" ? src : "/placeholder.png";

  if (!cart || cart.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6">
        <div className="w-24 h-24 rounded-full bg-gray-50 flex items-center justify-center">
          <ShoppingBag size={40} className="text-gray-300" />
        </div>

        <h1 className="text-3xl font-bold mt-8 text-gray-900">
          Your bag is empty
        </h1>

        <p className="text-gray-500 mt-3 max-w-sm">
          Looks like you haven&apos;t added anything to your bag yet.
        </p>

        <Link
            href="/"
          className="mt-8 bg-black text-white px-10 py-4 rounded-full font-bold hover:bg-neutral-800 transition-all shadow-lg active:scale-95 uppercase tracking-widest text-xs"
        >
          Explore Products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 lg:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
        {/* LEFT: CART ITEMS */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-10 border-b pb-6">
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">
              Shopping Bag
            </h1>
            <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">
              {cart.length} {cart.length === 1 ? "item" : "items"}
            </span>
          </div>

          <div className="space-y-10">
            {cart.map((item) => (
              <div
                key={item._id}
                className="group flex flex-col sm:flex-row gap-8 pb-10 border-b border-gray-100 last:border-0"
              >
                {/* PRODUCT IMAGE */}
                <div className="relative w-full sm:w-44 h-56 sm:h-52 bg-gray-50 rounded-2xl overflow-hidden flex-shrink-0">
                  <img
                    src={getImageSrc(item.image)}
                    alt={item.name}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/placeholder.png";
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>

                {/* PRODUCT INFO */}
                <div className="flex-1 flex flex-col">
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="font-bold text-xl text-gray-900 leading-tight">
                        {item.name}
                      </h2>
                      <p className="text-xs font-bold text-gray-400 mt-2 uppercase tracking-widest">
                        Color:{" "}
                        <span className="text-gray-900">
                          {item.variant?.color || "N/A"}
                        </span>
                      </p>

                      <p className="text-xs font-bold text-gray-400 mt-1 uppercase tracking-widest">
                        Size:{" "}
                        <span className="text-gray-900">
                          {item.variant?.size || "N/A"}
                        </span>
                      </p>
                    </div>

                    <p className="font-black text-xl text-gray-900">
                      {formatCurrency(item.price * item.quantity)}
                    </p>
                  </div>

                  <div className="mt-auto pt-8 flex items-center justify-between">
                    {/* QUANTITY CONTROL */}
                    <div className="flex items-center bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                      <button
                        type="button"
                        onClick={() => {
  if (item._id && item.quantity > 1) {
    decreaseQty(item._id);
  }
}}
                        className="p-3 hover:bg-gray-50 transition active:scale-90"
                      >
                        <Minus size={16} />
                      </button>

                      <span className="px-5 text-sm font-black w-14 text-center">
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() => {
  if (item._id && item.quantity < item.maxStock) {
    increaseQty(item._id);
  }
}}
                        disabled={item.quantity === item.maxStock}
                        className="p-3 hover:bg-gray-50 transition active:scale-90 disabled:opacity-20 disabled:cursor-not-allowed"
                      >
                        <Plus size={16} />
                      </button>
                    </div>

                    {/* REMOVE */}
                    <button
                      type="button"
                      onClick={() => item._id && removeFromCart(item._id)}
                      className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 hover:text-red-500 transition-all"
                    >
                      <Trash2 size={16} />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT: ORDER SUMMARY */}
        <div className="lg:col-span-1">
          <div className="bg-gray-50/50 rounded-3xl border border-gray-100 p-8 sticky top-28">
            <h2 className="text-xl font-bold mb-8 text-gray-900">
              Order Summary
            </h2>

            <div className="space-y-5 text-sm">
              <div className="flex justify-between text-gray-500 font-medium">
                <span>Subtotal</span>
                <span className="text-gray-900">
                  {formatCurrency(subtotal)}
                </span>
              </div>

              <div className="flex justify-between text-gray-500 font-medium">
                <span>Delivery</span>

                {deliveryCharge === 0 ? (
                  <span className="text-green-600 font-black uppercase text-[10px] tracking-widest">
                    Free
                  </span>
                ) : (
                  <span className="text-gray-900">
                    {formatCurrency(deliveryCharge)}
                  </span>
                )}
              </div>

              {subtotal < 999 && (
                <p className="text-[11px] text-orange-500 font-semibold mt-2">
                  Add {formatCurrency(999 - subtotal)} more for FREE delivery
                </p>
              )}

              <div className="pt-6 border-t border-gray-200 flex justify-between items-end">
                <span className="text-gray-900 font-bold text-lg">Total</span>
                <div className="text-right">
                  <p className="text-3xl font-black text-gray-900">
                    {formatCurrency(total)}
                  </p>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter mt-1">
                    Inclusive of all taxes
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={() => router.push("/checkout")}
              className="w-full mt-10 bg-black text-white py-5 rounded-2xl font-black tracking-[0.2em] hover:bg-neutral-800 transition-all active:scale-[0.98] shadow-xl shadow-black/10 text-xs"
            >
              PROCEED TO CHECKOUT
            </button>

            <div className="mt-8 flex items-center justify-center gap-3 text-gray-400">
              <ShieldCheck size={18} />
              <span className="text-[10px] font-black uppercase tracking-widest">
                Secure Checkout
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
