"use client";

import { useEffect, useState, useCallback } from "react";
import {
  MessageSquare,
  Loader2,
  Clock,
  CheckCircle2,
  Mail,
  Send,
  Trash2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
} from "lucide-react";
import toast from "react-hot-toast";

interface HelpQuery {
  _id: string;
  user?: { name?: string; email?: string } | string | null;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "Pending" | "Solved";
  adminReply?: string;
  repliedAt?: string;
  createdAt: string;
}

type FilterType = "All" | "Pending" | "Solved";

export default function AdminHelpPage() {
  const [queries, setQueries] = useState<HelpQuery[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>("All");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const getToken = () => {
    const stored = JSON.parse(localStorage.getItem("userInfo") || "null");
    return stored?.token;
  };

  const fetchQueries = useCallback(async () => {
    setLoading(true);
    try {
      const token = getToken();

      const url =
        filter === "All"
          ? `${process.env.NEXT_PUBLIC_API_URL}/help`
          : `${process.env.NEXT_PUBLIC_API_URL}/help?status=${filter}`;

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (data.success) {
        setQueries(data.data || []);
      } else {
        toast.error(data.message || "Failed to load queries");
      }
    } catch {
      toast.error("Failed to load queries");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchQueries();
  }, [fetchQueries]);

  /* ===== REPLY ===== */
  const handleReply = async (id: string) => {
    const reply = replyText[id]?.trim();

    if (!reply) {
      toast.error("Please type a reply before sending");
      return;
    }

    setActionLoading(id);

    try {
      const token = getToken();

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/help/${id}/reply`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ reply }),
        }
      );

      const data = await res.json();

      if (!data.success) {
        toast.error(data.message || "Failed to send reply");
        return;
      }

      toast.success("Reply sent to customer");
      setQueries((prev) =>
        prev.map((q) => (q._id === id ? data.data : q))
      );
      setReplyText((prev) => ({ ...prev, [id]: "" }));
    } catch {
      toast.error("Failed to send reply");
    } finally {
      setActionLoading(null);
    }
  };

  /* ===== TOGGLE STATUS (SOLVED / NOT SOLVED) ===== */
  const toggleStatus = async (q: HelpQuery) => {
    const newStatus = q.status === "Solved" ? "Pending" : "Solved";
    setActionLoading(q._id);

    try {
      const token = getToken();

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/help/${q._id}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const data = await res.json();

      if (!data.success) {
        toast.error(data.message || "Failed to update status");
        return;
      }

      toast.success(`Marked as ${newStatus}`);
      setQueries((prev) =>
        prev.map((item) => (item._id === q._id ? data.data : item))
      );
    } catch {
      toast.error("Failed to update status");
    } finally {
      setActionLoading(null);
    }
  };

  /* ===== DELETE ===== */
  const handleDelete = async (id: string) => {
    if (!confirm("Delete this query permanently?")) return;

    setActionLoading(id);

    try {
      const token = getToken();

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/help/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (!data.success) {
        toast.error(data.message || "Failed to delete");
        return;
      }

      toast.success("Query deleted");
      setQueries((prev) => prev.filter((q) => q._id !== id));
    } catch {
      toast.error("Failed to delete");
    } finally {
      setActionLoading(null);
    }
  };

  const total = queries.length;
  const pending = queries.filter((q) => q.status === "Pending").length;
  const solved = queries.filter((q) => q.status === "Solved").length;

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
          <MessageSquare className="text-indigo-600" /> Help & Support
        </h1>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-2xl shadow-md">
          <p className="text-gray-500 text-sm">Total Queries</p>
          <h2 className="text-2xl font-bold">{total}</h2>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-md">
          <p className="text-gray-500 text-sm">Pending</p>
          <h2 className="text-2xl font-bold text-amber-500">{pending}</h2>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-md">
          <p className="text-gray-500 text-sm">Solved</p>
          <h2 className="text-2xl font-bold text-green-600">{solved}</h2>
        </div>
      </div>

      {/* FILTER TABS */}
      <div className="flex items-center gap-2">
        {(["All", "Pending", "Solved"] as FilterType[]).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
              filter === f
                ? "bg-indigo-600 text-white shadow-md"
                : "bg-white text-gray-600 hover:bg-indigo-50"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* LIST */}
      {loading ? (
        <div className="flex items-center justify-center py-20 text-gray-400">
          <Loader2 className="animate-spin mr-2" size={20} /> Loading queries...
        </div>
      ) : queries.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-md p-12 text-center text-gray-400">
          No {filter !== "All" ? filter.toLowerCase() : ""} queries found.
        </div>
      ) : (
        <div className="space-y-4">
          {queries.map((q) => {
            const isOpen = expandedId === q._id;

            return (
              <div
                key={q._id}
                className="bg-white rounded-2xl shadow-md overflow-hidden"
              >
                {/* ROW HEADER */}
                <button
                  onClick={() => setExpandedId(isOpen ? null : q._id)}
                  className="w-full flex items-center justify-between gap-4 p-5 text-left hover:bg-gray-50 transition"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          q.status === "Solved"
                            ? "bg-green-100 text-green-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {q.status === "Solved" ? (
                          <CheckCircle2 size={12} />
                        ) : (
                          <Clock size={12} />
                        )}
                        {q.status}
                      </span>
                      <span className="text-xs text-gray-400">
                        {new Date(q.createdAt).toLocaleString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>

                    <h3 className="font-semibold text-gray-800 truncate">
                      {q.subject}
                    </h3>
                    <p className="text-sm text-gray-500 truncate">
                      {q.name} · {q.email}
                    </p>
                  </div>

                  {isOpen ? (
                    <ChevronUp size={20} className="text-gray-400 shrink-0" />
                  ) : (
                    <ChevronDown size={20} className="text-gray-400 shrink-0" />
                  )}
                </button>

                {/* EXPANDED CONTENT */}
                {isOpen && (
                  <div className="border-t px-5 py-5 space-y-4">
                    {/* CUSTOMER MESSAGE */}
                    <div className="bg-gray-50 rounded-xl p-4">
                      <p className="text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-1">
                        Customer Message
                      </p>
                      <p className="text-sm text-gray-700 whitespace-pre-wrap">
                        {q.message}
                      </p>
                    </div>

                    {/* EXISTING REPLY */}
                    {q.adminReply && (
                      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                        <p className="text-[11px] font-bold uppercase tracking-widest text-blue-500 mb-1 flex items-center gap-1.5">
                          <Mail size={12} /> Sent Reply
                          {q.repliedAt && (
                            <span className="text-blue-300 font-normal">
                              ·{" "}
                              {new Date(q.repliedAt).toLocaleDateString(
                                "en-IN",
                                { day: "numeric", month: "short" }
                              )}
                            </span>
                          )}
                        </p>
                        <p className="text-sm text-gray-700 whitespace-pre-wrap">
                          {q.adminReply}
                        </p>
                      </div>
                    )}

                    {/* REPLY BOX */}
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-2">
                        {q.adminReply ? "Send another reply" : "Reply to customer"}
                      </p>
                      <textarea
                        value={replyText[q._id] ?? ""}
                        onChange={(e) =>
                          setReplyText((prev) => ({
                            ...prev,
                            [q._id]: e.target.value,
                          }))
                        }
                        rows={3}
                        placeholder="Type your response. This will be emailed to the customer..."
                        className="w-full border rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                      />
                    </div>

                    {/* ACTIONS */}
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        onClick={() => handleReply(q._id)}
                        disabled={actionLoading === q._id}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 disabled:opacity-60"
                      >
                        {actionLoading === q._id ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <Send size={16} />
                        )}
                        Send Reply
                      </button>

                      <button
                        onClick={() => toggleStatus(q)}
                        disabled={actionLoading === q._id}
                        className={`px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 disabled:opacity-60 ${
                          q.status === "Solved"
                            ? "bg-amber-100 text-amber-700 hover:bg-amber-200"
                            : "bg-green-100 text-green-700 hover:bg-green-200"
                        }`}
                      >
                        {q.status === "Solved" ? (
                          <>
                            <RotateCcw size={16} /> Mark as Not Solved
                          </>
                        ) : (
                          <>
                            <CheckCircle2 size={16} /> Mark as Solved
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => handleDelete(q._id)}
                        disabled={actionLoading === q._id}
                        className="ml-auto text-red-500 hover:text-red-700 p-2.5 rounded-lg hover:bg-red-50 disabled:opacity-60"
                        title="Delete query"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
