"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import MyImage from "@/components/MyImage";
import {
  Package,
  ArrowUpRight,
  CheckCircle2,
  Truck,
  Calendar,
  ShoppingBag,
} from "lucide-react";

// --- TYPES ---
interface OrderItem {
  name: string;
  image: string;
  price: number;
  quantity: number;
}

interface Order {
  _id: string;
  orderItems: OrderItem[];
  totalPrice: number;
  isPaid: boolean;
  status: string;
  createdAt: string;
}

export default function SimplifiedOrderDashboard() {
  const router = useRouter();
  const { user, token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      router.push("/account/login");
      return;
    }

    const fetchOrders = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/orders/my-orders`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );

        const response = await res.json();

        if (res.ok) {
          setOrders(response.data || []);
        }
      } catch (err) {
        console.error("Fetch error", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [token, router]); // ✅ ALWAYS SAME 3 ITEMS

  if (loading)
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-slate-200 border-t-black rounded-full animate-spin" />
      </div>
    );

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-12">
        {/* CLEAN HEADER */}
        <header className="mb-16">
          <h1 className="text-4xl font-bold tracking-tight text-black">
            Purchase History
          </h1>
          <p className="text-slate-400 mt-2 text-sm">
            A complete record of your transactions with us.
          </p>
        </header>

        {orders.length > 0 ? (
          <div className="space-y-1">
            {orders.map((order) => (
              <Link
                key={order._id}
                href={`/order-success?id=${order._id}`}
                className="group flex flex-col md:flex-row items-center justify-between p-6 border-b border-slate-100 hover:bg-slate-50 transition-all duration-300"
              >
                {/* LEFT: PREVIEW & ID */}
                <div className="flex items-center gap-5 md:gap-8 w-full md:w-auto">
                  <div className="flex -space-x-3">
                    {order.orderItems?.slice(0, 3).map((item, i) => (
                      <div
                        key={i}
                        className="w-16 h-16 rounded-2xl border-2 border-white bg-slate-100 overflow-hidden shadow-sm relative"
                      >
                        <MyImage
                          src={item.image}
                          alt={item.name}
                          className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-500"
                        />
                      </div>
                    ))}
                  </div>

                  <div>
                    <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-1">
                      Ref: {order._id.slice(-8).toUpperCase()}
                    </p>
                    <div className="flex items-center gap-3">
                      <p className="font-bold text-lg tracking-tight line-clamp-1">
                        {order.orderItems[0]?.name || "Product"}
                        {order.orderItems.length > 1 &&
                          `+ ${order.orderItems.length - 1} more`}
                      </p>
                    </div>
                  </div>
                </div>

                {/* RIGHT: STATUS & PRICE */}
                <div className="flex items-center gap-12 w-full md:w-auto justify-between mt-6 md:mt-0">
                  <div className="flex flex-col items-start md:items-end">
                    <div className="flex items-center gap-2 text-xs font-bold mb-1">
                      {order.status === "Delivered" ? (
                        <CheckCircle2 size={14} className="text-green-600" />
                      ) : (
                        <Truck size={14} className="text-blue-600" />
                      )}
                      <span
                        className={
                          order.status === "Delivered"
                            ? "text-green-600"
                            : "text-blue-600"
                        }
                      >
                        {order.status}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-medium">
                      {new Intl.DateTimeFormat("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      }).format(new Date(order.createdAt))}
                    </p>
                  </div>

                  <div className="text-right flex items-center gap-6">
                    <div>
                      <p className="font-black text-xl">
                        ₹{order.totalPrice.toLocaleString()}
                      </p>
                    </div>
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-slate-300 group-hover:text-black group-hover:bg-white group-hover:shadow-md transition-all">
                      <ArrowUpRight size={20} />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="py-32 text-center">
            <ShoppingBag
              size={48}
              strokeWidth={1}
              className="mx-auto text-slate-200 mb-6"
            />
            <p className="text-slate-400 font-medium">
              No purchase records found.
            </p>
            <Link
              href="/"
              className="mt-8 inline-block bg-black text-white px-10 py-4 rounded-full text-xs font-bold uppercase tracking-widest hover:scale-105 active:scale-95 transition-transform"
            >
              Shop Collection
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
