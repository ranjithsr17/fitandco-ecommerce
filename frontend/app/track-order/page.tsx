"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Download } from "lucide-react";
import Image from "next/image";

interface OrderItem {
  image: string;
  name: string;
  quantity: number;
  price: number;
  variant?: {
    size?: string;
    color?: string;
  };
}

interface Order {
  _id: string;
  status: string;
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

export default function TrackOrderPage() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("id");

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelModal, setCancelModal] = useState(false);

  const steps = [
    "Order Confirmed",
    "Packed",
    "Shipped",
    "Out for Delivery",
    "Delivered",
  ];
  useEffect(() => {
    if (!orderId) return;

    const fetchOrder = async () => {
      try {
        const userInfo = localStorage.getItem("userInfo");
        const token = userInfo ? JSON.parse(userInfo).token : null;

        if (!token) {
          toast.error("Please login to view your order");
          return;
        }

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/orders/${orderId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await res.json();
        setOrder(data.data);
      } catch (error) {
        console.error("Order fetch failed");
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  const cancelOrder = async () => {
    if (!order) return;

    try {
      const userInfo = localStorage.getItem("userInfo");
      const token = userInfo ? JSON.parse(userInfo).token : null;

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/orders/${order._id}/cancel`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!res.ok) throw new Error("Cancel failed");

      setOrder((prev) =>
  prev ? { ...prev, status: "Cancelled", orderItems: prev.orderItems } : prev
);

      toast.success("Order cancelled successfully");
    } catch (error) {
      toast.error("Unable to cancel order");
    }
  };
  const downloadInvoice = () => {
    if (!order) return;

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;

    let y = 18; // dynamic vertical cursor

    const formatDate = (date: string) => {
      const d = new Date(date);
      const day = String(d.getDate()).padStart(2, "0");
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const year = d.getFullYear();
      return `${day}/${month}/${year}`;
    };

    const subtotal = order.orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );

    const deliveryFee = subtotal >= 999 ? 0 : 49;
    const shipping = deliveryFee;

    /* ---------- HEADER ---------- */

    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("FIT & CO", pageWidth / 2, y, { align: "center" });

    y += 8;

    doc.setFontSize(12);
    doc.text("TAX INVOICE", pageWidth / 2, y, { align: "center" });

    y += 10;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    doc.text("Fit & Co Pvt Ltd", 14, y);
    y += 6;
    doc.text("Chennai, Tamil Nadu", 14, y);
    y += 6;
    doc.text("support@fitco.com", 14, y);

    y += 6;
    doc.line(14, y, pageWidth - 14, y);

    y += 10;

    /* ---------- INVOICE DETAILS ---------- */

    doc.text(`Invoice No: INV-${order._id.slice(-8)}`, 14, y);
    doc.text(`Order ID: #${order._id.slice(-8)}`, pageWidth - 14, y, {
      align: "right",
    });

    y += 6;

    doc.text(`Invoice Date: ${formatDate(order.createdAt)}`, 14, y);
    doc.text(`Payment Method: ${order.paymentMethod}`, pageWidth - 14, y, {
      align: "right",
    });

    y += 6;
    doc.line(14, y, pageWidth - 14, y);

    y += 10;

    /* ---------- SHIPPING ADDRESS ---------- */

    doc.setFont("helvetica", "bold");
    doc.text("SHIP TO", 14, y);

    y += 8;

    doc.setFont("helvetica", "normal");

    const addressText = [
      order.address.name,
      order.address.address,
      `${order.address.district}, ${order.address.state}`,
      `Pincode: ${order.address.pincode}`,
      `Phone: ${order.address.phone}`,
    ].join("\n");

    const splitAddress = doc.splitTextToSize(addressText, 80);

    doc.text(splitAddress, 14, y);

    y += splitAddress.length * 6;
    y += 6;

    /* ---------- ITEMS TABLE ---------- */

    const tableData = order.orderItems.map((item) => [
      `${item.name} (Size: ${item.variant?.size || "-"})`,
      item.quantity,
      `Rs ${item.price.toLocaleString("en-IN")}`,
      `Rs ${(item.price * item.quantity).toLocaleString("en-IN")}`,
    ]);

    autoTable(doc, {
      startY: y,
      head: [["Item", "Qty", "Price", "Total"]],
      body: tableData,
      theme: "grid",
      headStyles: {
        fillColor: [30, 30, 30],
        textColor: 255,
        fontStyle: "bold",
      },
      styles: {
        fontSize: 10,
        cellPadding: 5,
      },
    });

    y = (doc as any).lastAutoTable.finalY + 10;

    /* ---------- PRICE BREAKDOWN ---------- */

    doc.setFont("helvetica", "normal");

    doc.text(
      `Subtotal: Rs ${subtotal.toLocaleString("en-IN")}`,
      pageWidth - 14,
      y,
      { align: "right" },
    );

    y += 6;

    doc.setFontSize(9);
    doc.text("(Inclusive of all taxes)", pageWidth - 14, y, { align: "right" });

    y += 6;
    doc.setFontSize(10);

    doc.text(
      `Shipping: Rs ${shipping.toLocaleString("en-IN")}`,
      pageWidth - 14,
      y,
      { align: "right" },
    );
    y += 8;

    doc.setFont("helvetica", "bold");

    doc.text(
      `Grand Total: Rs ${order.totalPrice.toLocaleString("en-IN")}`,
      pageWidth - 14,
      y,
      { align: "right" },
    );

    /* ---------- FOOTER ---------- */

    y += 10;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);

    doc.text("Thank you for shopping with Fit & Co", pageWidth / 2, y, {
      align: "center",
    });

    y += 6;

    doc.text("This is a system-generated invoice.", pageWidth / 2, y, {
      align: "center",
    });

    doc.save(`invoice-${order._id.slice(-8)}.pdf`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-10 h-10 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500">Order not found</p>
      </div>
    );
  }

  const isCancelled = order.status === "Cancelled";
  const currentStep = steps.indexOf(order.status);

  const deliveryDate = new Date(order.createdAt);
  deliveryDate.setDate(deliveryDate.getDate() + 5);

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 md:px-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="bg-white p-8 rounded-3xl shadow-sm mb-6">
          <h1 className="text-2xl font-bold">Track Order</h1>
          <p className="text-gray-500 text-sm mt-1">
            Order ID: #{order._id.slice(-8)}
          </p>

          <p className="text-green-600 font-semibold mt-3">
            Estimated Delivery: {deliveryDate.toDateString()}
          </p>

          {/* Cancel Button */}
          <div className="flex gap-3 mt-4">
            <button
              onClick={downloadInvoice}
              className="flex items-center gap-2 px-5 py-2 bg-black text-white rounded-xl text-sm font-semibold hover:bg-gray-800 transition"
            >
              <Download size={16} />
              Download Invoice
            </button>

            {!isCancelled &&
              order.status !== "Shipped" &&
              order.status !== "Out for Delivery" &&
              order.status !== "Delivered" && (
                <button
                  onClick={() => setCancelModal(true)}
                  className="px-5 py-2 bg-red-500 text-white rounded-xl text-sm font-semibold hover:bg-red-600 transition"
                >
                  Cancel Order
                </button>
              )}
          </div>
        </div>

        {/* Timeline */}
        <div className="bg-white p-8 rounded-3xl shadow-sm mb-6">
          {isCancelled ? (
            <div className="text-center py-10">
              <div className="w-14 h-14 mx-auto rounded-full bg-red-100 flex items-center justify-center mb-4">
                ❌
              </div>

              <h2 className="font-bold text-red-600 text-lg">
                Order Cancelled
              </h2>

              <p className="text-gray-500 text-sm mt-2">
                This order has been cancelled and will not be processed.
              </p>
            </div>
          ) : (
            <div className="flex justify-between relative overflow-x-auto">
              <div className="absolute top-5 left-0 w-full h-1 bg-gray-200"></div>

              {steps.map((step, index) => (
                <div
                  key={step}
                  className="relative z-10 flex flex-col items-center"
                >
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold
                    ${
                      index <= currentStep
                        ? "bg-black text-white"
                        : "bg-gray-200 text-gray-500"
                    }`}
                  >
                    {index + 1}
                  </div>

                  <p className="text-xs mt-2 text-center font-semibold max-w-[80px]">
                    {step}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Order Items */}
        <div className="bg-white p-8 rounded-3xl shadow-sm mb-6">
          <h2 className="font-bold mb-6">Items in your order</h2>

          {(order.orderItems || []).map((item, index) => (
            <div
              key={index}
              className="flex justify-between items-center border-b last:border-none py-4"
            >
              <div className="flex items-center gap-4">
                <Image
  src={item.image}
  alt={item.name}
  width={64}
  height={64}
  className="object-cover rounded-lg"
/>

                <div>
                  <p className="font-semibold text-sm">{item.name}</p>
                  <p className="text-xs text-gray-500">
                    Size: {item.variant?.size || "-"}
                  </p>

                  <p className="text-xs text-gray-500">
                    Quantity: {item.quantity}
                  </p>
                </div>
              </div>

              <p className="font-semibold">
                ₹{(item.price * item.quantity).toLocaleString()}
              </p>
            </div>
          ))}
        </div>

        {/* Address + Payment */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-3xl shadow-sm">
            <h3 className="font-bold mb-4 text-sm uppercase text-gray-400">
              Shipping Address
            </h3>

            <p className="font-semibold">{order.address.name}</p>
            <p className="text-sm text-gray-600">{order.address.address}</p>

            <p className="text-sm text-gray-600">
              {order.address.district}, {order.address.state}
            </p>

            <p className="text-sm text-gray-600">{order.address.pincode}</p>

            <p className="text-sm text-gray-600 mt-2">
              📞 {order.address.phone}
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-sm">
            <h3 className="font-bold mb-4 text-sm uppercase text-gray-400">
              Payment
            </h3>

            <p className="text-sm">
              Method:{" "}
              <span className="font-semibold uppercase">
                {order.paymentMethod}
              </span>
            </p>

            <p className="text-sm mt-2">
              Total Paid:{" "}
              <span className="font-bold text-green-600">
                ₹{order.totalPrice.toLocaleString()}
              </span>
            </p>

            <p className="text-sm mt-2">
              Status:{" "}
              <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold">
                Confirmed
              </span>
            </p>
          </div>
        </div>
      </div>
      {cancelModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-[380px] shadow-xl">
            <h2 className="text-lg font-bold mb-2">Cancel Order?</h2>

            <p className="text-gray-600 mb-6 text-sm">
              Are you sure you want to cancel this order?
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setCancelModal(false)}
                className="px-4 py-2 rounded-lg border"
              >
                Keep Order
              </button>

              <button
                onClick={() => {
                  cancelOrder();
                  setCancelModal(false);
                }}
                className="px-4 py-2 bg-red-600 text-white rounded-lg"
              >
                Cancel Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
