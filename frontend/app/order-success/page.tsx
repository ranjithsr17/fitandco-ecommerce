
"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";

interface OrderItem {
  image: string;
  name: string;
  quantity: number;
  price: number;
}

interface OrderDetails {
  _id: string;
  createdAt: string;
  totalPrice: number;
  paymentMethod: string;
  orderItems: OrderItem[];
  address: {
    name: string;
    address: string;
    district: string;
    state: string;
    pincode: string;
    phone: string;
  };
}

export default function OrderSuccessPage() {
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(true);

  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get("id");

 const fetchOrder = useCallback(async () => {
  try {
    const userInfo = localStorage.getItem("userInfo");
    const token = userInfo ? JSON.parse(userInfo).token : null;

    if (!token) {
      router.push("/account/login");
      return;
    }

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/orders/${orderId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data?.message || "Order not found");
    }

    setOrder(data?.data);
  } catch (error) {
    console.error("Failed to fetch order:", error);
  } finally {
    setLoading(false);
  }
}, [orderId, router]);

  useEffect(() => {
  if (!orderId) {
    router.replace("/");
    return;
  }

  fetchOrder();

  const interval = setInterval(fetchOrder, 10000);

  return () => clearInterval(interval);
}, [orderId, router, fetchOrder]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f6f6f6]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 font-medium">Verifying your order...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f6f6f6]">
        <p className="text-gray-500">Order not found.</p>
      </div>
    );
  }

  const formattedDate = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Recently";

  const deliveryDate = new Date(order.createdAt || new Date());
  deliveryDate.setDate(deliveryDate.getDate() + 5);

  const formattedDelivery = deliveryDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const calculatedSubtotal =
    order.orderItems?.reduce(
      (acc, item) => acc + item.price * item.quantity,
      0
    ) || 0;

  return (
    <div className="min-h-screen bg-[#f6f6f6] py-12 px-4 md:px-6 animate-in fade-in duration-700">
      <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-sm p-8 md:p-12">

        {/* Success Header */}
        <div className="text-center mb-12">
          <div className="w-20 h-20 mx-auto flex items-center justify-center rounded-full bg-green-100 mb-6">
            <svg
              className="w-10 h-10 text-green-600"
              fill="none"
              stroke="currentColor"
              strokeWidth={3}
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
            </svg>
          </div>

          <h1 className="text-3xl font-bold text-gray-900">Order Confirmed!</h1>

          <p className="text-gray-500 mt-2">
            Hooray! Your order has been placed and is being processed.
          </p>

          <p className="text-green-600 font-bold mt-3 text-sm">
            🚚 Expected Delivery: {formattedDelivery}
          </p>

          <div className="inline-block mt-4 px-4 py-1.5 bg-gray-100 rounded-full text-xs font-bold text-gray-500 uppercase tracking-wider">
            Order ID: {order._id}
          </div>
        </div>

        {/* Timeline */}
       

        {/* Items */}
        <div className="border border-gray-100 rounded-2xl p-6 mb-8">
          <h2 className="text-lg font-bold mb-6 border-b pb-4">Items Ordered</h2>

          {(order.orderItems || []).map((item, index) => (
            <div
              key={index}
              className="flex items-center justify-between border-b border-gray-50 last:border-0 pb-6 mb-6 last:mb-0 last:pb-0"
            >
              <div className="flex gap-5 items-center">
                <div className="w-20 h-20 bg-gray-50 rounded-xl overflow-hidden border border-gray-100">
                  <Image
  src={item.image || "/placeholder.png"}
  alt={item.name}
  width={80}
  height={80}
  className="object-cover w-full h-full"
/>
                </div>

                <div>
                  <h3 className="font-bold text-gray-800 text-sm">{item.name}</h3>
                  <p className="text-xs text-gray-500 mt-1">
                    Quantity: {item.quantity}
                  </p>
                </div>
              </div>

              <div className="font-bold text-sm text-gray-900">
                ₹{(item.price * item.quantity).toLocaleString()}
              </div>
            </div>
          ))}

          <div className="mt-8 space-y-3 bg-gray-50 p-6 rounded-2xl">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Subtotal</span>
              <span className="font-medium">
                ₹{calculatedSubtotal.toLocaleString()}
              </span>
            </div>

            <div className="flex justify-between text-sm text-gray-600">
              <span>Shipping Fee</span>
              <span className="font-medium text-green-600">Included</span>
            </div>

            <div className="flex justify-between border-t border-gray-200 pt-3 font-bold text-lg text-gray-900">
              <span>Total Paid</span>
              <span className="text-green-600">
                ₹{order.totalPrice?.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Address & Payment */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          <div className="border border-gray-100 rounded-2xl p-6">
            <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-4">
              Delivery Address
            </h2>

            <div className="text-sm text-gray-600 space-y-1">
              <p className="font-bold text-black text-base">{order.address?.name}</p>
              <p>{order.address?.address}</p>
              <p>
                {order.address?.district}, {order.address?.state} -{" "}
                {order.address?.pincode}
              </p>
              <p className="pt-2 font-medium">📞 {order.address?.phone}</p>
            </div>
          </div>

          <div className="border border-gray-100 rounded-2xl p-6">
            <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-4">
              Payment Info
            </h2>

            <div className="text-sm text-gray-600 space-y-2">
              <p>
                Method:{" "}
                <span className="font-bold text-black uppercase">
                  {order.paymentMethod}
                </span>
              </p>

              <p>
                Status:{" "}
                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-[10px] font-bold uppercase">
                  Confirmed
                </span>
              </p>

              <p>
                Date: <span className="font-medium">{formattedDate}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Link
            href={`/track-order?id=${order._id}`}
            className="flex-1 bg-black text-white py-4 rounded-2xl text-center font-bold text-sm hover:bg-gray-800 transition shadow-lg shadow-gray-200"
          >
            Track My Order
          </Link>

          <Link
            href="/"
            className="flex-1 border-2 border-gray-200 py-4 rounded-2xl text-center font-bold text-sm hover:bg-gray-50 transition"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}