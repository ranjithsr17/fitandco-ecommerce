"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Eye, Trash2, Loader2, Download } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import toast from "react-hot-toast";
import Image from "next/image";

interface OrderItem {
  name: string;
  image: string;
  price: number;
  quantity: number;
  variant?: {
    color: string;
    size: string;
  };
}

interface Order {
  _id: string;
  user: {
    name: string;
    email: string;
  };
  orderItems: OrderItem[];
  address: {
    name: string;
    phone: string;
    address: string;
    state: string;
    pincode: string;
  };
  totalPrice: number;
  status: string;
  isPaid: boolean;
  isDelivered: boolean;
  paymentMethod: string;
  createdAt: string;
}

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<
    | "all"
    | "Order Confirmed"
    | "Packed"
    | "Shipped"
    | "Out for Delivery"
    | "Delivered"
    | "Cancelled"
  >("all");
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const [openStatusId, setOpenStatusId] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [deleteOrderId, setDeleteOrderId] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    try {
      const stored = JSON.parse(localStorage.getItem("userInfo") || "null");

      if (!stored?.token) {
        toast.error("Unauthorized");
        router.push("/admin/login");
        return;
      }

      if (!stored?.token) {
        router.push("/admin/login");
        return;
      }

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/orders/admin/orders`,
        {
          headers: {
            Authorization: `Bearer ${stored.token}`,
          },
        },
      );

      const response = await res.json();
      if (!res.ok) throw new Error(response.message || "Failed to fetch");

      setOrders(response.data || []);
    } catch (error) {
      console.error("Fetch error:", error);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId);

    const stored = JSON.parse(localStorage.getItem("userInfo") || "null");

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/orders/${orderId}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${stored.token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        },
      );

      const data = await res.json(); // ⭐ important

      if (!res.ok) {
        throw new Error(data.message || "Failed to update status");
      }

      setOrders((prev) =>
        prev.map((o) =>
          o._id === orderId ? { ...o, status: data.data.status } : o,
        ),
      );

      toast.success("Order status updated");
    } catch (error) {
      console.error(error);
      toast.error("Error updating status");
    } finally {
      setUpdatingId(null);
    }
  };

  const deleteOrder = async (orderId: string) => {
    const stored = JSON.parse(localStorage.getItem("userInfo") || "null");

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/orders/${orderId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${stored.token}`,
          },
        },
      );

      if (!res.ok) throw new Error("Delete failed");

      setOrders((prev) => prev.filter((o) => o._id !== orderId));
      toast.success("Order deleted successfully");
    } catch (error) {
      console.error("Delete request error:", error);
      toast.error("Failed to delete order.");
    }
  };

  const filteredOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .filter((order) =>
      selectedStatus === "all" ? true : order.status === selectedStatus,
    );

  const dateFilteredOrders = filteredOrders.filter((order) => {
    if (!fromDate && !toDate) return true;

    const orderDate = new Date(order.createdAt);

    const from = fromDate ? new Date(fromDate) : null;
    const to = toDate ? new Date(toDate) : null;

    if (from && orderDate < from) return false;
    if (to && orderDate > to) return false;

    return true;
  });

  const totalPages = Math.ceil(dateFilteredOrders.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedOrders = dateFilteredOrders.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  const handleStatusFilter = (status: any) => {
    setSelectedStatus(status);
    setCurrentPage(1);
  };
  const formatDate = (date: string | Date) => {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const downloadReport = () => {
    if (dateFilteredOrders.length === 0) {
      toast.error("No orders found for selected date range");
      return;
    }

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;

    // HEADER
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("Fit & Co", pageWidth / 2, 18, { align: "center" });

    doc.setFontSize(14);
    doc.text("Orders Report", pageWidth / 2, 26, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    let startY = 36;

    // Date Range (only if selected)
    if (fromDate || toDate) {
      const startRange = fromDate ? formatDate(fromDate) : "-";
      const endRange = toDate ? formatDate(toDate) : "-";

      doc.text(`Date Range: ${startRange} - ${endRange}`, 14, startY);
      startY += 6;
    }

    doc.text(`Generated: ${formatDate(new Date())}`, pageWidth - 14, startY, {
      align: "right",
    });

    // Divider
    doc.line(14, startY + 4, pageWidth - 14, startY + 4);

    startY += 12;

    // SUMMARY
    const totalOrders = dateFilteredOrders.length;

    const totalItems = dateFilteredOrders.reduce(
      (sum, o) => sum + o.orderItems.length,
      0,
    );

    const totalRevenue = dateFilteredOrders.reduce(
      (sum, o) => sum + o.totalPrice,
      0,
    );

    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("Summary", 14, startY);

    startY += 10;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);

    doc.text(`Total Orders: ${totalOrders}`, 14, startY);
    doc.text(`Items Sold: ${totalItems}`, pageWidth / 2 - 20, startY);
    doc.text(
      `Revenue: Rs ${totalRevenue.toLocaleString("en-IN")}`,
      pageWidth - 14,
      startY,
      { align: "right" },
    );

    startY += 12;

    // TABLE DATA
    const tableData = dateFilteredOrders.map((order) => [
      order._id.slice(-8),
      order.user?.name || "Guest",
      order.orderItems.length,
      `Rs ${order.totalPrice.toLocaleString("en-IN")}`,
      order.status,
      order.isPaid ? "Paid" : "Unpaid",
      formatDate(order.createdAt),
    ]);

    autoTable(doc, {
      startY: startY,

      head: [
        ["Order ID", "Customer", "Items", "Total", "Status", "Payment", "Date"],
      ],

      body: tableData,

      theme: "grid",

      headStyles: {
        fillColor: [79, 70, 229],
        textColor: 255,
        fontStyle: "bold",
        halign: "center",
      },

      styles: {
        fontSize: 10,
        cellPadding: 4,
      },

      columnStyles: {
        2: { halign: "center" },
        3: { halign: "right" },
        5: { halign: "center" },
        6: { halign: "center" },
      },

      didParseCell: function (data) {
        // Color Status column
        if (data.column.index === 4 && data.section === "body") {
          if (data.cell.raw === "Delivered")
            data.cell.styles.textColor = [22, 163, 74];
          if (data.cell.raw === "Shipped")
            data.cell.styles.textColor = [37, 99, 235];
          if (data.cell.raw === "Packed")
            data.cell.styles.textColor = [202, 138, 4];
        }

        // Color Payment column
        if (data.column.index === 5 && data.section === "body") {
          if (data.cell.raw === "Paid")
            data.cell.styles.textColor = [22, 163, 74];
          if (data.cell.raw === "Unpaid")
            data.cell.styles.textColor = [220, 38, 38];
        }
      },
    });

    // FOOTER
    doc.setFontSize(9);
    doc.text(
      "Fit & Co – Internal Orders Report",
      pageWidth / 2,
      pageHeight - 10,
      { align: "center" },
    );

    doc.save(`fitco-orders-${Date.now()}.pdf`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
        <p className="text-xl font-semibold text-gray-600">Loading Orders...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-10">
          <h1 className="text-3xl font-bold text-gray-800">
            Orders Management
          </h1>

          <div className="flex flex-wrap items-center gap-4 mb-6">
            <input
              type="date"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                setCurrentPage(1);
              }}
              className="border px-3 py-2 rounded-lg"
            />

            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="border px-3 py-2 rounded-lg"
            />

            <button
              onClick={downloadReport}
              className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-indigo-700 transition"
            >
              <Download size={18} />
              Download Report
            </button>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2 scrollbar-hide">
          {[
            "all",
            "Order Confirmed",
            "Packed",
            "Shipped",
            "Out for Delivery",
            "Delivered",
            "Cancelled",
          ].map((status) => (
            <button
              key={status}
              onClick={() => handleStatusFilter(status)}
              className={`px-6 py-2 rounded-full font-semibold whitespace-nowrap transition-all duration-200 ${
                selectedStatus === status
                  ? "bg-indigo-600 text-white shadow-md"
                  : "bg-white text-gray-600 border border-gray-200 hover:border-indigo-400"
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
              <span className="ml-2 text-xs opacity-70">
                (
                {status === "all"
                  ? orders.length
                  : orders.filter((o) => o.status === status).length}
                )
              </span>
            </button>
          ))}
        </div>

        {/* Orders Table */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50/50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Order ID
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Items
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Total
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Payment
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {paginatedOrders.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-20 text-center">
                      <div className="flex flex-col items-center opacity-50">
                        <p className="text-lg font-medium text-gray-500">
                          No orders found for this category
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedOrders.map((order) => (
                    <React.Fragment key={order._id}>
                      <tr
                        className={`hover:bg-indigo-50/30 transition-colors ${expandedOrder === order._id ? "bg-indigo-50/20" : ""}`}
                      >
                        <td className="px-6 py-4 font-mono text-xs text-indigo-600 font-bold">
                          #{order._id.slice(-8)}
                        </td>
                        <td className="px-6 py-4">
                          <div className="max-w-[150px]">
                            <p className="font-semibold text-gray-900 truncate">
                              {order.user?.name || "Guest"}
                            </p>
                            <p className="text-xs text-gray-500 truncate">
                              {order.user?.email || "N/A"}
                            </p>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          <span className="bg-gray-100 px-2 py-1 rounded-md">
                            {order.orderItems.length} items
                          </span>
                        </td>
                        <td className="px-6 py-4 font-bold text-gray-900">
                          ₹{order.totalPrice.toLocaleString()}
                        </td>
                        <td className="px-6 py-4">
                          <div
                            ref={dropdownRef}
                            className="relative inline-block"
                          >
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenStatusId(
                                  openStatusId === order._id ? null : order._id,
                                );
                              }}
                              disabled={updatingId === order._id}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-2 ring-1 ring-inset ${
                                order.status === "Order Confirmed"
                                  ? "bg-blue-50 text-blue-700 ring-blue-200"
                                  : order.status === "Packed"
                                    ? "bg-purple-50 text-purple-700 ring-purple-200"
                                    : order.status === "Shipped"
                                      ? "bg-indigo-50 text-indigo-700 ring-indigo-200"
                                      : order.status === "Out for Delivery"
                                        ? "bg-amber-50 text-amber-700 ring-amber-200"
                                        : order.status === "Delivered"
                                          ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                                          : "bg-rose-50 text-rose-700 ring-rose-200"
                              }`}
                            >
                              {updatingId === order._id ? (
                                <Loader2 size={12} className="animate-spin" />
                              ) : (
                                order.status
                              )}
                              <ChevronDown size={14} />
                            </button>

                            {openStatusId === order._id && (
                              <div className="absolute left-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-xl z-50 min-w-[140px] p-1">
                                {[
                                  "Order Confirmed",
                                  "Packed",
                                  "Shipped",
                                  "Out for Delivery",
                                  "Delivered",
                                  "Cancelled",
                                ].map((status) => (
                                  <button
                                    key={status}
                                    onClick={() => {
                                      updateOrderStatus(order._id, status);
                                      setOpenStatusId(null);
                                    }}
                                    className="w-full text-left px-3 py-2 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg transition text-xs font-semibold"
                                  >
                                    {status}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              order.isPaid
                                ? "bg-green-100 text-green-800"
                                : "bg-orange-100 text-orange-800"
                            }`}
                          >
                            {order.isPaid ? "Paid" : "Unpaid"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs text-gray-500 whitespace-nowrap">
                          {new Date(order.createdAt).toLocaleDateString(
                            undefined,
                            { dateStyle: "medium" },
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex justify-center gap-3">
                            <button
                              onClick={() =>
                                setExpandedOrder(
                                  expandedOrder === order._id
                                    ? null
                                    : order._id,
                                )
                              }
                              className="p-2 text-indigo-500 hover:bg-indigo-100 rounded-full transition-colors"
                              title="Details"
                            >
                              <Eye size={18} />
                            </button>
                            <button
                              onClick={() => setDeleteOrderId(order._id)}
                              className="p-2 text-rose-400 hover:bg-rose-100 hover:text-rose-600 rounded-full transition-colors"
                              title="Delete"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                      {expandedOrder === order._id && (
                        <tr className="bg-gray-50/50">
                          <td
                            colSpan={8}
                            className="px-8 py-6 border-y border-gray-100 shadow-inner"
                          >
                            <div className="grid md:grid-cols-2 gap-12">
                              <div>
                                <h4 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">
                                  Items Ordered
                                </h4>
                                <div className="space-y-4">
                                  {order.orderItems.map((item, idx) => (
                                    <div
                                      key={idx}
                                      className="flex justify-between items-center bg-white p-3 rounded-lg border border-gray-100"
                                    >
                                      <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 bg-gray-100 rounded object-cover overflow-hidden">
                                          <Image
                                            src={item.image}
                                            alt={item.name}
                                            width={40}
                                            height={40}
                                            className="w-full h-full object-cover"
                                          />
                                        </div>

                                        <div>
                                          <p className="font-bold text-gray-800 text-sm">
                                            {item.name}
                                          </p>

                                          <p className="text-xs text-gray-500">
                                            Qty: {item.quantity} •{" "}
                                            {item.variant
                                              ? `${item.variant.color} / ${item.variant.size}`
                                              : "Standard"}
                                          </p>
                                        </div>
                                      </div>

                                      <p className="font-bold text-gray-700 text-sm">
                                        ₹
                                        {(
                                          item.price * item.quantity
                                        ).toLocaleString()}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                              <div className="bg-white p-6 rounded-xl border border-gray-100">
                                <h4 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">
                                  Shipping Information
                                </h4>
                                <div className="space-y-2 text-sm text-gray-700">
                                  <p className="font-bold text-gray-900">
                                    {order.address?.name}
                                  </p>
                                  <p className="text-gray-600 leading-relaxed">
                                    {order.address?.address}
                                  </p>
                                  <p className="text-gray-600">
                                    {order.address?.state} -{" "}
                                    <span className="font-mono">
                                      {order.address?.pincode}
                                    </span>
                                  </p>
                                  <div className="pt-4 mt-4 border-t border-gray-50">
                                    <p className="flex justify-between">
                                      <span className="text-gray-500">
                                        Phone:
                                      </span>
                                      <span className="font-semibold">
                                        {order.address?.phone}
                                      </span>
                                    </p>
                                    <p className="flex justify-between">
                                      <span className="text-gray-500">
                                        Method:
                                      </span>
                                      <span className="font-semibold uppercase text-indigo-600">
                                        {order.paymentMethod}
                                      </span>
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        {dateFilteredOrders.length > 0 && (
          <div className="mt-8 flex flex-col md:flex-row items-center justify-between gap-4 px-2">
            <p className="text-sm text-gray-500 font-medium order-2 md:order-1">
              Showing <span className="text-gray-900">{startIndex + 1}</span> to{" "}
              <span className="text-gray-900">
                {Math.min(startIndex + itemsPerPage, dateFilteredOrders.length)}
              </span>{" "}
              of{" "}
              <span className="text-gray-900">{dateFilteredOrders.length}</span>{" "}
              orders
            </p>

            <div className="flex gap-2 items-center order-1 md:order-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-bold disabled:opacity-30 hover:bg-gray-50 transition shadow-sm"
              >
                Previous
              </button>

              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`w-10 h-10 rounded-xl font-bold text-sm transition-all ${
                        currentPage === page
                          ? "bg-indigo-600 text-white shadow-lg scale-110"
                          : "bg-white border border-gray-200 text-gray-500 hover:border-indigo-400"
                      }`}
                    >
                      {page}
                    </button>
                  ),
                )}
              </div>

              <button
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={currentPage === totalPages}
                className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-bold disabled:opacity-30 hover:bg-gray-50 transition shadow-sm"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
      {deleteOrderId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-[400px] shadow-xl">
            <h2 className="text-lg font-bold mb-2">Delete Order?</h2>

            <p className="text-gray-600 mb-6 text-sm">
              Are you sure you want to delete this order? This action cannot be
              undone.
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteOrderId(null)}
                className="px-4 py-2 rounded-lg border"
              >
                Cancel
              </button>

              <button
                onClick={async () => {
                  await deleteOrder(deleteOrderId);
                  setDeleteOrderId(null);
                }}
                className="px-4 py-2 bg-red-600 text-white rounded-lg"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
